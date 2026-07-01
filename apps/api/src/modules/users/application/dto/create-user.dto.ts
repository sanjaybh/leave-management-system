import { z } from 'zod';
import { PASSWORD_POLICY } from '@lms/config';

export const createUserDto = z.object({
  employeeCode: z.string().trim().min(2).max(20),
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(PASSWORD_POLICY.MIN_LENGTH).regex(PASSWORD_POLICY.REGEX, {
    message: PASSWORD_POLICY.MESSAGE,
  }),
  dateOfJoining: z.coerce.date(),
  roleId: z.string().min(1, 'roleId is required'),
  departmentId: z.string().optional(),
  designationId: z.string().optional(),
  reportingManagerId: z.string().optional(),
});

export type CreateUserDto = z.infer<typeof createUserDto>;
