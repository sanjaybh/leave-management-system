import type { AuditFields } from './audit-fields.types.js';

export interface IDesignation extends AuditFields {
  id: string;
  title: string;
  level?: number;
  departmentId?: string;
  isActive: boolean;
}
