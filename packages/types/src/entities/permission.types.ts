import type { AuditFields } from './audit-fields.types.js';

export interface IPermission extends AuditFields {
  id: string;
  key: string;
  resource: string;
  action: string;
  description?: string;
}
