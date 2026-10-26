import type { NextFunction, Request, Response } from "express";

type AsyncRouteHandler<Req extends Request = Request> = (
  req: Req,
  res: Response,
  next: NextFunction,
) => Promise<unknown>;

/**
 * Wraps an async Express handler so thrown errors / rejected promises
 * are forwarded to next() instead of crashing the process.
 */
export const asyncHandler =
  <Req extends Request = Request>(handler: AsyncRouteHandler<Req>) =>
  (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(handler(req as Req, res, next)).catch(next);
  };
