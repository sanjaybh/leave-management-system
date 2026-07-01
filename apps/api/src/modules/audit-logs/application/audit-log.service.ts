import type { AuditAction } from '@lms/types';
import type { PaginatedResult } from '@lms/types';
import type { AuditLogRepository } from '../infrastructure/audit-log.repository.js';
import type { AuditLogDocument } from '../infrastructure/audit-log.model.js';

/**
 * Append-only audit trail. Every privileged mutation across the system
 * (approvals, rejections, role changes, deletions) should call
 * `record()` so HR/Admin retain full traceability, as mandated by the
 * project's security requirements.
 */
export class AuditLogService {
  constructor(private readonly auditLogRepository: AuditLogRepository) {}

  async record(data: {
    actorId: string | null;
    action: AuditAction;
    resource: string;
    resourceId?: string;
    before?: Record<string, unknown> | null;
    after?: Record<string, unknown> | null;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<void> {
    await this.auditLogRepository.record(data);
  }

  async listByResource(
    resource: string,
    resourceId: string | undefined,
    page: number,
    limit: number,
  ): Promise<PaginatedResult<AuditLogDocument>> {
    const { items, totalItems } = await this.auditLogRepository.findByResource(
      resource,
      resourceId,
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
}
