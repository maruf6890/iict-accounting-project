import { OpenApiGeneratorV3 } from "@asteasolutions/zod-to-openapi";
import fs from "node:fs";
import path from "node:path";
import { registry } from "./registry";
// Importing route modules registers their paths as a side effect.
import "@/modules/auth/auth.routes";
import "@/modules/users/user.routes";
import "@/modules/permissions/permission.routes";
import "@/modules/account-heads/account-head.routes";
import "@/modules/accounting-periods/period.routes";
import "@/modules/budgets/budget.routes";
import "@/modules/income/income.routes";
import "@/modules/expense/expense.routes";
import "@/modules/reports/report.routes";
import "@/modules/funds/fund.routes";
import "@/modules/api-keys/api-key.routes";
import "@/modules/banking/banking.routes";
import { env } from "@/config/env";

export function getOpenApiDocument() {
  const generator = new OpenApiGeneratorV3(registry.definitions);
  return generator.generateDocument({
    openapi: "3.0.0",
    info: {
      title: "IICT Budget Management API",
      version: "1.0.0",
      description:
        "REST API for authentication, user management, and (upcoming) budget/income/expense workflows.",
    },
    servers: [{ url: env.API_PREFIX, description: "Current environment" }],
  });
}

// Allows `npm run openapi:generate` to dump a static openapi.json file,
// handy for committing to source control or feeding external tools.
if (require.main === module) {
  const doc = getOpenApiDocument();
  const outPath = path.join(__dirname, "../../openapi.json");
  fs.writeFileSync(outPath, JSON.stringify(doc, null, 2));
  // eslint-disable-next-line no-console
  console.log(`✅ OpenAPI document written to ${outPath}`);
}
