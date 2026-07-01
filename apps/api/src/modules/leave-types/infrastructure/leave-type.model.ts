import { Schema, model, type Document, type Types } from 'mongoose';
import { LeaveTypeCode } from '@lms/types';

export interface LeaveTypeDocument extends Document {
  _id: Types.ObjectId;
  code: LeaveTypeCode;
  name: string;
  description?: string;
  isPaid: boolean;
  requiresApproval: boolean;
  requiresDocumentProof: boolean;
  maxConsecutiveDays?: number;
  isActive: boolean;
  colorHex?: string;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const leaveTypeSchema = new Schema<LeaveTypeDocument>(
  {
    code: { type: String, enum: Object.values(LeaveTypeCode), required: true, unique: true },
    name: { type: String, required: true, trim: true },
    description: { type: String },
    isPaid: { type: Boolean, default: true },
    requiresApproval: { type: Boolean, default: true },
    requiresDocumentProof: { type: Boolean, default: false },
    maxConsecutiveDays: { type: Number },
    isActive: { type: Boolean, default: true },
    colorHex: { type: String, default: '#4F46E5' },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

leaveTypeSchema.index({ code: 1 }, { unique: true });

export const LeaveTypeModel = model<LeaveTypeDocument>('LeaveType', leaveTypeSchema);
