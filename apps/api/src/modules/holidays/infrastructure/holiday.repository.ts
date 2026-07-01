import { Types } from 'mongoose';
import { HolidayModel, type HolidayDocument } from './holiday.model.js';

export class HolidayRepository {
  async create(data: {
    name: string;
    date: Date;
    isOptional?: boolean;
    applicableDepartmentIds?: string[];
    description?: string;
  }): Promise<HolidayDocument> {
    return HolidayModel.create({
      ...data,
      applicableDepartmentIds: data.applicableDepartmentIds?.map((id) => new Types.ObjectId(id)) ?? [],
    });
  }

  async findById(id: string): Promise<HolidayDocument | null> {
    return HolidayModel.findOne({ _id: id, isDeleted: false }).exec();
  }

  async findInRange(start: Date, end: Date): Promise<HolidayDocument[]> {
    return HolidayModel.find({
      isDeleted: false,
      date: { $gte: start, $lte: end },
    })
      .sort({ date: 1 })
      .exec();
  }

  async findByYear(year: number): Promise<HolidayDocument[]> {
    return this.findInRange(new Date(`${year}-01-01`), new Date(`${year}-12-31T23:59:59`));
  }

  async update(
    id: string,
    data: Partial<{ name: string; date: Date; isOptional: boolean; description: string }>,
  ): Promise<HolidayDocument | null> {
    return HolidayModel.findOneAndUpdate({ _id: id, isDeleted: false }, data, {
      new: true,
    }).exec();
  }

  async remove(id: string): Promise<void> {
    await HolidayModel.updateOne({ _id: id }, { isDeleted: true }).exec();
  }

  /** Used by leave-day calculations to exclude holidays from totalDays. */
  async countHolidaysInRange(start: Date, end: Date): Promise<Date[]> {
    const holidays = await this.findInRange(start, end);
    return holidays.map((h) => h.date);
  }
}
