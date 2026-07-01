import { Types } from 'mongoose';
import { LeaveBalanceModel, type LeaveBalanceDocument } from './leave-balance.model.js';

export class LeaveBalanceRepository {
  async findOne(
    userId: string,
    leaveTypeId: string,
    year: number,
  ): Promise<LeaveBalanceDocument | null> {
    return LeaveBalanceModel.findOne({
      userId: new Types.ObjectId(userId),
      leaveTypeId: new Types.ObjectId(leaveTypeId),
      year,
    }).exec();
  }

  async findAllForUser(userId: string, year: number): Promise<LeaveBalanceDocument[]> {
    return LeaveBalanceModel.find({ userId: new Types.ObjectId(userId), year })
      .populate('leaveTypeId', 'name code colorHex')
      .exec();
  }

  async findById(id: string): Promise<LeaveBalanceDocument | null> {
    return LeaveBalanceModel.findById(id).exec();
  }

  async create(data: {
    userId: string;
    leaveTypeId: string;
    policyId: string;
    year: number;
    allocated: number;
    carriedForward?: number;
  }): Promise<LeaveBalanceDocument> {
    const allocated = data.allocated;
    const carriedForward = data.carriedForward ?? 0;
    return LeaveBalanceModel.create({
      userId: new Types.ObjectId(data.userId),
      leaveTypeId: new Types.ObjectId(data.leaveTypeId),
      policyId: new Types.ObjectId(data.policyId),
      year: data.year,
      allocated,
      carriedForward,
      available: allocated + carriedForward,
    });
  }

  /** Atomically deducts `days` from available balance and increments `used`. */
  async deduct(id: string, days: number): Promise<LeaveBalanceDocument | null> {
    return LeaveBalanceModel.findOneAndUpdate(
      { _id: id, available: { $gte: days } },
      { $inc: { used: days, available: -days } },
      { new: true },
    ).exec();
  }

  /** Reverses a prior deduction — used on leave cancellation/rejection. */
  async restore(id: string, days: number): Promise<LeaveBalanceDocument | null> {
    return LeaveBalanceModel.findOneAndUpdate(
      { _id: id },
      { $inc: { used: -days, available: days } },
      { new: true },
    ).exec();
  }

  async adjust(id: string, deltaDays: number): Promise<LeaveBalanceDocument | null> {
    return LeaveBalanceModel.findOneAndUpdate(
      { _id: id },
      { $inc: { adjusted: deltaDays, available: deltaDays } },
      { new: true },
    ).exec();
  }
}
