import { z } from 'zod';
import { PASSWORD_POLICY } from '@lms/config';

export const registerDto = z.object({
  employeeCode: z.string().trim().min(2).max(20),
  firstName: z.string().trim().min(1).max(80),
  lastName: z.string().trim().min(1).max(80),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(PASSWORD_POLICY.MIN_LENGTH).regex(PASSWORD_POLICY.REGEX, {
    message: PASSWORD_POLICY.MESSAGE,
  }),
  dateOfJoining: z.coerce.date(),
  departmentId: z.string().optional(),
  designationId: z.string().optional(),
  reportingManagerId: z.string().optional(),
  // Only Super Admin/HR-created accounts may specify a non-default role;
  // self-service registration always falls back to EMPLOYEE in the service.
  roleId: z.string().optional(),
});

export type RegisterDto = z.infer<typeof registerDto>;
