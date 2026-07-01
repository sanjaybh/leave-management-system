import type { NextFunction, Request, Response } from 'express';
import { ForbiddenError, UnauthorizedError } from '@lms/shared';

/**
 * Authorization gate. Must run after `authenticate`. Accepts one or
 * more permission keys; the request passes if the user holds ANY of
 * them, matching the "at least one matching permission" RBAC model
 * used throughout this API.
 */
export function requirePermission(...permissions: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError());
      return;
    }
    const hasPermission = permissions.some((p) => req.user!.permissions.includes(p));
    if (!hasPermission) {
      next(new ForbiddenError('You do not have permission to perform this action'));
      return;
    }
    next();
  };
}

/** Restricts a route to one or more specific role names. */
export function requireRole(...roleNames: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new UnauthorizedError());
      return;
    }
    if (!roleNames.includes(req.user.roleName)) {
      next(new ForbiddenError('Your role does not permit this action'));
      return;
    }
    next();
  };
}
