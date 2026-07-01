import { z } from 'zod';

export const createHolidayDto = z.object({
  name: z.string().trim().min(1).max(120),
  date: z.coerce.date(),
  isOptional: z.boolean().optional(),
  applicableDepartmentIds: z.array(z.string()).optional(),
  description: z.string().optional(),
});
export type CreateHolidayDto = z.infer<typeof createHolidayDto>;

export const updateHolidayDto = createHolidayDto.partial();
export type UpdateHolidayDto = z.infer<typeof updateHolidayDto>;
