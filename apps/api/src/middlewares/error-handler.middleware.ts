import type { NextFunction, Request, Response } from 'express';
import { AppError } from '@lms/shared';
import type { Logger } from '@lms/shared';
import { env } from '@lms/config';

/**
 * Last middleware in the chain. Operational errors (AppError) return a
 * predictable JSON envelope; anything else is treated as a bug, logged
 * with full context, and masked from the client in production.
 */
export function createErrorHandler(logger: Logger) {
  return function errorHandler(
    err: Error,
    req: Request,
    res: Response,
    _next: NextFunction,
  ): void {
    if (err instanceof AppError) {
      if (!err.isOperational || err.statusCode >= 500) {
        logger.error(err.message, { stack: err.stack, path: req.path });
      }
      res.status(err.statusCode).json({
        success: false,
        message: err.message,
        ...(err.errors ? { errors: err.errors } : {}),
        ...(env.NODE_ENV !== 'production' ? { stack: err.stack } : {}),
      });
      return;
    }

    logger.error('Unhandled error', { message: err.message, stack: err.stack, path: req.path });
    res.status(500).json({
      success: false,
      message: env.NODE_ENV === 'production' ? 'Internal server error' : err.message,
      ...(env.NODE_ENV !== 'production' ? { stack: err.stack } : {}),
    });
  };
}
