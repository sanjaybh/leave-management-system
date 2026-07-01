import type { AuditAction } from '../enums.js';

export interface IAuditLog {
  id: string;
  actorId: string | null;
  action: AuditAction;
  resource: string;
  resourceId?: string;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}
