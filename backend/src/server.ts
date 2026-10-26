import { createApp } from "@/app";
import { env } from "@/config/env";
import { logger } from "@/config/logger";
import { checkDbConnection, pool } from "@/config/db";
import { shutdownPdfRenderer } from "@/modules/reports/pdf-renderer";

async function main(): Promise<void> {
  await checkDbConnection();
  logger.info("✅ Database connection established");

  const app = createApp();

  const server = app.listen(env.PORT, () => {
    logger.info(`🚀 Server listening on port ${env.PORT} (${env.NODE_ENV})`);
    logger.info(`📚 API docs available at http://localhost:${env.PORT}/docs`);
  });

  const shutdown = async (signal: string) => {
    logger.info(`${signal} received, shutting down gracefully...`);
    server.close(async () => {
      await shutdownPdfRenderer();
      await pool.end();
      logger.info("Shutdown complete");
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => void shutdown("SIGTERM"));
  process.on("SIGINT", () => void shutdown("SIGINT"));
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("❌ Failed to start server:", err);
  process.exit(1);
});
