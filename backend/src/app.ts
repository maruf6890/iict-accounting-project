import express, { type Express } from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import cookieParser from "cookie-parser";
import pinoHttp from "pino-http";
import rateLimit from "express-rate-limit";
import { apiReference } from "@scalar/express-api-reference";
import { env } from "@/config/env";
import { logger } from "@/config/logger";
import { errorHandler, notFoundHandler } from "@/middleware/errorHandler";
import { authRouter } from "@/modules/auth/auth.routes";
import { userRouter } from "@/modules/users/user.routes";
import { permissionRouter } from "@/modules/permissions/permission.routes";
import { accountHeadRouter } from "@/modules/account-heads/account-head.routes";
import { periodRouter } from "@/modules/accounting-periods/period.routes";
import { budgetRouter } from "@/modules/budgets/budget.routes";
import { incomeRouter } from "@/modules/income/income.routes";
import { expenseRouter } from "@/modules/expense/expense.routes";
import { reportRouter } from "@/modules/reports/report.routes";
import { fundRouter } from "@/modules/funds/fund.routes";
import { apiKeyRouter } from "@/modules/api-keys/api-key.routes";
import { bankAccountRouter, bankRouter, branchRouter } from "@/modules/banking/banking.routes";
import { getOpenApiDocument } from "@/openapi/generate";
import { PUBLIC_UPLOAD_PREFIX } from "@/utils/file-storage";

export function createApp(): Express {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
  app.use(compression());
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use(pinoHttp({ logger, autoLogging: env.NODE_ENV !== "test" }));

  // Uploaded files live on local disk. Names are random UUIDs, so they can be
  // cached forever and can't be guessed; directory listings are off.
  app.use(
    PUBLIC_UPLOAD_PREFIX,
    express.static(env.UPLOAD_DIR, { index: false, dotfiles: "deny", maxAge: "30d", immutable: true }),
  );

  // Baseline rate limit across the whole API; auth routes layer a tighter one on top.
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 300,
      standardHeaders: true,
      legacyHeaders: false,
    }),
  );

  app.get("/health", (_req, res) => {
    res.status(200).json({ success: true, data: { status: "ok", uptime: process.uptime() } });
  });

  // --- OpenAPI docs ---
  const openApiDocument = getOpenApiDocument();
  app.get("/openapi.json", (_req, res) => res.json(openApiDocument));
  app.use(
    "/docs",
    apiReference({
      spec: { content: openApiDocument },
      theme: "purple",
    }),
  );

  // --- API routes ---
  const api = express.Router();
  api.use("/auth", authRouter);
  api.use("/users", userRouter);
  api.use("/permissions", permissionRouter);
  api.use("/funds", fundRouter);
  api.use("/account-heads", accountHeadRouter);
  api.use("/api-keys", apiKeyRouter);
  api.use("/banks", bankRouter);
  api.use("/bank-branches", branchRouter);
  api.use("/bank-accounts", bankAccountRouter);
  api.use("/accounting-periods", periodRouter);
  api.use("/budgets", budgetRouter);
  api.use("/", incomeRouter);
  api.use("/", expenseRouter);
  api.use("/budgets", reportRouter);
  app.use(env.API_PREFIX, api);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
