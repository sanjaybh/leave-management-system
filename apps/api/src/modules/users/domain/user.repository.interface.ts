import type { PaginationQuery } from '@lms/types';
import type { UserDocument } from '../infrastructure/user.model.js';

export interface CreateUserData {
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  dateOfJoining: Date;
  roleId: string;
  departmentId?: string;
  designationId?: string;
  reportingManagerId?: string | null;
}

export interface UpdateUserData {
  firstName?: string;
  lastName?: string;
  phone?: string;
  departmentId?: string;
  designationId?: string;
  reportingManagerId?: string | null;
  roleId?: string;
  isActive?: boolean;
  avatarUrl?: string;
}

/**
 * Port (interface) the application layer depends on. The Mongoose-backed
 * implementation lives in infrastructure/ — swapping persistence
 * technology later means writing a new adapter, not touching services.
 */
export interface IUserRepository {
  create(data: CreateUserData, actorId?: string): Promise<UserDocument>;
  findById(id: string, includeSensitive?: boolean): Promise<UserDocument | null>;
  findByEmail(email: string, includeSensitive?: boolean): Promise<UserDocument | null>;
  findByEmailVerificationTokenHash(tokenHash: string): Promise<UserDocument | null>;
  findByPasswordResetTokenHash(tokenHash: string): Promise<UserDocument | null>;
  update(id: string, data: UpdateUserData, actorId?: string): Promise<UserDocument | null>;
  setPasswordHash(id: string, passwordHash: string): Promise<void>;
  setEmailVerification(
    id: string,
    tokenHash: string | null,
    expiresAt: Date | null,
  ): Promise<void>;
  markEmailVerified(id: string): Promise<void>;
  setPasswordResetToken(
    id: string,
    tokenHash: string | null,
    expiresAt: Date | null,
  ): Promise<void>;
  updateLastLoginAt(id: string): Promise<void>;
  softDelete(id: string, actorId?: string): Promise<void>;
  paginate(
    query: PaginationQuery & { departmentId?: string; roleId?: string; isActive?: boolean },
  ): Promise<{ items: UserDocument[]; totalItems: number }>;
  existsByEmailOrCode(email: string, employeeCode: string): Promise<boolean>;
  findDirectReports(managerId: string): Promise<UserDocument[]>;
}
