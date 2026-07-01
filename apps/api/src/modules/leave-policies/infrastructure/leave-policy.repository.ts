import { Types } from 'mongoose';
import { LeavePolicyModel, type LeavePolicyDocument, type AccrualRuleSubdoc } from './leave-policy.model.js';

export interface CreateLeavePolicyData {
  name: string;
  leaveTypeId: string;
  applicableRoleIds?: string[];
  applicableDepartmentIds?: string[];
  annualQuota: number;
  accrualRule: AccrualRuleSubdoc;
  noticePeriodDays?: number;
  effectiveFrom: Date;
  effectiveTo?: Date | null;
}

export class LeavePolicyRepository {
  async create(data: CreateLeavePolicyData): Promise<LeavePolicyDocument> {
    return LeavePolicyModel.create({
      ...data,
      applicableRoleIds: data.applicableRoleIds?.map((id) => new Types.ObjectId(id)) ?? [],
      applicableDepartmentIds:
        data.applicableDepartmentIds?.map((id) => new Types.ObjectId(id)) ?? [],
    });
  }

  async findById(id: string): Promise<LeavePolicyDocument | null> {
    return LeavePolicyModel.findOne({ _id: id, isDeleted: false }).exec();
  }

  async findAll(): Promise<LeavePolicyDocument[]> {
    return LeavePolicyModel.find({ isDeleted: false }).sort({ name: 1 }).exec();
  }

  /**
   * Resolves the single applicable, currently-effective policy for a
   * given leave type + role + department combination. If multiple
   * policies match, the most recently created one wins, allowing newer
   * policy versions to supersede older ones without deleting history.
   */
  async findApplicablePolicy(
    leaveTypeId: string,
    roleId: string,
    departmentId?: string,
  ): Promise<LeavePolicyDocument | null> {
    const now = new Date();
    const filter: Record<string, unknown> = {
      leaveTypeId: new Types.ObjectId(leaveTypeId),
      isActive: true,
      isDeleted: false,
      effectiveFrom: { $lte: now },
      $or: [{ effectiveTo: null }, { effectiveTo: { $gte: now } }],
      $and: [
        {
          $or: [
            { applicableRoleIds: { $size: 0 } },
            { applicableRoleIds: new Types.ObjectId(roleId) },
          ],
        },
        {
          $or: [
            { applicableDepartmentIds: { $size: 0 } },
            ...(departmentId ? [{ applicableDepartmentIds: new Types.ObjectId(departmentId) }] : []),
          ],
        },
      ],
    };
    return LeavePolicyModel.findOne(filter).sort({ createdAt: -1 }).exec();
  }

  async update(
    id: string,
    data: Partial<{
      name: string;
      annualQuota: number;
      accrualRule: AccrualRuleSubdoc;
      noticePeriodDays: number;
      isActive: boolean;
      effectiveTo: Date | null;
    }>,
  ): Promise<LeavePolicyDocument | null> {
    return LeavePolicyModel.findOneAndUpdate({ _id: id, isDeleted: false }, data, {
      new: true,
    }).exec();
  }

  async softDelete(id: string): Promise<void> {
    await LeavePolicyModel.updateOne({ _id: id }, { isDeleted: true, isActive: false }).exec();
  }
}
