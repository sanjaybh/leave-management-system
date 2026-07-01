import type { NotificationType } from '@lms/types';
import type { PaginatedResult } from '@lms/types';
import type { NotificationRepository } from '../infrastructure/notification.repository.js';
import type { NotificationDocument } from '../infrastructure/notification.model.js';

/**
 * In-app notification service. Distinct from EmailService — this drives
 * the bell icon / notification center in the frontend. The leave-request
 * approval workflow calls `notify()` on every state transition.
 */
export class NotificationService {
  constructor(private readonly notificationRepository: NotificationRepository) {}

  async notify(
    userId: string,
    type: NotificationType,
    title: string,
    message: string,
    metadata?: Record<string, unknown>,
  ): Promise<void> {
    await this.notificationRepository.create({ userId, type, title, message, metadata });
  }

  async listForUser(
    userId: string,
    unreadOnly: boolean,
    page: number,
    limit: number,
  ): Promise<PaginatedResult<NotificationDocument>> {
    const { items, totalItems } = await this.notificationRepository.findForUser(
      userId,
      unreadOnly,
      page,
      limit,
    );
    const totalPages = Math.max(1, Math.ceil(totalItems / limit));
    return {
      items,
      meta: {
        page,
        limit,
        totalItems,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  async markRead(id: string, userId: string): Promise<void> {
    await this.notificationRepository.markRead(id, userId);
  }

  async markAllRead(userId: string): Promise<void> {
    await this.notificationRepository.markAllRead(userId);
  }
}
