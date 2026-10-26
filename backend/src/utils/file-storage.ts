import { randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import express, { type NextFunction, type Request, type Response } from "express";
import { env } from "@/config/env";
import { logger } from "@/config/logger";
import { ApiError } from "@/utils/ApiError";

/** Sub-folders of UPLOAD_DIR; also the URL segment under /uploads. */
export type UploadKind = "profile-photos" | "signatures";

export const PUBLIC_UPLOAD_PREFIX = "/uploads";

const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp"];

/**
 * Identifies the image from its first bytes rather than trusting the file
 * name or the Content-Type the client sent.
 */
function detectImageExtension(buf: Buffer): "png" | "jpg" | "webp" | null {
  if (buf.length >= 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return "png";
  }
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.length >= 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
    return "webp";
  }
  return null;
}

/**
 * Accepts the raw image as the request body (Content-Type: image/png,
 * image/jpeg or image/webp), capped at MAX_UPLOAD_BYTES.
 */
export const imageUploadBody = [
  express.raw({ type: ACCEPTED_TYPES, limit: env.MAX_UPLOAD_BYTES }),
  (req: Request, _res: Response, next: NextFunction) => {
    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
      next(ApiError.badRequest("Send a PNG, JPEG or WebP image as the request body"));
      return;
    }
    next();
  },
];

/** Saves an image under UPLOAD_DIR/<kind>/ and returns its public path, e.g. /uploads/signatures/<uuid>.png */
export async function saveImage(kind: UploadKind, data: Buffer): Promise<string> {
  const ext = detectImageExtension(data);
  if (!ext) throw ApiError.badRequest("Only PNG, JPEG and WebP images are allowed");

  const dir = path.join(env.UPLOAD_DIR, kind);
  await fs.mkdir(dir, { recursive: true });
  const fileName = `${randomUUID()}.${ext}`;
  await fs.writeFile(path.join(dir, fileName), data, { flag: "wx" });
  return `${PUBLIC_UPLOAD_PREFIX}/${kind}/${fileName}`;
}

/**
 * Removes a file previously returned by saveImage. Paths that don't resolve
 * inside UPLOAD_DIR (old external URLs, tampered values) are ignored.
 */
export async function deleteStoredFile(publicPath: string | null | undefined): Promise<void> {
  const target = storedFilePath(publicPath);
  if (!target) return;
  try {
    await fs.unlink(target);
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== "ENOENT") {
      logger.warn({ err, publicPath }, "Could not delete stored file");
    }
  }
}

const MIME_BY_EXT: Record<string, string> = { png: "image/png", jpg: "image/jpeg", webp: "image/webp" };

/** Resolves a public path from saveImage to its file on disk, or null if it isn't one of ours. */
function storedFilePath(publicPath: string | null | undefined): string | null {
  if (!publicPath?.startsWith(`${PUBLIC_UPLOAD_PREFIX}/`)) return null;
  const root = path.resolve(env.UPLOAD_DIR);
  const target = path.resolve(root, publicPath.slice(PUBLIC_UPLOAD_PREFIX.length + 1));
  return target.startsWith(root + path.sep) ? target : null;
}

/** Reads a stored image as a data: URI (e.g. to embed a signature in a PDF); null if missing. */
export async function readStoredImageAsDataUri(publicPath: string | null | undefined): Promise<string | null> {
  const file = storedFilePath(publicPath);
  const mime = MIME_BY_EXT[path.extname(file ?? "").slice(1)];
  if (!file || !mime) return null;
  try {
    return `data:${mime};base64,${(await fs.readFile(file)).toString("base64")}`;
  } catch {
    return null;
  }
}
