import { Schema, model, type Document, type Types } from 'mongoose';
import { Gender } from '@lms/types';

/**
 * Mongoose document shape for a User. Sensitive fields (passwordHash,
 * tokens) are marked `select: false` so they are never returned by a
 * default `.find()`/`.findOne()` unless explicitly requested.
 */
export interface UserDocument extends Document {
  _id: Types.ObjectId;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  passwordHash: string;
  phone?: string;
  gender?: Gender;
  dateOfBirth?: Date;
  dateOfJoining: Date;
  roleId: Types.ObjectId;
  departmentId?: Types.ObjectId;
  designationId?: Types.ObjectId;
  reportingManagerId?: Types.ObjectId | null;
  isActive: boolean;
  isEmailVerified: boolean;
  emailVerificationTokenHash?: string | null;
  emailVerificationExpiresAt?: Date | null;
  passwordResetTokenHash?: string | null;
  passwordResetExpiresAt?: Date | null;
  avatarUrl?: string;
  lastLoginAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: Types.ObjectId | null;
  updatedBy?: Types.ObjectId | null;
  isDeleted: boolean;
  deletedAt?: Date | null;
  deletedBy?: Types.ObjectId | null;
}

const userSchema = new Schema<UserDocument>(
  {
    employeeCode: { type: String, required: true, unique: true, trim: true, uppercase: true },
    firstName: { type: String, required: true, trim: true, maxlength: 80 },
    lastName: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    phone: { type: String, trim: true },
    gender: { type: String, enum: Object.values(Gender) },
    dateOfBirth: { type: Date },
    dateOfJoining: { type: Date, required: true },
    roleId: { type: Schema.Types.ObjectId, ref: 'Role', required: true },
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department' },
    designationId: { type: Schema.Types.ObjectId, ref: 'Designation' },
    reportingManagerId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    isActive: { type: Boolean, default: true },
    isEmailVerified: { type: Boolean, default: false },
    emailVerificationTokenHash: { type: String, select: false, default: null },
    emailVerificationExpiresAt: { type: Date, select: false, default: null },
    passwordResetTokenHash: { type: String, select: false, default: null },
    passwordResetExpiresAt: { type: Date, select: false, default: null },
    avatarUrl: { type: String },
    lastLoginAt: { type: Date, default: null },

    createdBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
    deletedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true },
);

userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ employeeCode: 1 }, { unique: true });
userSchema.index({ departmentId: 1 });
userSchema.index({ reportingManagerId: 1 });
userSchema.index({ isDeleted: 1, isActive: 1 });
userSchema.index({ firstName: 'text', lastName: 'text', email: 'text' });

// Soft-delete guard: exclude soft-deleted docs from normal queries by default.
userSchema.pre(/^find/, function (next) {
  const query = this as unknown as { getQuery: () => Record<string, unknown> };
  const filter = query.getQuery();
  if (filter.includeDeleted) {
    delete (filter as Record<string, unknown>).includeDeleted;
  } else if (filter.isDeleted === undefined) {
    (filter as Record<string, unknown>).isDeleted = false;
  }
  next();
});

export const UserModel = model<UserDocument>('User', userSchema);
