import { BadRequestError, NotFoundError } from '@lms/shared';
import type { LeavePolicyRepository } from '../infrastructure/leave-policy.repository.js';
import type { LeavePolicyDocument } from '../infrastructure/leave-policy.model.js';
import type { LeaveTypeRepository } from '../../leave-types/infrastructure/leave-type.repository.js';
import type { CreateLeavePolicyDto, UpdateLeavePolicyDto } from './dto/leave-policy.dto.js';

export class LeavePolicyService {
  constructor(
    private readonly leavePolicyRepository: LeavePolicyRepository,
    private readonly leaveTypeRepository: LeaveTypeRepository,
  ) {}

  async create(dto: CreateLeavePolicyDto): Promise<LeavePolicyDocument> {
    const leaveType = await this.leaveTypeRepository.findById(dto.leaveTypeId);
    if (!leaveType) throw new BadRequestError('Specified leave type does not exist');

    return this.leavePolicyRepository.create({
      ...dto,
      accrualRule: {
        ...dto.accrualRule,
        carryForwardEnabled: dto.accrualRule.carryForwardEnabled ?? false,
        encashmentEnabled: dto.accrualRule.encashmentEnabled ?? false,
      },
    });
  }

  async list(): Promise<LeavePolicyDocument[]> {
    return this.leavePolicyRepository.findAll();
  }

  async getById(id: string): Promise<LeavePolicyDocument> {
    const policy = await this.leavePolicyRepository.findById(id);
    if (!policy) throw new NotFoundError('Leave policy');
    return policy;
  }

  async update(id: string, dto: UpdateLeavePolicyDto): Promise<LeavePolicyDocument> {
    const existing = await this.getById(id);
    const mergedAccrualRule = dto.accrualRule
      ? { ...existing.accrualRule, ...dto.accrualRule }
      : undefined;
    const updated = await this.leavePolicyRepository.update(id, {
      ...dto,
      ...(mergedAccrualRule ? { accrualRule: mergedAccrualRule } : {}),
    });
    if (!updated) throw new NotFoundError('Leave policy');
    return updated;
  }

  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.leavePolicyRepository.softDelete(id);
  }
}
