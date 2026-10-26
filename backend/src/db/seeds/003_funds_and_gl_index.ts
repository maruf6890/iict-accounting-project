import type { Pool } from "pg";
import type { Seed } from "./run";
import glIndex from "./data/iict-gl-index.json";

interface GlIndexRow {
  key: string;
  code: string | null;
  nameEn: string;
  nameBn: string | null;
  type: "income" | "expense" | "asset" | "liability";
  parentKey: string | null;
  isGroup: boolean;
  sortOrder: number;
}

const FUNDS = [
  { code: "78754", nameEn: "Further Development of SUST", description: "UGC ADP-funded development project" },
  { code: "10001", nameEn: "Revenue", description: null },
  { code: "10002", nameEn: "Capital Fund", description: null },
  { code: "10003", nameEn: "Benevolent Fund", description: null },
  { code: "10004", nameEn: "Provident Fund", description: null },
];

// The IICT GL index (income/expenditure heads) is the institute's regular
// revenue chart, so it is imported under the Revenue fund.
const GL_INDEX_FUND_CODE = "10001";

export const seedFundsAndGlIndex: Seed = {
  name: "003_funds_and_gl_index",
  async run(pool: Pool): Promise<void> {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      for (const fund of FUNDS) {
        await client.query(
          `INSERT INTO funds (code, name_en, description) VALUES ($1, $2, $3)
           ON CONFLICT (code) DO NOTHING`,
          [fund.code, fund.nameEn, fund.description],
        );
      }

      const fundRes = await client.query<{ id: number }>("SELECT id FROM funds WHERE code = $1", [
        GL_INDEX_FUND_CODE,
      ]);
      const fundId = fundRes.rows[0].id;

      const existing = await client.query("SELECT 1 FROM account_heads WHERE fund_id = $1 LIMIT 1", [
        fundId,
      ]);
      if ((existing.rowCount ?? 0) === 0) {
        const typeRes = await client.query<{ id: number; code: string }>(
          "SELECT id, code FROM account_types",
        );
        const typeIdByCode = new Map(typeRes.rows.map((r) => [r.code, r.id]));

        // Rows are ordered parent-first in the source file.
        const idByKey = new Map<string, string>();
        for (const row of glIndex as GlIndexRow[]) {
          const res = await client.query<{ id: string }>(
            `INSERT INTO account_heads
               (fund_id, code, name_en, name_bn, account_type_id, parent_id, is_group, sort_order)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
             RETURNING id`,
            [
              fundId,
              row.code,
              row.nameEn,
              row.nameBn,
              typeIdByCode.get(row.type),
              row.parentKey ? idByKey.get(row.parentKey) : null,
              row.isGroup,
              row.sortOrder,
            ],
          );
          idByKey.set(row.key, res.rows[0].id);
        }
      }

      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },
};
