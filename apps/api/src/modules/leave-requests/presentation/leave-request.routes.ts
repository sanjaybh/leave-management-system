import { Router } from 'express';
import { Permission } from '@lms/types';
import { validate } from '../../../middlewares/validate.middleware.js';
import { authenticate } from '../../../middlewares/auth.middleware.js';
import { requirePermission } from '../../../middlewares/rbac.middleware.js';
import {
  applyLeaveDto,
  decideLeaveRequestDto,
  cancelLeaveRequestDto,
  listLeaveRequestsQuery,
} from '../application/dto/leave-request.dto.js';
import type { LeaveRequestController } from './leave-request.controller.js';

export function buildLeaveRequestRouter(controller: LeaveRequestController): Router {
  const router = Router();
  router.use(authenticate);

  /**
   * @openapi
   * /leave-requests:
   *   post:
   *     tags: [Leave Requests]
   *     summary: Submit a new leave request
   *   get:
   *     tags: [Leave Requests]
   *     summary: List the authenticated user's own leave requests
   */
  router.post(
    '/',
    requirePermission(Permission.LEAVE_REQUEST_CREATE),
    validate(applyLeaveDto),
    controller.apply,
  );
  router.get('/me', validate(listLeaveRequestsQuery, 'query'), controller.listMine);

  /**
   * @openapi
   * /leave-requests/team:
   *   get:
   *     tags: [Leave Requests]
   *     summary: List leave requests awaiting the authenticated manager's decision
   */
  router.get(
    '/team',
    requirePermission(Permission.LEAVE_REQUEST_READ_TEAM),
    validate(listLeaveRequestsQuery, 'query'),
    controller.listTeam,
  );

  /**
   * @openapi
   * /leave-requests/all:
   *   get:
   *     tags: [Leave Requests]
   *     summary: List every leave request (HR/Admin)
   */
  router.get(
    '/all',
    requirePermission(Permission.LEAVE_REQUEST_READ_ALL),
    validate(listLeaveRequestsQuery, 'query'),
    controller.listAll,
  );

  router.get('/:id', controller.getById);

  router.post(
    '/:id/approve',
    requirePermission(Permission.LEAVE_REQUEST_APPROVE),
    validate(decideLeaveRequestDto),
    controller.approve,
  );
  router.post(
    '/:id/reject',
    requirePermission(Permission.LEAVE_REQUEST_REJECT),
    validate(decideLeaveRequestDto),
    controller.reject,
  );
  router.post(
    '/:id/cancel',
    requirePermission(Permission.LEAVE_REQUEST_CANCEL_OWN),
    validate(cancelLeaveRequestDto),
    controller.cancel,
  );

  return router;
}
