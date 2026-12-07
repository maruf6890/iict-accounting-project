import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { ApiError } from "@/utils/ApiError";
import { verifyAccessToken, type AccessTokenPayload, type UserRole } from "@/utils/jwt";
import { findCurrentAccess } from "@/modules/auth/auth.repository";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AccessTokenPayload;
    }
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) {
    return header.slice("Bearer ".length).trim();
  }
  return null;
}

/**
 * Requires a valid access token. Populates req.user on success.
 * The account's active flag and role are re-read from the
 * database on every request, so deactivating a user or changing their role
 * applies immediately rather than when their 15-minute token expires.
 */
export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token) {
    next(ApiError.unauthorized("Missing bearer token"));
    return;
  }
  let payload: AccessTokenPayload;
  try {
    payload = verifyAccessToken(token);
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      next(ApiError.unauthorized("Access token expired"));
      return;
    }
    next(ApiError.unauthorized("Invalid access token"));
    return;
  }
  findCurrentAccess(payload.sub)
    .then((access) => {
      if (!access || !access.isActive) {
        next(ApiError.unauthorized("Account is no longer active"));
        return;
      }
      // iat has one-second resolution, so compare whole seconds.
      const issuedAt = (payload as { iat?: number }).iat ?? 0;
      if (access.sessionsRevokedAt && issuedAt < Math.floor(access.sessionsRevokedAt.getTime() / 1000)) {
        next(ApiError.unauthorized("Session has been signed out"));
        return;
      }
      req.user = { ...payload, role: access.role };
      next();
    })
    .catch(next);
}

/**
 * Requires the authenticated user to hold one of the given roles.
 * Must run after requireAuth.
 */
export function requireRole(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(ApiError.unauthorized());
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(ApiError.forbidden("Your role does not allow this action"));
      return;
    }
    next();
  };
}

/** Director and accountant: everyone except the read-only guest. */
export const staffOnly = requireRole("director", "accountant");
/** Day-to-day accounting work; the director only reviews. */
export const accountantOnly = requireRole("accountant");
export const directorOnly = requireRole("director");
