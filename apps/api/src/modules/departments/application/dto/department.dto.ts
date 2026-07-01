import { z } from 'zod';

export const createDepartmentDto = z.object({
  name: z.string().trim().min(1).max(120),
  code: z.string().trim().min(1).max(20),
  description: z.string().optional(),
  headUserId: z.string().optional(),
});
export type CreateDepartmentDto = z.infer<typeof createDepartmentDto>;

export const updateDepartmentDto = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  description: z.string().optional(),
  headUserId: z.string().nullable().optional(),
  isActive: z.boolean().optional(),
});
export type UpdateDepartmentDto = z.infer<typeof updateDepartmentDto>;
