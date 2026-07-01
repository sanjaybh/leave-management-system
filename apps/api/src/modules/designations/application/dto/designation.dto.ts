import { z } from 'zod';

export const createDesignationDto = z.object({
  title: z.string().trim().min(1).max(120),
  level: z.coerce.number().int().min(1).max(20).optional(),
  departmentId: z.string().optional(),
});
export type CreateDesignationDto = z.infer<typeof createDesignationDto>;

export const updateDesignationDto = z.object({
  title: z.string().trim().min(1).max(120).optional(),
  level: z.coerce.number().int().min(1).max(20).optional(),
  isActive: z.boolean().optional(),
});
export type UpdateDesignationDto = z.infer<typeof updateDesignationDto>;
