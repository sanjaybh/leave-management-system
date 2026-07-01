import { z } from 'zod';

const accrualRuleDto = z.object({
  frequency: z.enum(['MONTHLY', 'YEARLY', 'ONE_TIME']),
  daysPerCycle: z.coerce.number().min(0),
  carryForwardEnabled: z.boolean().optional(),
  maxCarryForwardDays: z.coerce.number().min(0).optional(),
  encashmentEnabled: z.boolean().optional(),
  maxEncashmentDays: z.coerce.number().min(0).optional(),
});

export const createLeavePolicyDto = z.object({
  name: z.string().trim().min(1).max(120),
  leaveTypeId: z.string().min(1),
  applicableRoleIds: z.array(z.string()).optional(),
  applicableDepartmentIds: z.array(z.string()).optional(),
  annualQuota: z.coerce.number().min(0),
  accrualRule: accrualRuleDto,
  noticePeriodDays: z.coerce.number().min(0).optional(),
  effectiveFrom: z.coerce.date(),
  effectiveTo: z.coerce.date().nullable().optional(),
});
export type CreateLeavePolicyDto = z.infer<typeof createLeavePolicyDto>;

export const updateLeavePolicyDto = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  annualQuota: z.coerce.number().min(0).optional(),
  accrualRule: accrualRuleDto.optional(),
  noticePeriodDays: z.coerce.number().min(0).optional(),
  isActive: z.boolean().optional(),
  effectiveTo: z.coerce.date().nullable().optional(),
});
export type UpdateLeavePolicyDto = z.infer<typeof updateLeavePolicyDto>;
