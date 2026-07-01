import { AuditAction, NotificationType, LeaveRequestStatus, LeaveDurationType } from '@lms/types';
import type { PaginatedResult } from '@lms/types';
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from '@lms/shared';
import type { LeaveRequestRepository } from '../infrastructure/leave-request.repository.js';
import type { LeaveRequestDocument } from '../infrastructure/leave-request.model.js';
import type { LeaveBalanceService } from '../../leave-balances/application/leave-balance.service.js';
import type { LeaveTypeRepository } from '../../leave-types/infrastructure/leave-type.repository.js';
import type { LeavePolicyRepository } from '../../leave-policies/infrastructure/leave-policy.repository.js';
import type { HolidayRepository } from '../../holidays/infrastructure/holiday.repository.js';
import type { IUserRepository } from '../../users/domain/user.repository.interface.js';
import type { NotificationService } from '../../notifications/application/notification.service.js';
import type { AuditLogService } from '../../audit-logs/application/audit-log.service.js';
import type { ApplyLeaveDto } from './dto/leave-request.dto.js';

export interface RequestContext {
  ipAddress?: string;
  userAgent?: string;
}

/**
 * Orchestrates the entire leave-request lifecycle: submission, single
 * (extensible to multi-step) manager approval, rejection, and
 * cancellation, keeping leave balances and audit trail consistent at
 * every transition.
 *
 * Design decisions, documented here because they are easy to get wrong:
 *  - Balance is *checked* for sufficiency at submission time but only
 *    *deducted* once the request is fully approved (or immediately if
 *    the leave type doesn't require approval). This avoids holding a
 *    user's balance hostage while a request is merely pending.
 *  - The approval chain currently resolves to a single step: the
 *    applicant's direct reporting manager. The data model
 *    (`approvalChain`) already supports multi-step chains, so adding a
 *    second-level approver (e.g. HR sign-off above a quota threshold)
 *    is a service-layer change, not a schema migration.
 *  - SICK leave is exempt from the policy's notice-period requirement,
 *    since sickness is rarely plannable in advance.
 */
export class LeaveRequestService {
  constructor(
    private readonly leaveRequestRepository: LeaveRequestRepository,
    private readonly leaveBalanceService: LeaveBalanceService,
    private readonly leaveTypeRepository: LeaveTypeRepository,
    private readonly leavePolicyRepository: LeavePolicyRepository,
    private readonly holidayRepository: HolidayRepository,
    private readonly userRepository: IUserRepository,
    private readonly notificationService: NotificationService,
    private readonly auditLogService: AuditLogService,
  ) {}

  async applyLeave(
    userId: string,
    dto: ApplyLeaveDto,
    ctx: RequestContext,
  ): Promise<LeaveRequestDocument> {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new NotFoundError('User');

    const leaveType = await this.leaveTypeRepository.findById(dto.leaveTypeId);
    if (!leaveType || !leaveType.isActive) {
      throw new BadRequestError('Selected leave type is not available');
    }

    if (
      (dto.durationType === LeaveDurationType.FIRST_HALF ||
        dto.durationType === LeaveDurationType.SECOND_HALF) &&
      dto.startDate.toDateString() !== dto.endDate.toDateString()
    ) {
      throw new BadRequestError('Half-day leave must have the same start and end date');
    }

    const overlapping = await this.leaveRequestRepository.findOverlapping(
      userId,
      dto.startDate,
      dto.endDate,
    );
    if (overlapping.length > 0) {
      throw new ConflictError('You already have a pending or approved leave request in this date range');
    }

    const totalDays = await this.computeTotalDays(dto.startDate, dto.endDate, dto.durationType);
    if (totalDays <= 0) {
      throw new BadRequestError('Selected date range contains no working days');
    }

    if (leaveType.maxConsecutiveDays && totalDays > leaveType.maxConsecutiveDays) {
      throw new BadRequestError(
        `${leaveType.name} cannot be requested for more than ${leaveType.maxConsecutiveDays} consecutive days`,
      );
    }

    await this.assertNoticePeriod(user, leaveType, dto.startDate);

    const year = dto.startDate.getFullYear();
    const balance = await this.leaveBalanceService.getOrCreateForUser(
      userId,
      dto.leaveTypeId,
      String(user.roleId),
      user.departmentId ? String(user.departmentId) : undefined,
      year,
    );

    if (balance.available < totalDays) {
      throw new BadRequestError(
        `Insufficient leave balance: ${balance.available} day(s) available, ${totalDays} requested`,
      );
    }

    const requiresApproval = leaveType.requiresApproval;
    let approvalChain: Array<{ approverId: string; order: number }> = [];

    if (requiresApproval) {
      if (!user.reportingManagerId) {
        throw new BadRequestError(
          'No reporting manager is assigned to your profile; contact HR before applying',
        );
      }
      approvalChain = [{ approverId: String(user.reportingManagerId), order: 1 }];
    }

    const initialStatus = requiresApproval ? LeaveRequestStatus.PENDING : LeaveRequestStatus.APPROVED;

    const leaveRequest = await this.leaveRequestRepository.create({
      userId,
      leaveTypeId: dto.leaveTypeId,
      leaveBalanceId: String(balance._id),
      startDate: dto.startDate,
      endDate: dto.endDate,
      durationType: dto.durationType,
      totalDays,
      reason: dto.reason,
      approvalChain,
      status: initialStatus,
    });

    if (!requiresApproval) {
      await this.leaveBalanceService.deduct(String(balance._id), totalDays);
      await this.leaveRequestRepository.setStatus(String(leaveRequest._id), LeaveRequestStatus.APPROVED, {
        balanceDeducted: true,
      });
      await this.notificationService.notify(
        userId,
        NotificationType.LEAVE_APPROVED,
        'Leave request auto-approved',
        `Your ${leaveType.name} request from ${dto.startDate.toDateString()} to ${dto.endDate.toDateString()} was automatically approved.`,
        { leaveRequestId: String(leaveRequest._id) },
      );
    } else {
      await this.notificationService.notify(
        String(user.reportingManagerId),
        NotificationType.LEAVE_REQUESTED,
        'New leave request awaiting your approval',
        `${user.firstName} ${user.lastName} requested ${totalDays} day(s) of ${leaveType.name}.`,
        { leaveRequestId: String(leaveRequest._id) },
      );
    }

    await this.auditLogService.record({
      actorId: userId,
      action: AuditAction.CREATE,
      resource: 'LeaveRequest',
      resourceId: String(leaveRequest._id),
      after: { status: initialStatus, totalDays },
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
    });

    return leaveRequest;
  }

  async approve(
    requestId: string,
    approverId: string,
    comment: string | undefined,
    ctx: RequestContext,
  ): Promise<LeaveRequestDocument> {
    const request = await this.getPendingRequestForApprover(requestId, approverId);

    const isFinalStep = request.currentApprovalOrder >= request.approvalChain.length;

    await this.leaveRequestRepository.updateApprovalStep(requestId, request.currentApprovalOrder, {
      status: 'APPROVED',
      actedAt: new Date(),
      comment,
    });

    if (isFinalStep) {
      await this.leaveBalanceService.deduct(String(request.leaveBalanceId), request.totalDays);
      const updated = await this.leaveRequestRepository.setStatus(requestId, LeaveRequestStatus.APPROVED, {
        balanceDeducted: true,
      });
      await this.notificationService.notify(
        String(request.userId),
        NotificationType.LEAVE_APPROVED,
        'Leave request approved',
        `Your leave request has been approved.`,
        { leaveRequestId: requestId },
      );
      await this.auditLogService.record({
        actorId: approverId,
        action: AuditAction.APPROVE,
        resource: 'LeaveRequest',
        resourceId: requestId,
        after: { status: 'APPROVED' },
        ipAddress: ctx.ipAddress,
        userAgent: ctx.userAgent,
      });
      return updated as LeaveRequestDocument;
    }

    const updated = await this.leaveRequestRepository.setStatus(requestId, LeaveRequestStatus.PENDING, {
      currentApprovalOrder: request.currentApprovalOrder + 1,
    });
    const nextStep = request.approvalChain.find((s) => s.order === request.currentApprovalOrder + 1);
    if (nextStep) {
      await this.notificationService.notify(
        String(nextStep.approverId),
        NotificationType.LEAVE_REQUESTED,
        'Leave request awaiting your approval',
        `A leave request has reached your approval stage.`,
        { leaveRequestId: requestId },
      );
    }
    return updated as LeaveRequestDocument;
  }

  async reject(
    requestId: string,
    approverId: string,
    comment: string | undefined,
    ctx: RequestContext,
  ): Promise<LeaveRequestDocument> {
    const request = await this.getPendingRequestForApprover(requestId, approverId);

    await this.leaveRequestRepository.updateApprovalStep(requestId, request.currentApprovalOrder, {
      status: 'REJECTED',
      actedAt: new Date(),
      comment,
    });
    const updated = await this.leaveRequestRepository.setStatus(requestId, LeaveRequestStatus.REJECTED);

    await this.notificationService.notify(
      String(request.userId),
      NotificationType.LEAVE_REJECTED,
      'Leave request rejected',
      comment ? `Your leave request was rejected: ${comment}` : 'Your leave request was rejected.',
      { leaveRequestId: requestId },
    );
    await this.auditLogService.record({
      actorId: approverId,
      action: AuditAction.REJECT,
      resource: 'LeaveRequest',
      resourceId: requestId,
      after: { status: 'REJECTED', comment },
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
    });

    return updated as LeaveRequestDocument;
  }

  async cancel(
    requestId: string,
    userId: string,
    reason: string,
    ctx: RequestContext,
  ): Promise<LeaveRequestDocument> {
    const request = await this.leaveRequestRepository.findById(requestId);
    if (!request) throw new NotFoundError('Leave request');
    if (String(request.userId) !== userId) {
      throw new ForbiddenError('You can only cancel your own leave requests');
    }
    if (![LeaveRequestStatus.PENDING, LeaveRequestStatus.APPROVED].includes(request.status)) {
      throw new BadRequestError(`Cannot cancel a request with status ${request.status}`);
    }
    if (request.status === LeaveRequestStatus.APPROVED && request.startDate <= new Date()) {
      throw new BadRequestError('Cannot cancel a leave that has already started');
    }

    if (request.balanceDeducted) {
      await this.leaveBalanceService.restore(String(request.leaveBalanceId), request.totalDays);
    }

    const updated = await this.leaveRequestRepository.setStatus(requestId, LeaveRequestStatus.CANCELLED, {
      cancelledAt: new Date(),
      cancellationReason: reason,
    });

    await this.notificationService.notify(
      userId,
      NotificationType.LEAVE_CANCELLED,
      'Leave request cancelled',
      'Your leave request has been cancelled successfully.',
      { leaveRequestId: requestId },
    );
    await this.auditLogService.record({
      actorId: userId,
      action: AuditAction.CANCEL,
      resource: 'LeaveRequest',
      resourceId: requestId,
      after: { status: 'CANCELLED', reason },
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
    });

    return updated as LeaveRequestDocument;
  }

  async getById(requestId: string): Promise<LeaveRequestDocument> {
    const request = await this.leaveRequestRepository.findById(requestId);
    if (!request) throw new NotFoundError('Leave request');
    return request;
  }

  async listOwn(
    userId: string,
    page: number,
    limit: number,
    status?: LeaveRequestStatus,
  ): Promise<PaginatedResult<LeaveRequestDocument>> {
    const { items, totalItems } = await this.leaveRequestRepository.paginateForUser(
      userId,
      page,
      limit,
      status,
    );
    return this.toPaginatedResult(items, page, limit, totalItems);
  }

  async listForTeam(
    managerId: string,
    page: number,
    limit: number,
    status?: LeaveRequestStatus,
  ): Promise<PaginatedResult<LeaveRequestDocument>> {
    const { items, totalItems } = await this.leaveRequestRepository.paginateForApprover(
      managerId,
      page,
      limit,
      status,
    );
    return this.toPaginatedResult(items, page, limit, totalItems);
  }

  async listAll(
    page: number,
    limit: number,
    filters: { status?: LeaveRequestStatus; userId?: string },
  ): Promise<PaginatedResult<LeaveRequestDocument>> {
    const { items, totalItems } = await this.leaveRequestRepository.paginateAll(page, limit, filters);
    return this.toPaginatedResult(items, page, limit, totalItems);
  }

  private async getPendingRequestForApprover(
    requestId: string,
    approverId: string,
  ): Promise<LeaveRequestDocument> {
    const request = await this.leaveRequestRepository.findById(requestId);
    if (!request) throw new NotFoundError('Leave request');
    if (request.status !== LeaveRequestStatus.PENDING) {
      throw new BadRequestError(`This request has already been ${request.status.toLowerCase()}`);
    }
    const currentStep = request.approvalChain.find((s) => s.order === request.currentApprovalOrder);
    if (!currentStep || String(currentStep.approverId) !== approverId) {
      throw new ForbiddenError('You are not the current approver for this request');
    }
    return request;
  }

  private async computeTotalDays(
    startDate: Date,
    endDate: Date,
    durationType: LeaveDurationType,
  ): Promise<number> {
    if (durationType === LeaveDurationType.FIRST_HALF || durationType === LeaveDurationType.SECOND_HALF) {
      return 0.5;
    }

    const holidays = await this.holidayRepository.countHolidaysInRange(startDate, endDate);
    const holidayDateStrings = new Set(holidays.map((d) => d.toDateString()));

    let count = 0;
    const cursor = new Date(startDate);
    while (cursor <= endDate) {
      const dayOfWeek = cursor.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const isHoliday = holidayDateStrings.has(cursor.toDateString());
      if (!isWeekend && !isHoliday) count += 1;
      cursor.setDate(cursor.getDate() + 1);
    }
    return count;
  }

  private async assertNoticePeriod(
    user: { roleId: unknown; departmentId?: unknown },
    leaveType: { _id: unknown; code: string },
    startDate: Date,
  ): Promise<void> {
    if (leaveType.code === 'SICK') return; // sickness is exempt from advance notice

    const policy = await this.leavePolicyRepository.findApplicablePolicy(
      String(leaveType._id),
      String(user.roleId),
      user.departmentId ? String(user.departmentId) : undefined,
    );
    if (!policy) return;

    const daysUntilStart = Math.ceil((startDate.getTime() - Date.now()) / (24 * 60 * 60 * 1000));
    if (daysUntilStart < policy.noticePeriodDays) {
      throw new BadRequestError(
        `This leave type requires at least ${policy.noticePeriodDays} day(s) notice`,
      );
    }
  }

  private toPaginatedResult(
    items: LeaveRequestDocument[],
    page: number,
    limit: number,
    totalItems: number,
  ): PaginatedResult<LeaveRequestDocument> {
    const totalPages = Math.max(1, Math.ceil(totalItems / limit));
    return {
      items,
      meta: {
        page,
        limit,
        totalItems,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }
}
