import { LeaveTypeModel, type LeaveTypeDocument } from './leave-type.model.js';
import type { LeaveTypeCode } from '@lms/types';

export class LeaveTypeRepository {
  async create(data: {
    code: LeaveTypeCode;
    name: string;
    description?: string;
    isPaid?: boolean;
    requiresApproval?: boolean;
    requiresDocumentProof?: boolean;
    maxConsecutiveDays?: number;
    colorHex?: string;
  }): Promise<LeaveTypeDocument> {
    return LeaveTypeModel.create(data);
  }

  async findById(id: string): Promise<LeaveTypeDocument | null> {
    return LeaveTypeModel.findOne({ _id: id, isDeleted: false }).exec();
  }

  async findByCode(code: LeaveTypeCode): Promise<LeaveTypeDocument | null> {
    return LeaveTypeModel.findOne({ code, isDeleted: false }).exec();
  }

  async findAll(activeOnly = false): Promise<LeaveTypeDocument[]> {
    const filter: Record<string, unknown> = { isDeleted: false };
    if (activeOnly) filter.isActive = true;
    return LeaveTypeModel.find(filter).sort({ name: 1 }).exec();
  }

  async update(
    id: string,
    data: Partial<{
      name: string;
      description: string;
      isPaid: boolean;
      requiresApproval: boolean;
      requiresDocumentProof: boolean;
      maxConsecutiveDays: number;
      isActive: boolean;
      colorHex: string;
    }>,
  ): Promise<LeaveTypeDocument | null> {
    return LeaveTypeModel.findOneAndUpdate({ _id: id, isDeleted: false }, data, {
      new: true,
    }).exec();
  }

  async softDelete(id: string): Promise<void> {
    await LeaveTypeModel.updateOne({ _id: id }, { isDeleted: true, isActive: false }).exec();
  }
}
