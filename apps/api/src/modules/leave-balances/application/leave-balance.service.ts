import { BadRequestError, NotFoundError } from '@lms/shared';
import type { LeaveBalanceRepository } from '../infrastructure/leave-balance.repository.js';
import type { LeaveBalanceDocument } from '../infrastructure/leave-balance.model.js';
import type { LeavePolicyRepository } from '../../leave-policies/infrastructure/leave-policy.repository.js';

/**
 * Owns all leave-balance arithmetic. Every debit/credit goes through
 * this service so the running `available` figure can never drift from
 * `allocated + carriedForward + adjusted - used`.
 */
export class LeaveBalanceService {
  constructor(
    private readonly leaveBalanceRepository: LeaveBalanceRepository,
    private readonly leavePolicyRepository: LeavePolicyRepository,
  ) {}

  async getOrCreateForUser(
    userId: string,
    leaveTypeId: string,
    roleId: string,
    departmentId: string | undefined,
    year: number,
  ): Promise<LeaveBalanceDocument> {
    const existing = await this.leaveBalanceRepository.findOne(userId, leaveTypeId, year);
    if (existing) return existing;

    const policy = await this.leavePolicyRepository.findApplicablePolicy(
      leaveTypeId,
      roleId,
      departmentId,
    );
    if (!policy) {
      throw new BadRequestError('No active leave policy applies to this user for this leave type');
    }

    return this.leaveBalanceRepository.create({
      userId,
      leaveTypeId,
      policyId: String(policy._id),
      year,
      allocated: policy.annualQuota,
    });
  }

  async listForUser(userId: string, year: number): Promise<LeaveBalanceDocument[]> {
    return this.leaveBalanceRepository.findAllForUser(userId, year);
  }

  async hasSufficientBalance(balanceId: string, days: number): Promise<boolean> {
    const balance = await this.findByIdOrThrow(balanceId);
    return balance.available >= days;
  }

  async deduct(balanceId: string, days: number): Promise<LeaveBalanceDocument> {
    const updated = await this.leaveBalanceRepository.deduct(balanceId, days);
    if (!updated) throw new BadRequestError('Insufficient leave balance');
    return updated;
  }

  async restore(balanceId: string, days: number): Promise<LeaveBalanceDocument> {
    const updated = await this.leaveBalanceRepository.restore(balanceId, days);
    if (!updated) throw new NotFoundError('Leave balance');
    return updated;
  }

  async adjust(balanceId: string, deltaDays: number): Promise<LeaveBalanceDocument> {
    const updated = await this.leaveBalanceRepository.adjust(balanceId, deltaDays);
    if (!updated) throw new NotFoundError('Leave balance');
    return updated;
  }

  async findByIdOrThrow(balanceId: string): Promise<LeaveBalanceDocument> {
    const balance = await this.leaveBalanceRepository.findById(balanceId);
    if (!balance) throw new NotFoundError('Leave balance');
    return balance;
  }
}
