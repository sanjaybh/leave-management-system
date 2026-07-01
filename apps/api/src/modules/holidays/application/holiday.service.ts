import { NotFoundError } from '@lms/shared';
import type { HolidayRepository } from '../infrastructure/holiday.repository.js';
import type { HolidayDocument } from '../infrastructure/holiday.model.js';
import type { CreateHolidayDto, UpdateHolidayDto } from './dto/holiday.dto.js';

export class HolidayService {
  constructor(private readonly holidayRepository: HolidayRepository) {}

  async create(dto: CreateHolidayDto): Promise<HolidayDocument> {
    return this.holidayRepository.create(dto);
  }

  async listByYear(year: number): Promise<HolidayDocument[]> {
    return this.holidayRepository.findByYear(year);
  }

  async getById(id: string): Promise<HolidayDocument> {
    const holiday = await this.holidayRepository.findById(id);
    if (!holiday) throw new NotFoundError('Holiday');
    return holiday;
  }

  async update(id: string, dto: UpdateHolidayDto): Promise<HolidayDocument> {
    const updated = await this.holidayRepository.update(id, dto);
    if (!updated) throw new NotFoundError('Holiday');
    return updated;
  }

  async remove(id: string): Promise<void> {
    await this.getById(id);
    await this.holidayRepository.remove(id);
  }
}
