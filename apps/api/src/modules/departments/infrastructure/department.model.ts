import { Schema, model, type Document, type Types } from 'mongoose';

export interface DepartmentDocument extends Document {
  _id: Types.ObjectId;
  name: string;
  code: string;
  description?: string;
  headUserId?: Types.ObjectId | null;
  isActive: boolean;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const departmentSchema = new Schema<DepartmentDocument>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    code: { type: String, required: true, unique: true, trim: true, uppercase: true },
    description: { type: String },
    headUserId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
    isActive: { type: Boolean, default: true },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

departmentSchema.index({ name: 1 }, { unique: true });
departmentSchema.index({ code: 1 }, { unique: true });

export const DepartmentModel = model<DepartmentDocument>('Department', departmentSchema);
