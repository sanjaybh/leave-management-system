import { Router } from 'express';
import { Permission } from '@lms/types';
import { validate } from '../../../middlewares/validate.middleware.js';
import { authenticate } from '../../../middlewares/auth.middleware.js';
import { requirePermission } from '../../../middlewares/rbac.middleware.js';
import { createHolidayDto, updateHolidayDto } from '../application/dto/holiday.dto.js';
import type { HolidayController } from './holiday.controller.js';

export function buildHolidayRouter(controller: HolidayController): Router {
  const router = Router();
  router.use(authenticate);

  router.get('/', controller.listByYear);
  router.get('/:id', controller.getById);
  router.post(
    '/',
    requirePermission(Permission.HOLIDAY_MANAGE),
    validate(createHolidayDto),
    controller.create,
  );
  router.patch(
    '/:id',
    requirePermission(Permission.HOLIDAY_MANAGE),
    validate(updateHolidayDto),
    controller.update,
  );
  router.delete('/:id', requirePermission(Permission.HOLIDAY_MANAGE), controller.remove);

  return router;
}
