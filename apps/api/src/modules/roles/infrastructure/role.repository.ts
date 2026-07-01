import { Types } from 'mongoose';
import { RoleModel, type RoleDocument } from './role.model.js';

export class RoleRepository {
  async findById(id: string): Promise<RoleDocument | null> {
    return RoleModel.findById(id).populate('permissionIds', 'key').exec();
  }

  async findByName(name: string): Promise<RoleDocument | null> {
    return RoleModel.findOne({ name: name.toUpperCase() })
      .populate('permissionIds', 'key')
      .exec();
  }

  async findAll(): Promise<RoleDocument[]> {
    return RoleModel.find({ isDeleted: false }).populate('permissionIds', 'key').exec();
  }

  async create(data: {
    name: string;
    description?: string;
    permissionIds: string[];
    isSystemRole?: boolean;
  }): Promise<RoleDocument> {
    return RoleModel.create({
      ...data,
      permissionIds: data.permissionIds.map((id) => new Types.ObjectId(id)),
    });
  }

  async setPermissions(roleId: string, permissionIds: string[]): Promise<RoleDocument | null> {
    return RoleModel.findByIdAndUpdate(
      roleId,
      { permissionIds: permissionIds.map((id) => new Types.ObjectId(id)) },
      { new: true },
    )
      .populate('permissionIds', 'key')
      .exec();
  }
}
