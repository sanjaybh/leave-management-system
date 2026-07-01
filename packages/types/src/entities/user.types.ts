import type { Gender } from '../enums.js';
import type { AuditFields } from './audit-fields.types.js';

export interface IUser extends AuditFields {
  id: string;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  gender?: Gender;
  dateOfBirth?: Date;
  dateOfJoining: Date;
  roleId: string;
  departmentId?: string;
  designationId?: string;
  reportingManagerId?: string | null;
  isActive: boolean;
  isEmailVerified: boolean;
  avatarUrl?: string;
  lastLoginAt?: Date | null;
}

export type SafeUser = Omit<IUser, never>;
