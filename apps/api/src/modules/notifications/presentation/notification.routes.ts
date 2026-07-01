import { Router } from 'express';
import { authenticate } from '../../../middlewares/auth.middleware.js';
import type { NotificationController } from './notification.controller.js';

export function buildNotificationRouter(controller: NotificationController): Router {
  const router = Router();
  router.use(authenticate);

  router.get('/', controller.list);
  router.patch('/:id/read', controller.markRead);
  router.patch('/read-all', controller.markAllRead);

  return router;
}
