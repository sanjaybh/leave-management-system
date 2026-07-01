import type { Request, Response } from 'express';
import { sendCreated, sendSuccess, asyncHandler } from '@lms/shared';
import { ForbiddenError } from '@lms/shared';
import { Permission, LeaveRequestStatus } from '@lms/types';
import type { LeaveRequestService } from '../application/leave-request.service.js';
import type { ApplyLeaveDto, DecideLeaveRequestDto, CancelLeaveRequestDto } from '../application/dto/leave-request.dto.js';

function ctx(req: Request) {
  return { ipAddress: req.ip, userAgent: req.headers['user-agent'] };
}

export class LeaveRequestController {
  constructor(private readonly leaveRequestService: LeaveRequestService) {}

  apply = asyncHandler(async (req: Request, res: Response) => {
    const request = await this.leaveRequestService.applyLeave(
      req.user!.userId,
      req.body as ApplyLeaveDto,
      ctx(req),
    );
    sendCreated(res, 'Leave request submitted successfully', request);
  });

  approve = asyncHandler(async (req: Request, res: Response) => {
    const { comment } = req.body as DecideLeaveRequestDto;
    const request = await this.leaveRequestService.approve(
      req.params.id as string,
      req.user!.userId,
      comment,
      ctx(req),
    );
    sendSuccess(res, 200, 'Leave request approved', request);
  });

  reject = asyncHandler(async (req: Request, res: Response) => {
    const { comment } = req.body as DecideLeaveRequestDto;
    const request = await this.leaveRequestService.reject(
      req.params.id as string,
      req.user!.userId,
      comment,
      ctx(req),
    );
    sendSuccess(res, 200, 'Leave request rejected', request);
  });

  cancel = asyncHandler(async (req: Request, res: Response) => {
    const { reason } = req.body as CancelLeaveRequestDto;
    const request = await this.leaveRequestService.cancel(
      req.params.id as string,
      req.user!.userId,
      reason,
      ctx(req),
    );
    sendSuccess(res, 200, 'Leave request cancelled', request);
  });

  getById = asyncHandler(async (req: Request, res: Response) => {
    const request = await this.leaveRequestService.getById(req.params.id as string);
    const isOwner = String(request.userId) === req.user!.userId;
    const isApprover = request.approvalChain.some(
      (s) => String(s.approverId) === req.user!.userId,
    );
    const canReadAll = req.user!.permissions.includes(Permission.LEAVE_REQUEST_READ_ALL);
    if (!isOwner && !isApprover && !canReadAll) {
      throw new ForbiddenError('You do not have access to this leave request');
    }
    sendSuccess(res, 200, 'Leave request fetched successfully', request);
  });

  listMine = asyncHandler(async (req: Request, res: Response) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const status = req.query.status as LeaveRequestStatus | undefined;
    const result = await this.leaveRequestService.listOwn(req.user!.userId, page, limit, status);
    sendSuccess(res, 200, 'Leave requests fetched successfully', result.items, result.meta);
  });

  listTeam = asyncHandler(async (req: Request, res: Response) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const status = req.query.status as LeaveRequestStatus | undefined;
    const result = await this.leaveRequestService.listForTeam(
      req.user!.userId,
      page,
      limit,
      status,
    );
    sendSuccess(res, 200, 'Team leave requests fetched successfully', result.items, result.meta);
  });

  listAll = asyncHandler(async (req: Request, res: Response) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const status = req.query.status as LeaveRequestStatus | undefined;
    const userId = req.query.userId as string | undefined;
    const result = await this.leaveRequestService.listAll(page, limit, { status, userId });
    sendSuccess(res, 200, 'Leave requests fetched successfully', result.items, result.meta);
  });
}
