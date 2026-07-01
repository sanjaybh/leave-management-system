import type { AuditFields } from './audit-fields.types.js';

export interface IHoliday extends AuditFields {
  id: string;
  name: string;
  date: Date;
  isOptional: boolean;
  applicableDepartmentIds?: string[];
  description?: string;
}
