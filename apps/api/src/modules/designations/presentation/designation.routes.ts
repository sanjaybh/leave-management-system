import { Router } from 'express';
import { Permission } from '@lms/types';
import { validate } from '../../../middlewares/validate.middleware.js';
import { authenticate } from '../../../middlewares/auth.middleware.js';
import { requirePermission } from '../../../middlewares/rbac.middleware.js';
import { createDesignationDto, updateDesignationDto } from '../application/dto/designation.dto.js';
import type { DesignationController } from './designation.controller.js';

export function buildDesignationRouter(controller: DesignationController): Router {
  const router = Router();
  router.use(authenticate);

  router.get('/', controller.list);
  router.get('/:id', controller.getById);
  router.post(
    '/',
    requirePermission(Permission.DESIGNATION_MANAGE),
    validate(createDesignationDto),
    controller.create,
  );
  router.patch(
    '/:id',
    requirePermission(Permission.DESIGNATION_MANAGE),
    validate(updateDesignationDto),
    controller.update,
  );
  router.delete('/:id', requirePermission(Permission.DESIGNATION_MANAGE), controller.remove);

  return router;
}
