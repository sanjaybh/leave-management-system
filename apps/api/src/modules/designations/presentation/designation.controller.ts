import type { Request, Response } from 'express';
import { sendCreated, sendSuccess, sendNoContent, asyncHandler } from '@lms/shared';
import type { DesignationService } from '../application/designation.service.js';
import type {
  CreateDesignationDto,
  UpdateDesignationDto,
} from '../application/dto/designation.dto.js';

export class DesignationController {
  constructor(private readonly designationService: DesignationService) {}

  create = asyncHandler(async (req: Request, res: Response) => {
    const designation = await this.designationService.create(req.body as CreateDesignationDto);
    sendCreated(res, 'Designation created successfully', designation);
  });

  list = asyncHandler(async (req: Request, res: Response) => {
    const designations = await this.designationService.list(req.query.departmentId as string);
    sendSuccess(res, 200, 'Designations fetched successfully', designations);
  });

  getById = asyncHandler(async (req: Request, res: Response) => {
    const designation = await this.designationService.getById(req.params.id as string);
    sendSuccess(res, 200, 'Designation fetched successfully', designation);
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const designation = await this.designationService.update(
      req.params.id as string,
      req.body as UpdateDesignationDto,
    );
    sendSuccess(res, 200, 'Designation updated successfully', designation);
  });

  remove = asyncHandler(async (req: Request, res: Response) => {
    await this.designationService.remove(req.params.id as string);
    sendNoContent(res);
  });
}
