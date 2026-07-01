import type { AuditFields } from './audit-fields.types.js';
import type { NotificationType } from '../enums.js';

export interface INotification extends AuditFields {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  readAt?: Date | null;
  metadata?: Record<string, unknown>;
}
