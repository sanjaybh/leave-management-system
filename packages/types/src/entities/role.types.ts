import type { AuditFields } from './audit-fields.types.js';
import type { RoleName } from '../enums.js';

export interface IRole extends AuditFields {
  id: string;
  name: RoleName | string;
  description?: string;
  permissionIds: string[];
  isSystemRole: boolean;
}
