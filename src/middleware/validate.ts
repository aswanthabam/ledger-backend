import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { AppError } from '../utils/errors';

type Target = 'body' | 'query';

export const validate =
    (schema: ZodSchema, target: Target = 'body') =>
        (req: Request, _res: Response, next: NextFunction): void => {
            try {
                const parsed = schema.parse(req[target]);
                if (target === 'body') {
                    req.body = parsed;
                } else {
                    req.query = parsed as Record<string, string>;
                }
                next();
            } catch (err) {
                if (err instanceof ZodError) {
                    const messages = err.errors.map((e) => `${e.path.join('.')}: ${e.message}`);
                    next(new AppError(`Validation failed: ${messages.join('; ')}`, 400));
                } else {
                    next(err);
                }
            }
        };
