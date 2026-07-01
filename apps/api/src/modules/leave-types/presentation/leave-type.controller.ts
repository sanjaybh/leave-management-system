import type { Request, Response } from 'express';
import { sendCreated, sendSuccess, sendNoContent, asyncHandler } from '@lms/shared';
import type { LeaveTypeService } from '../application/leave-type.service.js';
import type { CreateLeaveTypeDto, UpdateLeaveTypeDto } from '../application/dto/leave-type.dto.js';

export class LeaveTypeController {
  constructor(private readonly leaveTypeService: LeaveTypeService) {}

  create = asyncHandler(async (req: Request, res: Response) => {
    const leaveType = await this.leaveTypeService.create(req.body as CreateLeaveTypeDto);
    sendCreated(res, 'Leave type created successfully', leaveType);
  });

  list = asyncHandler(async (req: Request, res: Response) => {
    const activeOnly = req.query.activeOnly === 'true';
    const leaveTypes = await this.leaveTypeService.list(activeOnly);
    sendSuccess(res, 200, 'Leave types fetched successfully', leaveTypes);
  });

  getById = asyncHandler(async (req: Request, res: Response) => {
    const leaveType = await this.leaveTypeService.getById(req.params.id as string);
    sendSuccess(res, 200, 'Leave type fetched successfully', leaveType);
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const leaveType = await this.leaveTypeService.update(
      req.params.id as string,
      req.body as UpdateLeaveTypeDto,
    );
    sendSuccess(res, 200, 'Leave type updated successfully', leaveType);
  });

  remove = asyncHandler(async (req: Request, res: Response) => {
    await this.leaveTypeService.remove(req.params.id as string);
    sendNoContent(res);
  });
}
