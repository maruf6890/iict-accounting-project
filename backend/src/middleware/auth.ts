import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { ApiError } from "@/utils/ApiError";
import { verifyAccessToken, type AccessTokenPayload } from "@/utils/jwt";
import { findActiveApiKey } from "@/modules/api-keys/api-key.repository";
import { findCurrentAccess } from "@/modules/auth/auth.repository";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AccessTokenPayload;
      /** Set when the request was authenticated with an API key instead of a user token. */
      apiKey?: { id: string; name: string };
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
 * The account's active flag, role and permissions are re-read from the
 * database on every request, so deactivating a user or changing their access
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
      req.user = { ...payload, role: access.role, permissions: access.permissions };
      next();
    })
    .catch(next);
}

/**
 * Requires the authenticated user to have ALL of the given permission
 * codes. `director` role is treated as a super-role with full access.
 * Must run after requireAuth.
 */
export function requirePermission(...codes: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(ApiError.unauthorized());
      return;
    }
    if (req.user.role === "director") {
      next();
      return;
    }
    const missing = codes.filter((c) => !req.user!.permissions.includes(c));
    if (missing.length > 0) {
      next(ApiError.forbidden(`Missing required permission(s): ${missing.join(", ")}`));
      return;
    }
    next();
  };
}

/** Requires the authenticated user's role to be one of the given roles. */
export function requireRole(...roles: string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(ApiError.unauthorized());
      return;
    }
    if (!roles.includes(req.user.role)) {
      next(ApiError.forbidden(`Requires role: ${roles.join(" or ")}`));
      return;
    }
    next();
  };
}

const API_KEY_HEADER = "x-api-key";

/**
 * Lets external systems read with an `X-API-Key` header; everything else
 * falls back to requireAuth. API keys are read-only: they never get a user,
 * so requirePermission still blocks them from writes.
 */
export function requireAuthOrApiKey(req: Request, res: Response, next: NextFunction): void {
  const key = req.headers[API_KEY_HEADER];
  if (typeof key !== "string" || key.length === 0) {
    requireAuth(req, res, next);
    return;
  }
  if (req.method !== "GET" && req.method !== "HEAD") {
    next(ApiError.forbidden("API keys are read-only"));
    return;
  }
  findActiveApiKey(key)
    .then((apiKey) => {
      if (!apiKey) {
        next(ApiError.unauthorized("Invalid or revoked API key"));
        return;
      }
      req.apiKey = apiKey;
      next();
    })
    .catch(next);
}
