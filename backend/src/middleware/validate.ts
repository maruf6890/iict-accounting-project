import type { NextFunction, Request, Response } from "express";
import { z, ZodError, type ZodTypeAny } from "zod";
import { ApiError } from "@/utils/ApiError";

export interface ValidationSchemas {
  body?: ZodTypeAny;
  query?: ZodTypeAny;
  params?: ZodTypeAny;
}

/**
 * Validates req.body / req.query / req.params against the provided zod
 * schemas and replaces them with the parsed (and thus coerced/defaulted)
 * values. Throws a 400 ApiError with field-level details on failure.
 */
export function validate(schemas: ValidationSchemas) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      if (schemas.query) {
        req.query = schemas.query.parse(req.query) as typeof req.query;
      }
      if (schemas.params) {
        req.params = schemas.params.parse(req.params) as typeof req.params;
      }
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const details = err.errors.map((e) => ({
          field: e.path.join("."),
          message: e.message,
        }));
        next(ApiError.badRequest("Validation failed", details));
        return;
      }
      next(err);
    }
  };
}

/** Reusable primitive for path params like { id: uuid } */
export const uuidParamSchema = z.object({
  id: z.string().uuid("id must be a valid UUID"),
});
