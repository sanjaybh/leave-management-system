import { Schema, model, type Document, type Types } from 'mongoose';

export interface AccrualRuleSubdoc {
  frequency: 'MONTHLY' | 'YEARLY' | 'ONE_TIME';
  daysPerCycle: number;
  carryForwardEnabled: boolean;
  maxCarryForwardDays?: number;
  encashmentEnabled: boolean;
  maxEncashmentDays?: number;
}

export interface LeavePolicyDocument extends Document {
  _id: Types.ObjectId;
  name: string;
  leaveTypeId: Types.ObjectId;
  applicableRoleIds: Types.ObjectId[];
  applicableDepartmentIds: Types.ObjectId[];
  annualQuota: number;
  accrualRule: AccrualRuleSubdoc;
  noticePeriodDays: number;
  isActive: boolean;
  effectiveFrom: Date;
  effectiveTo?: Date | null;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const accrualRuleSchema = new Schema<AccrualRuleSubdoc>(
  {
    frequency: { type: String, enum: ['MONTHLY', 'YEARLY', 'ONE_TIME'], required: true },
    daysPerCycle: { type: Number, required: true, min: 0 },
    carryForwardEnabled: { type: Boolean, default: false },
    maxCarryForwardDays: { type: Number, min: 0 },
    encashmentEnabled: { type: Boolean, default: false },
    maxEncashmentDays: { type: Number, min: 0 },
  },
  { _id: false },
);

const leavePolicySchema = new Schema<LeavePolicyDocument>(
  {
    name: { type: String, required: true, trim: true },
    leaveTypeId: { type: Schema.Types.ObjectId, ref: 'LeaveType', required: true },
    applicableRoleIds: [{ type: Schema.Types.ObjectId, ref: 'Role' }],
    applicableDepartmentIds: [{ type: Schema.Types.ObjectId, ref: 'Department' }],
    annualQuota: { type: Number, required: true, min: 0 },
    accrualRule: { type: accrualRuleSchema, required: true },
    noticePeriodDays: { type: Number, default: 2, min: 0 },
    isActive: { type: Boolean, default: true },
    effectiveFrom: { type: Date, required: true },
    effectiveTo: { type: Date, default: null },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

leavePolicySchema.index({ leaveTypeId: 1, isActive: 1 });

export const LeavePolicyModel = model<LeavePolicyDocument>('LeavePolicy', leavePolicySchema);
