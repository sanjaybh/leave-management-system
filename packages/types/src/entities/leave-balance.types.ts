import type { AuditFields } from './audit-fields.types.js';

export interface ILeaveBalance extends AuditFields {
  id: string;
  userId: string;
  leaveTypeId: string;
  policyId: string;
  year: number;
  allocated: number;
  accrued: number;
  used: number;
  carriedForward: number;
  adjusted: number;
  available: number;
}
