import { Schema, model, type Document, type Types } from 'mongoose';

export interface LeaveBalanceDocument extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  leaveTypeId: Types.ObjectId;
  policyId: Types.ObjectId;
  year: number;
  allocated: number;
  accrued: number;
  used: number;
  carriedForward: number;
  adjusted: number;
  available: number;
  createdAt: Date;
  updatedAt: Date;
}

const leaveBalanceSchema = new Schema<LeaveBalanceDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    leaveTypeId: { type: Schema.Types.ObjectId, ref: 'LeaveType', required: true },
    policyId: { type: Schema.Types.ObjectId, ref: 'LeavePolicy', required: true },
    year: { type: Number, required: true },
    allocated: { type: Number, default: 0 },
    accrued: { type: Number, default: 0 },
    used: { type: Number, default: 0 },
    carriedForward: { type: Number, default: 0 },
    adjusted: { type: Number, default: 0 },
    available: { type: Number, default: 0 },
  },
  { timestamps: true },
);

leaveBalanceSchema.index({ userId: 1, leaveTypeId: 1, year: 1 }, { unique: true });

export const LeaveBalanceModel = model<LeaveBalanceDocument>('LeaveBalance', leaveBalanceSchema);
