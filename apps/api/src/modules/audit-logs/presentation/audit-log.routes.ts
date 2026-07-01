import { Router } from 'express';
import { Permission } from '@lms/types';
import { authenticate } from '../../../middlewares/auth.middleware.js';
import { requirePermission } from '../../../middlewares/rbac.middleware.js';
import type { AuditLogController } from './audit-log.controller.js';

export function buildAuditLogRouter(controller: AuditLogController): Router {
  const router = Router();
  router.use(authenticate, requirePermission(Permission.AUDIT_LOG_VIEW));
  router.get('/:resource', controller.listByResource);
  return router;
}
