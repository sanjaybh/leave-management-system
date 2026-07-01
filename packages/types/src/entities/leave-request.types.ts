import type { AuditFields } from './audit-fields.types.js';
import type { LeaveRequestStatus, LeaveDurationType } from '../enums.js';

export interface IApprovalStep {
  approverId: string;
  order: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SKIPPED';
  actedAt?: Date | null;
  comment?: string;
}

export interface ILeaveRequest extends AuditFields {
  id: string;
  userId: string;
  leaveTypeId: string;
  startDate: Date;
  endDate: Date;
  durationType: LeaveDurationType;
  totalDays: number;
  reason: string;
  status: LeaveRequestStatus;
  approvalChain: IApprovalStep[];
  currentApprovalOrder: number;
  documentUrl?: string;
  cancelledAt?: Date | null;
  cancellationReason?: string;
}
