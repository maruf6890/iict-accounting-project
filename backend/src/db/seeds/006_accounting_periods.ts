import type { Seed } from "./run";

// The financial years used by the IICT budget (July–June). Existing years are left as they are.
const periods = [
  { yearName: "2025-2026", start: "2025-07-01", end: "2026-06-30" },
  { yearName: "2026-2027", start: "2026-07-01", end: "2027-06-30" },
];

export const seedAccountingPeriods: Seed = {
  name: "006_accounting_periods",
  async run(pool): Promise<void> {
    for (const p of periods) {
      await pool.query(
        `INSERT INTO accounting_periods (year_name, period_start, period_end)
         VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
        [p.yearName, p.start, p.end],
      );
    }
  },
};
