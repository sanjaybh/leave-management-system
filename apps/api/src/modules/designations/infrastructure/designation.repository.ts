import { Types } from 'mongoose';
import { DesignationModel, type DesignationDocument } from './designation.model.js';

export class DesignationRepository {
  async create(data: {
    title: string;
    level?: number;
    departmentId?: string;
  }): Promise<DesignationDocument> {
    return DesignationModel.create({
      ...data,
      departmentId: data.departmentId ? new Types.ObjectId(data.departmentId) : undefined,
    });
  }

  async findById(id: string): Promise<DesignationDocument | null> {
    return DesignationModel.findOne({ _id: id, isDeleted: false }).exec();
  }

  async findAll(departmentId?: string): Promise<DesignationDocument[]> {
    const filter: Record<string, unknown> = { isDeleted: false };
    if (departmentId) filter.departmentId = new Types.ObjectId(departmentId);
    return DesignationModel.find(filter).sort({ level: 1, title: 1 }).exec();
  }

  async update(
    id: string,
    data: Partial<{ title: string; level: number; isActive: boolean }>,
  ): Promise<DesignationDocument | null> {
    return DesignationModel.findOneAndUpdate({ _id: id, isDeleted: false }, data, {
      new: true,
    }).exec();
  }

  async softDelete(id: string): Promise<void> {
    await DesignationModel.updateOne({ _id: id }, { isDeleted: true, isActive: false }).exec();
  }
}
