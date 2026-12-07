import type { Pool } from "pg";
import type { Seed } from "./run";

// The custom column headings the IICT workbook uses, stored as defaults on the
// account heads so they are filled in automatically. Heads that already have
// headings are left alone.

const FUND_CODE = "10001";

const HEADINGS: Record<string, Record<string, string>> = {
  "201": { count: "মাস", rate: "মাসিক ভাড়ার পরিমাণ", amount: "টাকার পরিমাণ" },
  "3257102": {
    quantity: "ক্রেডিট/ক্লাস সংখ্যা/প্রতি সেমিস্টার/ প্রতি মাস",
    rate: "ক্রেডিট/ক্লাস প্রতি/ প্রতি মাস টাকা/প্রতি সেমিস্টার/",
  },
  "3221103": { quantity: "প্রতি সেমিস্টার/ প্রতি মাস", rate: "প্রতি সেমিস্টার/ প্রতি মাস টাকা/" },
  "3111104": { quantity: "প্রতি মাস", rate: "প্রতি মাস (টাকা)" },
};

export const seedAccountHeadHeadings: Seed = {
  name: "008_account_head_headings",
  async run(pool: Pool): Promise<void> {
    for (const [code, labels] of Object.entries(HEADINGS)) {
      await pool.query(
        `UPDATE account_heads SET detail_labels = $3::jsonb
         WHERE code = $2 AND detail_labels IS NULL
           AND fund_id = (SELECT id FROM funds WHERE code = $1)`,
        [FUND_CODE, code, JSON.stringify(labels)],
      );
    }
  },
};
