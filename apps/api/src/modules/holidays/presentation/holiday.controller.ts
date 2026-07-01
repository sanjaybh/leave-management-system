import type { Request, Response } from 'express';
import { sendCreated, sendSuccess, sendNoContent, asyncHandler } from '@lms/shared';
import type { HolidayService } from '../application/holiday.service.js';
import type { CreateHolidayDto, UpdateHolidayDto } from '../application/dto/holiday.dto.js';

export class HolidayController {
  constructor(private readonly holidayService: HolidayService) {}

  create = asyncHandler(async (req: Request, res: Response) => {
    const holiday = await this.holidayService.create(req.body as CreateHolidayDto);
    sendCreated(res, 'Holiday created successfully', holiday);
  });

  listByYear = asyncHandler(async (req: Request, res: Response) => {
    const year = Number(req.query.year) || new Date().getFullYear();
    const holidays = await this.holidayService.listByYear(year);
    sendSuccess(res, 200, 'Holidays fetched successfully', holidays);
  });

  getById = asyncHandler(async (req: Request, res: Response) => {
    const holiday = await this.holidayService.getById(req.params.id as string);
    sendSuccess(res, 200, 'Holiday fetched successfully', holiday);
  });

  update = asyncHandler(async (req: Request, res: Response) => {
    const holiday = await this.holidayService.update(
      req.params.id as string,
      req.body as UpdateHolidayDto,
    );
    sendSuccess(res, 200, 'Holiday updated successfully', holiday);
  });

  remove = asyncHandler(async (req: Request, res: Response) => {
    await this.holidayService.remove(req.params.id as string);
    sendNoContent(res);
  });
}
