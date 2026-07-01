import { Types } from 'mongoose';
import type { PaginationQuery } from '@lms/types';
import { UserModel, type UserDocument } from './user.model.js';
import type {
  CreateUserData,
  IUserRepository,
  UpdateUserData,
} from '../domain/user.repository.interface.js';

/**
 * Mongoose adapter implementing the IUserRepository port. Controllers and
 * services never import UserModel directly — only through this class —
 * which keeps Mongoose-specific concerns out of the application layer.
 */
export class UserRepository implements IUserRepository {
  async create(data: CreateUserData, actorId?: string): Promise<UserDocument> {
    return UserModel.create({
      ...data,
      roleId: new Types.ObjectId(data.roleId),
      departmentId: data.departmentId ? new Types.ObjectId(data.departmentId) : undefined,
      designationId: data.designationId ? new Types.ObjectId(data.designationId) : undefined,
      reportingManagerId: data.reportingManagerId
        ? new Types.ObjectId(data.reportingManagerId)
        : null,
      createdBy: actorId ? new Types.ObjectId(actorId) : null,
    });
  }

  async findById(id: string, includeSensitive = false): Promise<UserDocument | null> {
    const query = UserModel.findById(id);
    if (includeSensitive) {
      query.select('+passwordHash');
    }
    return query.exec();
  }

  async findByEmail(email: string, includeSensitive = false): Promise<UserDocument | null> {
    const query = UserModel.findOne({ email: email.toLowerCase() });
    if (includeSensitive) {
      query.select('+passwordHash');
    }
    return query.exec();
  }

  async findByEmailVerificationTokenHash(tokenHash: string): Promise<UserDocument | null> {
    return UserModel.findOne({ emailVerificationTokenHash: tokenHash })
      .select('+emailVerificationTokenHash +emailVerificationExpiresAt')
      .exec();
  }

  async findByPasswordResetTokenHash(tokenHash: string): Promise<UserDocument | null> {
    return UserModel.findOne({ passwordResetTokenHash: tokenHash })
      .select('+passwordResetTokenHash +passwordResetExpiresAt')
      .exec();
  }

  async update(id: string, data: UpdateUserData, actorId?: string): Promise<UserDocument | null> {
    const update: Record<string, unknown> = { ...data };
    if (data.reportingManagerId !== undefined) {
      update.reportingManagerId = data.reportingManagerId
        ? new Types.ObjectId(data.reportingManagerId)
        : null;
    }
    if (data.departmentId) update.departmentId = new Types.ObjectId(data.departmentId);
    if (data.designationId) update.designationId = new Types.ObjectId(data.designationId);
    if (data.roleId) update.roleId = new Types.ObjectId(data.roleId);
    if (actorId) update.updatedBy = new Types.ObjectId(actorId);

    return UserModel.findByIdAndUpdate(id, update, { new: true }).exec();
  }

  async setPasswordHash(id: string, passwordHash: string): Promise<void> {
    await UserModel.findByIdAndUpdate(id, {
      passwordHash,
      passwordResetTokenHash: null,
      passwordResetExpiresAt: null,
    }).exec();
  }

  async setEmailVerification(
    id: string,
    tokenHash: string | null,
    expiresAt: Date | null,
  ): Promise<void> {
    await UserModel.findByIdAndUpdate(id, {
      emailVerificationTokenHash: tokenHash,
      emailVerificationExpiresAt: expiresAt,
    }).exec();
  }

  async markEmailVerified(id: string): Promise<void> {
    await UserModel.findByIdAndUpdate(id, {
      isEmailVerified: true,
      emailVerificationTokenHash: null,
      emailVerificationExpiresAt: null,
    }).exec();
  }

  async setPasswordResetToken(
    id: string,
    tokenHash: string | null,
    expiresAt: Date | null,
  ): Promise<void> {
    await UserModel.findByIdAndUpdate(id, {
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: expiresAt,
    }).exec();
  }

  async updateLastLoginAt(id: string): Promise<void> {
    await UserModel.findByIdAndUpdate(id, { lastLoginAt: new Date() }).exec();
  }

  async softDelete(id: string, actorId?: string): Promise<void> {
    await UserModel.findByIdAndUpdate(id, {
      isDeleted: true,
      isActive: false,
      deletedAt: new Date(),
      deletedBy: actorId ? new Types.ObjectId(actorId) : null,
    }).exec();
  }

  async paginate(
    query: PaginationQuery & { departmentId?: string; roleId?: string; isActive?: boolean },
  ): Promise<{ items: UserDocument[]; totalItems: number }> {
    const filter: Record<string, unknown> = {};
    if (query.departmentId) filter.departmentId = new Types.ObjectId(query.departmentId);
    if (query.roleId) filter.roleId = new Types.ObjectId(query.roleId);
    if (query.isActive !== undefined) filter.isActive = query.isActive;
    if (query.search) filter.$text = { $search: query.search };

    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
    const sortField = query.sortBy || 'createdAt';
    const sortOrder = query.sortOrder === 'asc' ? 1 : -1;

    const [items, totalItems] = await Promise.all([
      UserModel.find(filter)
        .sort({ [sortField]: sortOrder })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate('roleId', 'name')
        .populate('departmentId', 'name')
        .populate('designationId', 'title')
        .exec(),
      UserModel.countDocuments(filter).exec(),
    ]);

    return { items, totalItems };
  }

  async existsByEmailOrCode(email: string, employeeCode: string): Promise<boolean> {
    const count = await UserModel.countDocuments({
      $or: [{ email: email.toLowerCase() }, { employeeCode: employeeCode.toUpperCase() }],
    }).exec();
    return count > 0;
  }

  async findDirectReports(managerId: string): Promise<UserDocument[]> {
    return UserModel.find({ reportingManagerId: new Types.ObjectId(managerId) }).exec();
  }
}
