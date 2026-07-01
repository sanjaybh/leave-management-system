import type { Response } from 'express';
import type { PaginationMeta } from '@lms/types';

/**
 * Every controller responds through these helpers so the response
 * envelope shape is identical across the entire API surface.
 */
export function sendSuccess<T>(
  res: Response,
  statusCode: number,
  message: string,
  data: T,
  meta?: PaginationMeta,
): Response {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    ...(meta ? { meta } : {}),
  });
}

export function sendCreated<T>(res: Response, message: string, data: T): Response {
  return sendSuccess(res, 201, message, data);
}

export function sendNoContent(res: Response): Response {
  return res.status(204).send();
}
