import { Types } from 'mongoose';
import {
  LeaveRequestModel,
  type LeaveRequestDocument,
  type ApprovalStepSubdoc,
} from './leave-request.model.js';
import type { LeaveRequestStatus, LeaveDurationType } from '@lms/types';

export interface CreateLeaveRequestData {
  userId: string;
  leaveTypeId: string;
  leaveBalanceId: string;
  startDate: Date;
  endDate: Date;
  durationType: LeaveDurationType;
  totalDays: number;
  reason: string;
  approvalChain: Array<{ approverId: string; order: number }>;
  status: LeaveRequestStatus;
}

export class LeaveRequestRepository {
  async create(data: CreateLeaveRequestData): Promise<LeaveRequestDocument> {
    return LeaveRequestModel.create({
      ...data,
      userId: new Types.ObjectId(data.userId),
      leaveTypeId: new Types.ObjectId(data.leaveTypeId),
      leaveBalanceId: new Types.ObjectId(data.leaveBalanceId),
      approvalChain: data.approvalChain.map((step) => ({
        approverId: new Types.ObjectId(step.approverId),
        order: step.order,
        status: 'PENDING',
      })),
      currentApprovalOrder: 1,
    });
  }

  async findById(id: string): Promise<LeaveRequestDocument | null> {
    return LeaveRequestModel.findOne({ _id: id, isDeleted: false })
      .populate('leaveTypeId', 'name code colorHex isPaid')
      .populate('userId', 'firstName lastName employeeCode')
      .exec();
  }

  async findOverlapping(
    userId: string,
    startDate: Date,
    endDate: Date,
  ): Promise<LeaveRequestDocument[]> {
    return LeaveRequestModel.find({
      userId: new Types.ObjectId(userId),
      isDeleted: false,
      status: { $in: ['PENDING', 'APPROVED'] },
      startDate: { $lte: endDate },
      endDate: { $gte: startDate },
    }).exec();
  }

  async paginateForUser(
    userId: string,
    page: number,
    limit: number,
    status?: LeaveRequestStatus,
  ): Promise<{ items: LeaveRequestDocument[]; totalItems: number }> {
    const filter: Record<string, unknown> = { userId: new Types.ObjectId(userId), isDeleted: false };
    if (status) filter.status = status;
    const [items, totalItems] = await Promise.all([
      LeaveRequestModel.find(filter)
        .populate('leaveTypeId', 'name code colorHex')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      LeaveRequestModel.countDocuments(filter).exec(),
    ]);
    return { items, totalItems };
  }

  async paginateForApprover(
    approverId: string,
    page: number,
    limit: number,
    status?: LeaveRequestStatus,
  ): Promise<{ items: LeaveRequestDocument[]; totalItems: number }> {
    const filter: Record<string, unknown> = {
      'approvalChain.approverId': new Types.ObjectId(approverId),
      isDeleted: false,
    };
    if (status) filter.status = status;
    const [items, totalItems] = await Promise.all([
      LeaveRequestModel.find(filter)
        .populate('leaveTypeId', 'name code colorHex')
        .populate('userId', 'firstName lastName employeeCode')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      LeaveRequestModel.countDocuments(filter).exec(),
    ]);
    return { items, totalItems };
  }

  async paginateAll(
    page: number,
    limit: number,
    filters: { status?: LeaveRequestStatus; userId?: string } = {},
  ): Promise<{ items: LeaveRequestDocument[]; totalItems: number }> {
    const filter: Record<string, unknown> = { isDeleted: false };
    if (filters.status) filter.status = filters.status;
    if (filters.userId) filter.userId = new Types.ObjectId(filters.userId);
    const [items, totalItems] = await Promise.all([
      LeaveRequestModel.find(filter)
        .populate('leaveTypeId', 'name code colorHex')
        .populate('userId', 'firstName lastName employeeCode')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .exec(),
      LeaveRequestModel.countDocuments(filter).exec(),
    ]);
    return { items, totalItems };
  }

  async updateApprovalStep(
    id: string,
    order: number,
    step: Partial<ApprovalStepSubdoc>,
  ): Promise<LeaveRequestDocument | null> {
    return LeaveRequestModel.findOneAndUpdate(
      { _id: id, 'approvalChain.order': order },
      {
        $set: {
          'approvalChain.$.status': step.status,
          'approvalChain.$.actedAt': step.actedAt,
          'approvalChain.$.comment': step.comment,
        },
      },
      { new: true },
    ).exec();
  }

  async setStatus(
    id: string,
    status: LeaveRequestStatus,
    extra: Partial<{
      currentApprovalOrder: number;
      balanceDeducted: boolean;
      cancelledAt: Date;
      cancellationReason: string;
    }> = {},
  ): Promise<LeaveRequestDocument | null> {
    return LeaveRequestModel.findOneAndUpdate(
      { _id: id },
      { status, ...extra },
      { new: true },
    ).exec();
  }
}
