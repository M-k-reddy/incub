import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';
import { ValidationError } from '../lib/errors';

/** "price: Too small" for a field, or just the message for whole-body rules. */
function describeIssue(issue: { path: PropertyKey[]; message: string }): string {
  return issue.path.length ? `${issue.path.join('.')}: ${issue.message}` : issue.message;
}

/** Validates and replaces req.body with the parsed (trimmed, normalised) payload. */
export function validateBody(schema: ZodType): RequestHandler {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req.body ?? {});
    if (!parsed.success) {
      const message = parsed.error.issues.map(describeIssue).join('; ');
      throw new ValidationError(message);
    }
    req.body = parsed.data;
    next();
  };
}
