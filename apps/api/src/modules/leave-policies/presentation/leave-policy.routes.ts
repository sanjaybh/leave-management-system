import { Router } from 'express';
import { Permission } from '@lms/types';
import { validate } from '../../../middlewares/validate.middleware.js';
import { authenticate } from '../../../middlewares/auth.middleware.js';
import { requirePermission } from '../../../middlewares/rbac.middleware.js';
import { createLeavePolicyDto, updateLeavePolicyDto } from '../application/dto/leave-policy.dto.js';
import type { LeavePolicyController } from './leave-policy.controller.js';

export function buildLeavePolicyRouter(controller: LeavePolicyController): Router {
  const router = Router();
  router.use(authenticate, requirePermission(Permission.LEAVE_POLICY_MANAGE));

  router.get('/', controller.list);
  router.get('/:id', controller.getById);
  router.post('/', validate(createLeavePolicyDto), controller.create);
  router.patch('/:id', validate(updateLeavePolicyDto), controller.update);
  router.delete('/:id', controller.remove);

  return router;
}
