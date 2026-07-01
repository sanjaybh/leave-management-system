import { z } from 'zod';
import { LeaveTypeCode } from '@lms/types';

export const createLeaveTypeDto = z.object({
  code: z.nativeEnum(LeaveTypeCode),
  name: z.string().trim().min(1).max(80),
  description: z.string().optional(),
  isPaid: z.boolean().optional(),
  requiresApproval: z.boolean().optional(),
  requiresDocumentProof: z.boolean().optional(),
  maxConsecutiveDays: z.coerce.number().int().positive().optional(),
  colorHex: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
});
export type CreateLeaveTypeDto = z.infer<typeof createLeaveTypeDto>;

export const updateLeaveTypeDto = createLeaveTypeDto.omit({ code: true }).partial().extend({
  isActive: z.boolean().optional(),
});
export type UpdateLeaveTypeDto = z.infer<typeof updateLeaveTypeDto>;
