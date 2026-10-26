import type { NextFunction, Request, Response } from "express";
import { ApiError } from "@/utils/ApiError";
import { logger } from "@/config/logger";

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(ApiError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof ApiError) {
    if (err.statusCode >= 500) {
      logger.error({ err, path: req.originalUrl }, err.message);
    }
    res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
      },
    });
    return;
  }

  // Errors from express.json / express.raw (body-parser) carry a `type`.
  if (typeof err === "object" && err !== null && "type" in err) {
    const type = (err as { type: string }).type;
    if (type === "entity.too.large") {
      res.status(413).json({
        success: false,
        error: { code: "VALIDATION_ERROR", message: "The upload is too large (2 MB at most)" },
      });
      return;
    }
    if (type === "entity.parse.failed") {
      res.status(400).json({
        success: false,
        error: { code: "VALIDATION_ERROR", message: "The request body is not valid JSON" },
      });
      return;
    }
  }

  // Postgres unique_violation surfaced as a raw error from pg
  if (typeof err === "object" && err !== null && "code" in err) {
    const pgCode = (err as { code: string }).code;
    const pgMessage = (err as { message?: string }).message;

    if (pgCode === "23505") {
      res.status(409).json({
        success: false,
        error: { code: "CONFLICT", message: "A record with these values already exists" },
      });
      return;
    }
    if (pgCode === "23P01") {
      res.status(409).json({
        success: false,
        error: {
          code: "CONFLICT",
          message: "This date range overlaps with an existing accounting period",
        },
      });
      return;
    }
    if (pgCode === "23503") {
      res.status(400).json({
        success: false,
        error: { code: "VALIDATION_ERROR", message: "Referenced record does not exist" },
      });
      return;
    }
    if (pgCode === "23514") {
      res.status(400).json({
        success: false,
        error: { code: "VALIDATION_ERROR", message: pgMessage ?? "Constraint check failed" },
      });
      return;
    }
    // P0001 = RAISE EXCEPTION from a trigger (e.g. account_heads cycle guard)
    if (pgCode === "P0001") {
      res.status(409).json({
        success: false,
        error: { code: "CONFLICT", message: pgMessage ?? "Operation rejected by database rule" },
      });
      return;
    }
  }

  logger.error({ err, path: req.originalUrl }, "Unhandled error");
  res.status(500).json({
    success: false,
    error: { code: "INTERNAL_ERROR", message: "Something went wrong" },
  });
}
