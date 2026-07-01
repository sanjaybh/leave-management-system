import bcrypt from 'bcrypt';
import { env } from '@lms/config';
import { PASSWORD_POLICY } from '@lms/config';
import { BadRequestError } from '@lms/shared';

/**
 * Wraps bcrypt and centralizes the password complexity policy so the
 * same rule is enforced everywhere a password is set (registration,
 * reset, admin-initiated change).
 */
export class PasswordService {
  async hash(plain: string): Promise<string> {
    return bcrypt.hash(plain, env.BCRYPT_SALT_ROUNDS);
  }

  async compare(plain: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plain, hash);
  }

  assertPolicy(plain: string): void {
    if (!PASSWORD_POLICY.REGEX.test(plain)) {
      throw new BadRequestError(PASSWORD_POLICY.MESSAGE);
    }
  }
}
