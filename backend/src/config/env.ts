import "dotenv/config";
import path from "node:path";
import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  API_PREFIX: z.string().default("/api/v1"),
  CORS_ORIGIN: z.string().default("*"),

  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  PGSSLMODE: z.string().optional(),

  JWT_ACCESS_SECRET: z.string().min(32, "JWT_ACCESS_SECRET must be at least 32 chars"),
  JWT_REFRESH_SECRET: z.string().min(32, "JWT_REFRESH_SECRET must be at least 32 chars"),
  JWT_ACCESS_EXPIRES_IN: z.string().default("15m"),
  JWT_REFRESH_EXPIRES_IN: z.string().default("30d"),

  // Uploaded files (profile photos, signatures) are stored on local disk here.
  UPLOAD_DIR: z.string().default(path.resolve(process.cwd(), "uploads")),
  MAX_UPLOAD_BYTES: z.coerce.number().int().positive().default(2 * 1024 * 1024),

  SEED_ADMIN_EMAIL: z.string().email().default("admin@iict.local"),
  // No default: it's only needed when the seed creates the first admin account.
  // A blank value in .env counts as not set.
  SEED_ADMIN_PASSWORD: z.preprocess((value) => value || undefined, z.string().min(8).optional()),
  SEED_ADMIN_FIRST_NAME: z.string().default("System"),
  SEED_ADMIN_LAST_NAME: z.string().default("Admin"),

  // The second initial account. Budgets are created and owned by the
  // accountant, since the director can only review them.
  SEED_ACCOUNTANT_EMAIL: z.string().email().default("accountant@iict.local"),
  SEED_ACCOUNTANT_PASSWORD: z.preprocess((value) => value || undefined, z.string().min(8).optional()),
  SEED_ACCOUNTANT_FIRST_NAME: z.string().default("System"),
  SEED_ACCOUNTANT_LAST_NAME: z.string().default("Accountant"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // eslint-disable-next-line no-console
  console.error("❌ Invalid environment variables:", parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
export type Env = typeof env;
