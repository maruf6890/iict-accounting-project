import type { Pool } from "pg";
import type { Seed } from "./run";

const BANKS = [
  { code: "1005", name: "Sonali Bank", isActive: true },
  { code: "1010", name: "Pubali Bank", isActive: true },
  { code: "1090", name: "Dutch-Bangla Bank Ltd. (DBBL)", isActive: false },
  { code: "1001", name: "Janata Bank", isActive: true },
  { code: "1002", name: "Agrani Bank", isActive: true },
];

const BRANCHES = [
  { bankCode: "1005", name: "SUST", address: "Shahjalal University of Science & Technology, Sylhet", contact: "0821-713100", email: "sust@sonalibank.com" },
  { bankCode: "1005", name: "Sylhet Main", address: "Zindabazar, Sylhet", contact: "0821-713101", email: "sylhet@sonalibank.com" },
  { bankCode: "1010", name: "SURMA", address: "Surma, Sylhet", contact: "0821-713102", email: "surma@pubalibank.com" },
  { bankCode: "1010", name: "Sylhet Branch", address: "Ambarkhana, Sylhet", contact: "0821-713103", email: "sylhet@pubalibank.com" },
  { bankCode: "1090", name: "SUST", address: "Shahjalal University of Science & Technology, Sylhet", contact: "0821-713104", email: "sust@dbbl.com" },
];

// Bank accounts aren't seeded: each one needs a fund and an account head,
// which is a decision for whoever sets them up.
export const seedBanksAndBranches: Seed = {
  name: "004_banks_and_branches",
  async run(pool: Pool): Promise<void> {
    for (const bank of BANKS) {
      await pool.query(
        `INSERT INTO banks (code, name, is_active) VALUES ($1, $2, $3) ON CONFLICT (code) DO NOTHING`,
        [bank.code, bank.name, bank.isActive],
      );
    }
    for (const branch of BRANCHES) {
      await pool.query(
        `INSERT INTO bank_branches (bank_id, name, address, contact, email)
         SELECT id, $2, $3, $4, $5 FROM banks WHERE code = $1
         ON CONFLICT (bank_id, name) DO NOTHING`,
        [branch.bankCode, branch.name, branch.address, branch.contact, branch.email],
      );
    }
  },
};
