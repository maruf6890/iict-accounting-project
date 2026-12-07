import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "@/config/env";

export type UserRole = "director" | "accountant" | "guest";

export interface AccessTokenPayload {
  sub: string; // user id
  email: string;
  role: UserRole;
  type: "access";
}

export interface RefreshTokenPayload {
  sub: string; // user id
  sessionId: string;
  type: "refresh";
}

export function signAccessToken(payload: Omit<AccessTokenPayload, "type">): string {
  return jwt.sign({ ...payload, type: "access" }, env.JWT_ACCESS_SECRET, {
    expiresIn: env.JWT_ACCESS_EXPIRES_IN,
  } as SignOptions);
}

export function signRefreshToken(payload: Omit<RefreshTokenPayload, "type">): string {
  return jwt.sign({ ...payload, type: "refresh" }, env.JWT_REFRESH_SECRET, {
    expiresIn: env.JWT_REFRESH_EXPIRES_IN,
  } as SignOptions);
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as AccessTokenPayload;
  if (decoded.type !== "access") throw new Error("Invalid token type");
  return decoded;
}

export function verifyRefreshToken(token: string): RefreshTokenPayload {
  const decoded = jwt.verify(token, env.JWT_REFRESH_SECRET) as RefreshTokenPayload;
  if (decoded.type !== "refresh") throw new Error("Invalid token type");
  return decoded;
}

/** Returns a Date for a refresh token's expiry, used to store session records. */
export function refreshTokenExpiryDate(): Date {
  const match = /^(\d+)([smhd])$/.exec(env.JWT_REFRESH_EXPIRES_IN);
  const now = new Date();
  if (!match) {
    now.setDate(now.getDate() + 30);
    return now;
  }
  const [, amountStr, unit] = match;
  const amount = Number(amountStr);
  switch (unit) {
    case "s":
      now.setSeconds(now.getSeconds() + amount);
      break;
    case "m":
      now.setMinutes(now.getMinutes() + amount);
      break;
    case "h":
      now.setHours(now.getHours() + amount);
      break;
    case "d":
      now.setDate(now.getDate() + amount);
      break;
  }
  return now;
}
