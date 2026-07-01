import { Router } from 'express';
import { Permission } from '@lms/types';
import { validate } from '../../../middlewares/validate.middleware.js';
import { authenticate } from '../../../middlewares/auth.middleware.js';
import { requirePermission } from '../../../middlewares/rbac.middleware.js';
import { createLeaveTypeDto, updateLeaveTypeDto } from '../application/dto/leave-type.dto.js';
import type { LeaveTypeController } from './leave-type.controller.js';

export function buildLeaveTypeRouter(controller: LeaveTypeController): Router {
  const router = Router();
  router.use(authenticate);

  router.get('/', controller.list);
  router.get('/:id', controller.getById);
  router.post(
    '/',
    requirePermission(Permission.LEAVE_TYPE_MANAGE),
    validate(createLeaveTypeDto),
    controller.create,
  );
  router.patch(
    '/:id',
    requirePermission(Permission.LEAVE_TYPE_MANAGE),
    validate(updateLeaveTypeDto),
    controller.update,
  );
  router.delete('/:id', requirePermission(Permission.LEAVE_TYPE_MANAGE), controller.remove);

  return router;
}
