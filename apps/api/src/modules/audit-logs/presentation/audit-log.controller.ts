import type { Request, Response } from 'express';
import { sendSuccess, asyncHandler } from '@lms/shared';
import type { AuditLogService } from '../application/audit-log.service.js';

export class AuditLogController {
  constructor(private readonly auditLogService: AuditLogService) {}

  listByResource = asyncHandler(async (req: Request, res: Response) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const result = await this.auditLogService.listByResource(
      req.params.resource as string,
      req.query.resourceId as string | undefined,
      page,
      limit,
    );
    sendSuccess(res, 200, 'Audit logs fetched successfully', result.items, result.meta);
  });
}
