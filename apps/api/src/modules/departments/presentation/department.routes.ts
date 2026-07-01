import { Router } from 'express';
import { Permission } from '@lms/types';
import { validate } from '../../../middlewares/validate.middleware.js';
import { authenticate } from '../../../middlewares/auth.middleware.js';
import { requirePermission } from '../../../middlewares/rbac.middleware.js';
import { createDepartmentDto, updateDepartmentDto } from '../application/dto/department.dto.js';
import type { DepartmentController } from './department.controller.js';

export function buildDepartmentRouter(controller: DepartmentController): Router {
  const router = Router();
  router.use(authenticate);

  router.get('/', controller.list);
  router.get('/:id', controller.getById);
  router.post(
    '/',
    requirePermission(Permission.DEPARTMENT_MANAGE),
    validate(createDepartmentDto),
    controller.create,
  );
  router.patch(
    '/:id',
    requirePermission(Permission.DEPARTMENT_MANAGE),
    validate(updateDepartmentDto),
    controller.update,
  );
  router.delete('/:id', requirePermission(Permission.DEPARTMENT_MANAGE), controller.remove);

  return router;
}
