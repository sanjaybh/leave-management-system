import type { AuditFields } from './audit-fields.types.js';

export interface IDepartment extends AuditFields {
  id: string;
  name: string;
  code: string;
  description?: string;
  headUserId?: string | null;
  isActive: boolean;
}
