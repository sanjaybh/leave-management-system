import type { Request, Response } from 'express';
import { sendSuccess, sendNoContent, asyncHandler } from '@lms/shared';
import type { NotificationService } from '../application/notification.service.js';

export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  list = asyncHandler(async (req: Request, res: Response) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const unreadOnly = req.query.unreadOnly === 'true';
    const result = await this.notificationService.listForUser(
      req.user!.userId,
      unreadOnly,
      page,
      limit,
    );
    sendSuccess(res, 200, 'Notifications fetched successfully', result.items, result.meta);
  });

  markRead = asyncHandler(async (req: Request, res: Response) => {
    await this.notificationService.markRead(req.params.id as string, req.user!.userId);
    sendNoContent(res);
  });

  markAllRead = asyncHandler(async (req: Request, res: Response) => {
    await this.notificationService.markAllRead(req.user!.userId);
    sendNoContent(res);
  });
}
