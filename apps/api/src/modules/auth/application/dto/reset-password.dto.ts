import { z } from 'zod';
import { PASSWORD_POLICY } from '@lms/config';

export const resetPasswordDto = z.object({
  token: z.string().min(1, 'Reset token is required'),
  newPassword: z.string().min(PASSWORD_POLICY.MIN_LENGTH).regex(PASSWORD_POLICY.REGEX, {
    message: PASSWORD_POLICY.MESSAGE,
  }),
});

export type ResetPasswordDto = z.infer<typeof resetPasswordDto>;
