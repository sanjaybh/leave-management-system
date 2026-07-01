import type { AuditFields } from './audit-fields.types.js';

export interface IAccrualRule {
  frequency: 'MONTHLY' | 'YEARLY' | 'ONE_TIME';
  daysPerCycle: number;
  carryForwardEnabled: boolean;
  maxCarryForwardDays?: number;
  encashmentEnabled: boolean;
  maxEncashmentDays?: number;
}

export interface ILeavePolicy extends AuditFields {
  id: string;
  name: string;
  leaveTypeId: string;
  applicableRoleIds: string[];
  applicableDepartmentIds: string[];
  annualQuota: number;
  accrualRule: IAccrualRule;
  noticePeriodDays: number;
  isActive: boolean;
  effectiveFrom: Date;
  effectiveTo?: Date | null;
}
