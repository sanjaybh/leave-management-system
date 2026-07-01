import { ConflictError, NotFoundError } from '@lms/shared';
import type { LeaveTypeRepository } from '../infrastructure/leave-type.repository.js';
import type { LeaveTypeDocument } from '../infrastructure/leave-type.model.js';
import type { CreateLeaveTypeDto, UpdateLeaveTypeDto } from './dto/leave-type.dto.js';

export class LeaveTypeService {
  constructor(private readonly leaveTypeRepository: LeaveTypeRepository) {}

  async create(dto: CreateLeaveTypeDto): Promise<LeaveTypeDocument> {
    const existing = await this.leaveTypeRepository.findByCode(dto.code);
    if (existing) throw new ConflictError(`Leave type ${dto.code} already exists`);
    return this.leaveTypeRepository.create(dto);
  }

  async list(activeOnly = false): Promise<LeaveTypeDocument[]> {
    return this.leaveTypeRepository.findAll(activeOnly);
  }

  async getById(id: string): Promise<LeaveTypeDocument> {
    const leaveType = await this.leaveTypeRepository.findById(id);
    if (!leaveType) throw new NotFoundError('Leave type');
    return leaveType;
  }

  async update(id: string, dto: UpdateLeaveTypeDto): Promise<LeaveTypeDocument> {
    const updated = await this.leaveTypeRepository.update(id, dto);
    if (!updated) throw new NotFoundError('Leave type');
    return updated;
  }

  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.leaveTypeRepository.softDelete(id);
  }
}
