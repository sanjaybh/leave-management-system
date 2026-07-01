import type { AuditFields } from './audit-fields.types.js';
import type { LeaveTypeCode } from '../enums.js';

export interface ILeaveType extends AuditFields {
  id: string;
  code: LeaveTypeCode;
  name: string;
  description?: string;
  isPaid: boolean;
  requiresApproval: boolean;
  requiresDocumentProof: boolean;
  maxConsecutiveDays?: number;
  isActive: boolean;
  colorHex?: string;
}
