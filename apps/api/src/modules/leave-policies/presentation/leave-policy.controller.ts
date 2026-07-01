import type { Request, Response } from 'express';
import { sendCreated, sendSuccess, sendNoContent, asyncHandler } from '@lms/shared';
import type { LeavePolicyService } from '../application/leave-policy.service.js';
import type {
  CreateLeavePolicyDto,
  UpdateLeavePolicyDto,
} from '../application/dto/leave-policy.dto.js';

export class LeavePolicyController {
  constructor(private readonly leavePolicyService: LeavePolicyService) {}

  create = asyncHandler(async (req: Request, res: Response) => {
    const policy = await this.leavePolicyService.create(req.body as CreateLeavePolicyDto);
    sendCreated(res, 'Leave policy created successfully', policy);
  });

  list = asyncHandler(async (_req: Request, res: Response) => {
    const policies = await this.leavePolicyService.list();
    sendSuccess(res, 200, 'Leave policies fetched successfully', policies);
  });

  getById = asyncHandler(async (req: Request, res: Response) => {
    const policy = await this.leavePolicyService.getById(req.params.id as string);
    sendSuccess(res, 200, 'Leave policy fetched successfully', policy);
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const policy = await this.leavePolicyService.update(
      req.params.id as string,
      req.body as UpdateLeavePolicyDto,
    );
    sendSuccess(res, 200, 'Leave policy updated successfully', policy);
  });

  remove = asyncHandler(async (req: Request, res: Response) => {
    await this.leavePolicyService.remove(req.params.id as string);
    sendNoContent(res);
  });
}
