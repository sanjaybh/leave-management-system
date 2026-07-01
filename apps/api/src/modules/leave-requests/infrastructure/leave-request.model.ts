import { Schema, model, type Document, type Types } from 'mongoose';
import { LeaveRequestStatus, LeaveDurationType } from '@lms/types';

export interface ApprovalStepSubdoc {
  approverId: Types.ObjectId;
  order: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SKIPPED';
  actedAt?: Date | null;
  comment?: string;
}

export interface LeaveRequestDocument extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  leaveTypeId: Types.ObjectId;
  leaveBalanceId: Types.ObjectId;
  startDate: Date;
  endDate: Date;
  durationType: LeaveDurationType;
  totalDays: number;
  reason: string;
  status: LeaveRequestStatus;
  approvalChain: ApprovalStepSubdoc[];
  currentApprovalOrder: number;
  balanceDeducted: boolean;
  documentUrl?: string;
  cancelledAt?: Date | null;
  cancellationReason?: string;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const approvalStepSchema = new Schema<ApprovalStepSubdoc>(
  {
    approverId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    order: { type: Number, required: true },
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED', 'SKIPPED'],
      default: 'PENDING',
    },
    actedAt: { type: Date, default: null },
    comment: { type: String },
  },
  { _id: false },
);

const leaveRequestSchema = new Schema<LeaveRequestDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    leaveTypeId: { type: Schema.Types.ObjectId, ref: 'LeaveType', required: true },
    leaveBalanceId: { type: Schema.Types.ObjectId, ref: 'LeaveBalance', required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    durationType: {
      type: String,
      enum: Object.values(LeaveDurationType),
      default: LeaveDurationType.FULL_DAY,
    },
    totalDays: { type: Number, required: true, min: 0.5 },
    reason: { type: String, required: true, maxlength: 500 },
    status: {
      type: String,
      enum: Object.values(LeaveRequestStatus),
      default: LeaveRequestStatus.PENDING,
    },
    approvalChain: [approvalStepSchema],
    currentApprovalOrder: { type: Number, default: 1 },
    balanceDeducted: { type: Boolean, default: false },
    documentUrl: { type: String },
    cancelledAt: { type: Date, default: null },
    cancellationReason: { type: String },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

leaveRequestSchema.index({ userId: 1, status: 1, startDate: -1 });
leaveRequestSchema.index({ 'approvalChain.approverId': 1, status: 1 });
leaveRequestSchema.index({ startDate: 1, endDate: 1 });

export const LeaveRequestModel = model<LeaveRequestDocument>('LeaveRequest', leaveRequestSchema);
