import { PermissionModel, type PermissionDocument } from './permission.model.js';

export class PermissionRepository {
  async findAll(): Promise<PermissionDocument[]> {
    return PermissionModel.find({ isDeleted: false }).sort({ resource: 1, action: 1 }).exec();
  }

  async findByKeys(keys: string[]): Promise<PermissionDocument[]> {
    return PermissionModel.find({ key: { $in: keys }, isDeleted: false }).exec();
  }

  async upsertMany(
    permissions: Array<{ key: string; resource: string; action: string; description?: string }>,
  ): Promise<void> {
    const ops = permissions.map((p) => ({
      updateOne: {
        filter: { key: p.key },
        update: { $set: p },
        upsert: true,
      },
    }));
    if (ops.length) await PermissionModel.bulkWrite(ops);
  }
}
