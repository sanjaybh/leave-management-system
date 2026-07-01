import type { RoleName } from '@lms/types';

/**
 * Augments Express's Request type with the authenticated principal
 * attached by the auth middleware, so controllers get typed access to
 * `req.user` without casting.
 */
declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        roleId: string;
        roleName: RoleName | string;
        permissions: string[];
      };
    }
  }
}

export {};
