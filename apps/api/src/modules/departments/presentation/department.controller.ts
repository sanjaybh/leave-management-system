import type { Request, Response } from 'express';
import { sendCreated, sendSuccess, sendNoContent, asyncHandler } from '@lms/shared';
import type { DepartmentService } from '../application/department.service.js';
import type { CreateDepartmentDto, UpdateDepartmentDto } from '../application/dto/department.dto.js';

export class DepartmentController {
  constructor(private readonly departmentService: DepartmentService) {}

  create = asyncHandler(async (req: Request, res: Response) => {
    const dept = await this.departmentService.create(req.body as CreateDepartmentDto);
    sendCreated(res, 'Department created successfully', dept);
  });

  list = asyncHandler(async (req: Request, res: Response) => {
    const activeOnly = req.query.activeOnly === 'true';
    const departments = await this.departmentService.list(activeOnly);
    sendSuccess(res, 200, 'Departments fetched successfully', departments);
  });

  getById = asyncHandler(async (req: Request, res: Response) => {
    const dept = await this.departmentService.getById(req.params.id as string);
    sendSuccess(res, 200, 'Department fetched successfully', dept);
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const dept = await this.departmentService.update(
      req.params.id as string,
      req.body as UpdateDepartmentDto,
    );
    sendSuccess(res, 200, 'Department updated successfully', dept);
  });

  remove = asyncHandler(async (req: Request, res: Response) => {
    await this.departmentService.remove(req.params.id as string);
    sendNoContent(res);
  });
}
