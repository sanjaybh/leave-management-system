import { Types } from 'mongoose';
import { AuditLogModel, type AuditLogDocument } from './audit-log.model.js';
import type { AuditAction } from '@lms/types';

export class AuditLogRepository {
  async record(data: {
    actorId: string | null;
    action: AuditAction;
    resource: string;
    resourceId?: string;
    before?: Record<string, unknown> | null;
    after?: Record<string, unknown> | null;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<AuditLogDocument> {
    return AuditLogModel.create({
      ...data,
      actorId: data.actorId ? new Types.ObjectId(data.actorId) : null,
    });
  }

  async findByResource(
    resource: string,
    resourceId?: string,
    page = 1,
    limit = 20,
  ): Promise<{ items: AuditLogDocument[]; totalItems: number }> {
    const filter: Record<string, unknown> = { resource };
    if (resourceId) filter.resourceId = resourceId;
    const [items, totalItems] = await Promise.all([
      AuditLogModel.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      AuditLogModel.countDocuments(filter).exec(),
    ]);
    return { items, totalItems };
  }
}
