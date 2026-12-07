import type { Pool } from "pg";
import type { Seed } from "./run";

// The workbook groups heads under code ranges (101-200 student fees, 201-300
// capital income, ...). The flat GL index has no such level, so this seed adds
// each range as a group head and moves the existing heads under it.
// Heads without a code are matched by their English name.

const FUND_CODE = "10001";

interface GroupSpec {
  code: string;
  nameEn: string;
  nameBn: string;
  /** Code of the existing group the new group sits under. */
  parentCode: string;
  sortOrder: number;
  /** Heads to move in, by code (or by English name when they have none). */
  members: string[];
  /** Move every other leaf head directly under the parent into this group. */
  takesRemainingLeaves?: boolean;
}

const GROUPS: GroupSpec[] = [
  {
    code: "101-200",
    nameEn: "Fees from Students",
    nameBn: "ছাত্র-ছাত্রীদের নিকট থেকে ফিস",
    parentCode: "INC",
    sortOrder: 1,
    members: ["101", "102", "103", "104", "105", "106", "107"],
  },
  {
    code: "201-300",
    nameEn: "Capital Income",
    nameBn: "মূলধনী আয়",
    parentCode: "INC",
    sortOrder: 2,
    members: ["201", "202", "203"],
  },
  {
    code: "301-400",
    nameEn: "Other Income",
    nameBn: "অন্যান্য আয়",
    parentCode: "INC",
    sortOrder: 3,
    members: ["301", "302", "Sale of Tender Schedule"],
  },
  {
    code: "401-500",
    nameEn: "University Central Revenue Fund / Grants",
    nameBn: "বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল/অনুদান",
    parentCode: "INC",
    sortOrder: 4,
    members: [
      "401",
      "402",
      "403",
      "SUST Grants (Revenue) for Software students Internee ship",
      "Grant from CRTC to PGD",
      "University Contingency",
      "University Grant",
      "IICT Prokolpo",
      "UGC Grant",
    ],
  },
  {
    code: "501-600",
    nameEn: "Miscellaneous Receipts",
    nameBn: "বিবিধ প্রাপ্তি",
    parentCode: "INC",
    sortOrder: 5,
    members: ["501", "Sale of Old Khata & Paper", "Sale of Condemned Goods"],
  },
  {
    code: "ক",
    nameEn: "Academic & Revenue Expenses",
    nameBn: "একাডেমিক ও রাজস্ব ব্যয়",
    parentCode: "EXP",
    sortOrder: 1,
    members: [],
    takesRemainingLeaves: true,
  },
];

export const seedAccountHeadGroups: Seed = {
  name: "007_account_head_groups",
  async run(pool: Pool): Promise<void> {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");

      const fund = await client.query<{ id: number }>("SELECT id FROM funds WHERE code = $1", [FUND_CODE]);
      if (!fund.rows[0]) {
        await client.query("COMMIT");
        return;
      }
      const fundId = fund.rows[0].id;

      for (const group of GROUPS) {
        const parent = await client.query<{ id: string; account_type_id: number }>(
          "SELECT id, account_type_id FROM account_heads WHERE fund_id = $1 AND code = $2",
          [fundId, group.parentCode],
        );
        if (!parent.rows[0]) continue;

        const existing = await client.query<{ id: string }>(
          "SELECT id FROM account_heads WHERE fund_id = $1 AND code = $2",
          [fundId, group.code],
        );
        let groupId = existing.rows[0]?.id;
        if (!groupId) {
          const created = await client.query<{ id: string }>(
            `INSERT INTO account_heads
               (fund_id, code, name_en, name_bn, account_type_id, parent_id, is_group, sort_order)
             VALUES ($1, $2, $3, $4, $5, $6, true, $7)
             RETURNING id`,
            [fundId, group.code, group.nameEn, group.nameBn, parent.rows[0].account_type_id, parent.rows[0].id, group.sortOrder],
          );
          groupId = created.rows[0].id;
        }

        if (group.members.length > 0) {
          await client.query(
            `UPDATE account_heads SET parent_id = $2
             WHERE fund_id = $1 AND parent_id = $3 AND is_group = false
               AND (code = ANY($4::text[]) OR (code IS NULL AND name_en = ANY($4::text[])))`,
            [fundId, groupId, parent.rows[0].id, group.members],
          );
        }
        if (group.takesRemainingLeaves) {
          await client.query(
            `UPDATE account_heads SET parent_id = $2
             WHERE fund_id = $1 AND parent_id = $3 AND is_group = false`,
            [fundId, groupId, parent.rows[0].id],
          );
        }
      }

      // The other two expenditure groups are lettered like the workbook's.
      await client.query(
        `UPDATE account_heads SET code = CASE code WHEN 'CAPEX' THEN 'খ' ELSE 'গ' END
         WHERE fund_id = $1 AND code IN ('CAPEX', 'MISC')`,
        [fundId],
      );

      await client.query("COMMIT");
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  },
};
