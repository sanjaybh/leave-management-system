import { Types } from 'mongoose';
import { NotificationModel, type NotificationDocument } from './notification.model.js';
import type { NotificationType } from '@lms/types';

export class NotificationRepository {
  async create(data: {
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    metadata?: Record<string, unknown>;
  }): Promise<NotificationDocument> {
    return NotificationModel.create({ ...data, userId: new Types.ObjectId(data.userId) });
  }

  async findForUser(
    userId: string,
    unreadOnly: boolean,
    page: number,
    limit: number,
  ): Promise<{ items: NotificationDocument[]; totalItems: number }> {
    const filter: Record<string, unknown> = { userId: new Types.ObjectId(userId) };
    if (unreadOnly) filter.isRead = false;
    const [items, totalItems] = await Promise.all([
      NotificationModel.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      NotificationModel.countDocuments(filter).exec(),
    ]);
    return { items, totalItems };
  }

  async markRead(id: string, userId: string): Promise<void> {
    await NotificationModel.updateOne(
      { _id: id, userId: new Types.ObjectId(userId) },
      { isRead: true, readAt: new Date() },
    ).exec();
  }

  async markAllRead(userId: string): Promise<void> {
    await NotificationModel.updateMany(
      { userId: new Types.ObjectId(userId), isRead: false },
      { isRead: true, readAt: new Date() },
    ).exec();
  }
}
