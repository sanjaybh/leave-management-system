import type { NextFunction, Request, Response } from 'express';
import type { ZodSchema } from 'zod';
import { ValidationError } from '@lms/shared';

type RequestPart = 'body' | 'query' | 'params';

/**
 * Generic Zod validation middleware. Every route declares which request
 * part(s) to validate and against which schema; on failure it raises a
 * ValidationError (422) caught by the global error handler, and on
 * success it overwrites `req[part]` with the parsed (and coerced) value.
 */
export function validate(schema: ZodSchema, part: RequestPart = 'body') {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      next(new ValidationError(errors));
      return;
    }
    (req as Request & Record<RequestPart, unknown>)[part] = result.data;
    next();
  };
}
