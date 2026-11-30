import type { Seed } from "./run";
import { loadIictBudget } from "../sample-data/load-iict-budget";

// The IICT 2025-26 revised / 2026-27 proposed original budget (generated from the
// budget workbook), created as a DRAFT. Skipped if a budget with the same title
// already exists, so it never overwrites changes made in the app. To re-load
// edits made to the data file, use `npm run load:sample-budget`.
export const seedIictBudget: Seed = {
  name: "005_iict_budget_2026_27",
  async run(): Promise<void> {
    await loadIictBudget({ onlyIfMissing: true });
  },
};
