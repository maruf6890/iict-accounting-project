import { ApiError } from "@/utils/ApiError";
import * as budgetRepo from "@/modules/budgets/budget.repository";
import { getBudgetStructure } from "@/modules/budgets/budget-structure.service";
import { query } from "@/config/db";
import { readStoredImageAsDataUri } from "@/utils/file-storage";

// ---------------------------------------------------------------------------
// Data for the printed budget document (summary + detailed pages).
// Built from the same structure the budget forms edit, plus the totals each
// row of the document prints.
// ---------------------------------------------------------------------------

export const PERIOD_KEYS = ["approved", "actual", "revised", "proposed"] as const;
export type PeriodKey = (typeof PERIOD_KEYS)[number];
export type PeriodTotals = Record<PeriodKey, number>;

export interface IncomeCell {
  batchLabel: string | null;
  count: number | null;
  rate: number | null;
  amount: number;
  universityPayablePercent: number | null;
}

export interface ExpenseCell {
  batchLabel: string | null;
  quantity: number | null;
  unitLabel: string | null;
  rate: number | null;
  amount: number;
}

interface Named {
  code: string | null;
  name: string;
  nameBn: string | null;
}

export interface IncomeGroup extends Named {
  categories: (Named & {
    showUniversityPayable: boolean;
    detailLabels: Record<string, string> | null;
    lineItems: { code: string | null; name: string; nameBn: string | null; periods: Record<PeriodKey, IncomeCell> }[];
  })[];
}

export interface ExpenseGroup extends Named {
  categories: (Named & {
    detailLabels: Record<string, string> | null;
    remarks: string | null;
    lineItems: {
      code: string | null;
      name: string;
      nameBn: string | null;
      remarks: string | null;
      periods: Record<PeriodKey, ExpenseCell>;
    }[];
  })[];
}

export interface ReportLetterhead {
  instituteNameBn: string;
  instituteNameEn: string;
  universityNameBn: string;
  universityNameEn: string;
  directorNameEn: string;
  directorTitleBn: string;
  preparedByLabelBn: string;
}

const DEFAULT_LETTERHEAD: ReportLetterhead = {
  instituteNameBn: "ইনস্টিটিউট অফ ইনফরমেশন এন্ড কমিউনিকেশন টেকনোলজি",
  instituteNameEn: "Institute of Information and Communication Technology (IICT)",
  universityNameBn: "শাহজালাল বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, সিলেট",
  universityNameEn: "Shahjalal University of Science and Technology, Sylhet",
  directorNameEn: "[Director's Name]",
  directorTitleBn: "পরিচালক",
  preparedByLabelBn: "প্রস্তুতকারী",
};

export const emptyTotals = (): PeriodTotals => ({ approved: 0, actual: 0, revised: 0, proposed: 0 });

export function addTotals(target: PeriodTotals, source: PeriodTotals): PeriodTotals {
  for (const k of PERIOD_KEYS) target[k] += source[k];
  return target;
}

/** University's share of an income cell, from its university_payable_percent. */
export const payableOf = (cell: IncomeCell): number =>
  cell.universityPayablePercent === null ? 0 : Math.round((cell.amount * cell.universityPayablePercent) / 100);

type AnyCategory = { lineItems: { periods: Record<PeriodKey, { amount: number }> }[] };

export function categoryTotals(category: AnyCategory): PeriodTotals {
  const totals = emptyTotals();
  for (const item of category.lineItems) for (const k of PERIOD_KEYS) totals[k] += item.periods[k].amount;
  return totals;
}

export function categoryPayable(category: IncomeGroup["categories"][number]): PeriodTotals {
  const totals = emptyTotals();
  for (const item of category.lineItems) {
    for (const k of PERIOD_KEYS) totals[k] += payableOf(item.periods[k]);
  }
  return totals;
}

export function groupTotals(group: { categories: AnyCategory[] }): PeriodTotals {
  return group.categories.reduce((t, c) => addTotals(t, categoryTotals(c)), emptyTotals());
}

export function groupPayable(group: IncomeGroup): PeriodTotals {
  return group.categories.reduce((t, c) => addTotals(t, categoryPayable(c)), emptyTotals());
}

export function sectionTotals(groups: { categories: AnyCategory[] }[]): PeriodTotals {
  return groups.reduce((t, g) => addTotals(t, groupTotals(g)), emptyTotals());
}

function readPeriodNumbers(raw: unknown): PeriodTotals | null {
  if (!raw || typeof raw !== "object") return null;
  const src = raw as Partial<Record<PeriodKey, unknown>>;
  if (!PERIOD_KEYS.some((k) => typeof src[k] === "number")) return null;
  const out = emptyTotals();
  for (const k of PERIOD_KEYS) out[k] = typeof src[k] === "number" ? (src[k] as number) : 0;
  return out;
}

export interface BudgetReportData {
  budget: {
    id: string;
    title: string;
    titleBn: string | null;
    financialYear: string;
    status: string;
    generatedAt: string;
  };
  letterhead: ReportLetterhead;
  /**
   * Who approved the budget, once it is APPROVED: their uploaded signature
   * (as a data: URI, so the PDF needs no network access), name and title.
   */
  approval: {
    name: string;
    jobTitle: string;
    role: string;
    approvedAt: string;
    signatureDataUri: string | null;
  } | null;
  /**
   * The surplus brought forward ("উদ্বৃত্ত") shown above the income lines,
   * from budget.details.openingBalance = { approved?, actual?, revised?, proposed? }.
   */
  openingBalance: PeriodTotals | null;
  openingBalanceLabel: string;
  /** "As of" date for the actual column, from budget.details.actualAsOf (YYYY-MM-DD). */
  actualAsOf: string | null;
  income: IncomeGroup[];
  expense: ExpenseGroup[];
}

export async function getBudgetReportData(budgetId: string): Promise<BudgetReportData> {
  const row = await budgetRepo.findById(budgetId);
  if (!row || row.deleted_at) throw ApiError.notFound("Budget not found");
  const structure = await getBudgetStructure(budgetId);
  const details = (row.details ?? {}) as Record<string, unknown>;

  let approval: BudgetReportData["approval"] = null;
  if (row.status === "APPROVED" && row.approved_by && row.approved_at) {
    const res = await query<{ first_name: string; last_name: string; job_title: string; role: string; signature_url: string | null }>(
      "SELECT first_name, last_name, job_title, role, signature_url FROM users WHERE id = $1",
      [row.approved_by],
    );
    const approver = res.rows[0];
    if (approver) {
      approval = {
        name: `${approver.first_name} ${approver.last_name}`.trim(),
        jobTitle: approver.job_title,
        role: approver.role,
        approvedAt: row.approved_at.toISOString(),
        signatureDataUri: await readStoredImageAsDataUri(approver.signature_url),
      };
    }
  }

  const letterhead =
    details.letterhead && typeof details.letterhead === "object"
      ? { ...DEFAULT_LETTERHEAD, ...(details.letterhead as Partial<ReportLetterhead>) }
      : DEFAULT_LETTERHEAD;

  return {
    budget: {
      id: row.id,
      title: row.title,
      titleBn: row.title_bn,
      financialYear: row.financial_year,
      status: row.status,
      generatedAt: new Date().toISOString(),
    },
    letterhead,
    approval,
    openingBalance: readPeriodNumbers(details.openingBalance),
    openingBalanceLabel:
      typeof details.openingBalanceLabel === "string" ? details.openingBalanceLabel : "পূর্ববর্তী অর্থ বছরের উদ্বৃত্ত",
    actualAsOf: typeof details.actualAsOf === "string" ? details.actualAsOf : null,
    // The structure loader always fills all four periods for every line item.
    income: structure.income as unknown as IncomeGroup[],
    expense: structure.expense as unknown as ExpenseGroup[],
  };
}
