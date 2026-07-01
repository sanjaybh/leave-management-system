import type { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '@lms/shared';
import { TokenService } from '../modules/auth/application/token.service.js';

const tokenService = new TokenService();

/**
 * Verifies the Bearer access token and attaches the resolved principal
 * (`req.user`) for downstream RBAC checks and controllers. Must run
 * before any `requirePermission` middleware.
 */
export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    next(new UnauthorizedError('Missing or malformed Authorization header'));
    return;
  }

  const token = header.slice('Bearer '.length).trim();
  const decoded = tokenService.verifyAccessToken(token);

  req.user = {
    userId: decoded.sub,
    roleId: decoded.roleId,
    roleName: decoded.roleName,
    permissions: decoded.permissions,
  };
  next();
}
