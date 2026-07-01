import { z } from 'zod';
import { LeaveDurationType } from '@lms/types';

export const applyLeaveDto = z
  .object({
    leaveTypeId: z.string().min(1),
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
    durationType: z.nativeEnum(LeaveDurationType).default(LeaveDurationType.FULL_DAY),
    reason: z.string().trim().min(5).max(500),
    documentUrl: z.string().url().optional(),
  })
  .refine((data) => data.endDate >= data.startDate, {
    message: 'endDate must be on or after startDate',
    path: ['endDate'],
  });
export type ApplyLeaveDto = z.infer<typeof applyLeaveDto>;

export const decideLeaveRequestDto = z.object({
  comment: z.string().max(500).optional(),
});
export type DecideLeaveRequestDto = z.infer<typeof decideLeaveRequestDto>;

export const cancelLeaveRequestDto = z.object({
  reason: z.string().trim().min(3).max(500),
});
export type CancelLeaveRequestDto = z.infer<typeof cancelLeaveRequestDto>;

export const listLeaveRequestsQuery = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().optional(),
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED']).optional(),
});
export type ListLeaveRequestsQuery = z.infer<typeof listLeaveRequestsQuery>;
