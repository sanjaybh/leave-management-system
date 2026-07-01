import { Types } from 'mongoose';
import { DepartmentModel, type DepartmentDocument } from './department.model.js';

export class DepartmentRepository {
  async create(data: {
    name: string;
    code: string;
    description?: string;
    headUserId?: string;
  }): Promise<DepartmentDocument> {
    return DepartmentModel.create({
      ...data,
      headUserId: data.headUserId ? new Types.ObjectId(data.headUserId) : null,
    });
  }

  async findById(id: string): Promise<DepartmentDocument | null> {
    return DepartmentModel.findOne({ _id: id, isDeleted: false }).exec();
  }

  async findAll(activeOnly = false): Promise<DepartmentDocument[]> {
    const filter: Record<string, unknown> = { isDeleted: false };
    if (activeOnly) filter.isActive = true;
    return DepartmentModel.find(filter).sort({ name: 1 }).exec();
  }

  async update(
    id: string,
    data: Partial<{ name: string; description: string; headUserId: string | null; isActive: boolean }>,
  ): Promise<DepartmentDocument | null> {
    const update: Record<string, unknown> = { ...data };
    if (data.headUserId !== undefined) {
      update.headUserId = data.headUserId ? new Types.ObjectId(data.headUserId) : null;
    }
    return DepartmentModel.findOneAndUpdate({ _id: id, isDeleted: false }, update, {
      new: true,
    }).exec();
  }

  async softDelete(id: string): Promise<void> {
    await DepartmentModel.updateOne(
      { _id: id },
      { isDeleted: true, isActive: false },
    ).exec();
  }

  async existsByNameOrCode(name: string, code: string): Promise<boolean> {
    const count = await DepartmentModel.countDocuments({
      $or: [{ name }, { code: code.toUpperCase() }],
      isDeleted: false,
    }).exec();
    return count > 0;
  }
}
