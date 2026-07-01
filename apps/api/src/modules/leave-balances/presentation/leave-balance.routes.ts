import { Router } from 'express';
import { z } from 'zod';
import { Permission } from '@lms/types';
import { validate } from '../../../middlewares/validate.middleware.js';
import { authenticate } from '../../../middlewares/auth.middleware.js';
import { requirePermission } from '../../../middlewares/rbac.middleware.js';
import type { LeaveBalanceController } from './leave-balance.controller.js';

const adjustBalanceDto = z.object({
  deltaDays: z.coerce.number().refine((v) => v !== 0, 'deltaDays must be non-zero'),
});

export function buildLeaveBalanceRouter(controller: LeaveBalanceController): Router {
  const router = Router();
  router.use(authenticate);

  router.get('/me', controller.listMine);
  router.get('/user/:userId', controller.listForUser);
  router.patch(
    '/:balanceId/adjust',
    requirePermission(Permission.LEAVE_BALANCE_ADJUST),
    validate(adjustBalanceDto),
    controller.adjust,
  );

  return router;
}
