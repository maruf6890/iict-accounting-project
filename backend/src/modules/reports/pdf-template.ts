import fs from "node:fs";
import path from "node:path";
import {
  type BudgetReportData,
  type ExpenseCell,
  type ExpenseGroup,
  type IncomeCell,
  type IncomeGroup,
  type PeriodKey,
  type PeriodTotals,
  PERIOD_KEYS,
  addTotals,
  categoryPayable,
  categoryTotals,
  emptyTotals,
  groupPayable,
  groupTotals,
  payableOf,
  sectionTotals,
} from "./report.service";
import { toBnDate, toBnDigits, toBnJobTitle, BN_STATUS_LABELS } from "@/utils/bn-format";

// ---------------------------------------------------------------------------
// The printed budget document, laid out like IICT's paper budget:
//   1. Summary (সারাংশ): expenditure, then income — one row per category.
//   2. Detailed statement (বিস্তারিত বিবরণী): income, then expenditure — every
//      line item with its per-period breakdown (batch, count × rate, …).
// ---------------------------------------------------------------------------

let cachedFontFaceCss: string | null = null;

/**
 * Optional SolaimanLipi font files, kept with the code so the PDF needs no
 * network access: src/assets/fonts/SolaimanLipi*.ttf (or .otf/.woff/.woff2).
 * A file whose name contains "bold" is used for bold text; otherwise the
 * browser makes the regular face bold.
 */
const CUSTOM_FONT_DIR = path.join(__dirname, "..", "..", "assets", "fonts");
const CUSTOM_FONT_FAMILY = "SolaimanLipi";

function findCustomFonts(): { file: string; weight: number }[] {
  if (!fs.existsSync(CUSTOM_FONT_DIR)) return [];
  const files = fs.readdirSync(CUSTOM_FONT_DIR).filter((f) => /^solaiman.*\.(ttf|otf|woff2?)$/i.test(f));
  const regular = files.find((f) => !/bold/i.test(f));
  const bold = files.find((f) => /bold/i.test(f));
  return [
    ...(regular ? [{ file: regular, weight: 400 }] : []),
    ...(bold ? [{ file: bold, weight: 700 }] : []),
  ];
}

const FONT_FORMATS: Record<string, string> = { ttf: "truetype", otf: "opentype", woff: "woff", woff2: "woff2" };

/** The CSS font stack: SolaimanLipi when its file is present, with Noto Sans Bengali as the fallback. */
const fontStack = () =>
  findCustomFonts().length ? `'${CUSTOM_FONT_FAMILY}', 'Noto Sans Bengali', sans-serif` : "'Noto Sans Bengali', sans-serif";

/** Inlines the fonts (SolaimanLipi if present, and Noto Sans Bengali from @fontsource) into the page. */
function getFontFaceCss(): string {
  if (cachedFontFaceCss) return cachedFontFaceCss;
  const fontsDir = path.join(require.resolve("@fontsource/noto-sans-bengali/package.json"), "..", "files");
  const font = (weight: number) =>
    fs.readFileSync(path.join(fontsDir, `noto-sans-bengali-bengali-${weight}-normal.woff2`)).toString("base64");
  const noto = [400, 700].map(
    (w) => `@font-face { font-family: 'Noto Sans Bengali'; font-style: normal; font-weight: ${w};
        src: url(data:font/woff2;base64,${font(w)}) format('woff2'); }`,
  );
  const custom = findCustomFonts().map(({ file, weight }) => {
    const ext = file.split(".").pop()!.toLowerCase();
    const data = fs.readFileSync(path.join(CUSTOM_FONT_DIR, file)).toString("base64");
    return `@font-face { font-family: '${CUSTOM_FONT_FAMILY}'; font-style: normal; font-weight: ${weight};
        src: url(data:font/${ext};base64,${data}) format('${FONT_FORMATS[ext]}'); }`;
  });
  cachedFontFaceCss = [...custom, ...noto].join("\n");
  return cachedFontFaceCss;
}

/**
 * Escapes text for the page and prints its digits in Bengali, so codes, names
 * and notes match the figures: "201-300" -> "২০১-৩০০". Only for text, never attributes.
 */
const esc = (input: string | null | undefined): string =>
  toBnDigits((input ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"));

/** Bengali digits with thousands separators, as on the paper budget: 4080000 -> "৪,০৮০,০০০". */
const bn = (n: number): string => toBnDigits(Math.round(n).toLocaleString("en-US"));
/** A total: "-" when zero, like the paper budget's empty totals. */
const fig = (n: number): string => (n ? bn(n) : "-");
/** An optional breakdown figure (count, rate, quantity): blank when missing. */
const opt = (n: number | null): string => (n === null ? "" : toBnDigits(n.toLocaleString("en-US")));
/** Multi-line text such as batch notes, with line breaks kept. */
const text = (s: string | null | undefined): string => esc(s).replace(/\n/g, "<br>");

const LETTERS = ["ক", "খ", "গ", "ঘ", "ঙ", "চ", "ছ", "জ", "ঝ", "ঞ", "ট", "ঠ", "ড", "ঢ", "ণ", "ত", "থ", "দ", "ধ", "ন"];
const letter = (i: number) => LETTERS[i] ?? toBnDigits(String(i + 1));

/**
 * The letter cell of each line item. An item's own code wins over the automatic
 * ক, খ, গ …; consecutive items sharing a code are merged into one tall cell
 * (an empty string means "covered by the cell above"). When a category uses
 * letters, an item without one belongs to the letter above it, as on the
 * paper budget; when none of its items has a letter, each gets the next one.
 */
function letterCells(items: { code: string | null }[]): string[] {
  const usesCodes = items.some((item) => item.code?.trim());
  const letters: string[] = [];
  let auto = 0;
  for (const item of items) {
    const own = item.code?.trim();
    const previous = letters[letters.length - 1];
    letters.push(own || (usesCodes && previous ? previous : letter(auto++)));
  }
  return letters.map((l, i) => {
    if (usesCodes && i > 0 && letters[i - 1] === l) return "";
    let span = 1;
    while (usesCodes && letters[i + span] === l) span++;
    return `<td class="letter"${span > 1 ? ` rowspan="${span}"` : ""}>${esc(l)}</td>`;
  });
}

/** Items carrying full economic codes (e.g. ৩২৫৮১০৯.১) print them in the code column instead of a letter. */
const hasItemCodes = (items: { code: string | null }[]) => items.some((i) => (i.code ?? "").trim().length > 2);

/** A category with a single line item of the same name is printed as one row, without a letter. */
const isFlat = (category: { name: string; lineItems: { name: string }[] }) =>
  category.lineItems.length === 0 ||
  (category.lineItems.length === 1 && category.lineItems[0].name.trim() === category.name.trim());

// ---------------------------------------------------------------------------
// Headings
// ---------------------------------------------------------------------------

interface Years {
  current: string; // proposed year, e.g. ২০২৬-২০২৭
  previous: string; // approved/actual/revised year, e.g. ২০২৫-২০২৬
}

function yearsOf(financialYear: string): Years {
  const m = financialYear.match(/^(\d{4})-(\d{4})$/);
  if (!m) return { current: toBnDigits(financialYear), previous: toBnDigits(financialYear) };
  const [start, end] = [Number(m[1]), Number(m[2])];
  return { current: toBnDigits(`${start}-${end}`), previous: toBnDigits(`${start - 1}-${end - 1}`) };
}

function periodTitle(key: PeriodKey, kind: "income" | "expense", years: Years, asOf: string | null): string {
  const asOfBn = asOf ? ` (${toBnDigits(asOf.split("-").reverse().join("."))})` : "";
  switch (key) {
    case "approved":
      return `অনুমোদিত বাজেট ${years.previous}`;
    case "actual":
      return `${years.previous} অর্থ বছরের প্রকৃত ${kind === "income" ? "আয়" : "ব্যয়"}${asOfBn}`;
    case "revised":
      return `${years.previous} অর্থ বছরের সংশোধিত বাজেট`;
    case "proposed":
      return `${years.current} অর্থ বছরের প্রস্তাবিত মূল বাজেট`;
  }
}

function pageHeader(data: BudgetReportData, years: Years, sectionTitle: string): string {
  const docTitle =
    data.budget.titleBn ?? `${years.previous} অর্থ বছরের সংশোধিত বাজেট এবং ${years.current} অর্থ বছরের মূল বাজেট`;
  return `
    <div class="doc-header">
      <div class="institute">${esc(data.letterhead.instituteNameBn)}</div>
      <div class="doc-title">${esc(docTitle)}</div>
      <div class="section-title">${esc(sectionTitle)}</div>
    </div>`;
}

// ---------------------------------------------------------------------------
// Summary: expenditure (one figure per period)
// ---------------------------------------------------------------------------

function renderExpenseSummary(data: BudgetReportData, years: Years): string {
  const expenseTotal = sectionTotals(data.expense);
  const incomeTotal = addTotals(sectionTotals(data.income), data.openingBalance ?? emptyTotals());
  const surplus = emptyTotals();
  for (const k of PERIOD_KEYS) surplus[k] = incomeTotal[k] - expenseTotal[k];

  const cells = (t: PeriodTotals) => PERIOD_KEYS.map((k) => `<td class="num">${fig(t[k])}</td>`).join("");
  const rows: string[] = [];

  data.expense.forEach((group, gi) => {
    rows.push(`<tr class="group-row"><td class="code">${esc(group.code)}</td><td>${letter(gi)}) ${esc(group.name)}</td>${PERIOD_KEYS.map(() => "<td></td>").join("")}</tr>`);
    for (const category of group.categories) {
      rows.push(`<tr><td class="code">${esc(category.code)}</td><td class="indent">${esc(category.name)}</td>${cells(categoryTotals(category))}</tr>`);
    }
    rows.push(`<tr class="subtotal-row"><td></td><td>উপ-মোট (${letter(gi)})</td>${cells(groupTotals(group))}</tr>`);
  });

  // The totals continue the same lettered sequence, as on the paper summary.
  let next = data.expense.length;
  const groupLetters = data.expense.map((_, i) => letter(i)).join("+");
  rows.push(`<tr class="total-row"><td></td><td>${letter(next++)}) মোট ব্যয় ${groupLetters ? `(${groupLetters})` : ""}</td>${cells(expenseTotal)}</tr>`);
  rows.push(`<tr><td></td><td>${letter(next++)}) (-) মোট আয়</td>${cells(incomeTotal)}</tr>`);
  rows.push(`<tr><td></td><td>${letter(next++)}) (+) উদ্বৃত্ত/(-) ঘাটতি</td>${cells(surplus)}</tr>`);
  rows.push(`<tr class="grand-row"><td></td><td>সর্বমোট ব্যয় বরাদ্দ</td>${cells(addTotals({ ...expenseTotal }, surplus))}</tr>`);

  return `
    <table class="summary">
      <colgroup><col class="c-code"><col class="c-name">${PERIOD_KEYS.map(() => "<col>").join("")}</colgroup>
      <thead>
        <tr><th>অর্থনৈতিক কোড</th><th>ব্যয়ের খাত</th>${PERIOD_KEYS.map((k) => `<th>${periodTitle(k, "expense", years, data.actualAsOf)}</th>`).join("")}</tr>
      </thead>
      <tbody>${rows.join("")}</tbody>
    </table>`;
}

// ---------------------------------------------------------------------------
// Summary: income (amount + university's share per period)
// ---------------------------------------------------------------------------

function renderIncomeSummary(data: BudgetReportData, years: Years): string {
  const cells = (t: PeriodTotals, p: PeriodTotals | null) =>
    PERIOD_KEYS.map((k) => `<td class="num">${fig(t[k])}</td><td class="num">${p ? fig(p[k]) : ""}</td>`).join("");
  const rows: string[] = [];

  if (data.openingBalance) {
    rows.push(`<tr class="opening-row"><td></td><td>${esc(data.openingBalanceLabel)}</td>${cells(data.openingBalance, null)}</tr>`);
  }
  const payableTotal = emptyTotals();
  data.income.forEach((group, gi) => {
    rows.push(`<tr class="group-row"><td class="code">${esc(group.code)}</td><td>${letter(gi)}) ${esc(group.name)}</td>${PERIOD_KEYS.map(() => "<td></td><td></td>").join("")}</tr>`);
    for (const category of group.categories) {
      rows.push(`<tr><td class="code">${esc(category.code)}</td><td class="indent">${esc(category.name)}</td>${cells(categoryTotals(category), categoryPayable(category))}</tr>`);
    }
    const gp = groupPayable(group);
    addTotals(payableTotal, gp);
    rows.push(`<tr class="subtotal-row"><td></td><td>উপ-মোট (${letter(gi)})</td>${cells(groupTotals(group), gp)}</tr>`);
  });
  const grand = addTotals(sectionTotals(data.income), data.openingBalance ?? emptyTotals());
  const letters = data.income.map((_, i) => letter(i)).join("+");
  rows.push(`<tr class="grand-row"><td></td><td>সর্বমোট আয় ${letters ? `(${letters})` : ""}</td>${cells(grand, payableTotal)}</tr>`);

  return `
    <table class="summary">
      <colgroup><col class="c-code"><col class="c-name">${PERIOD_KEYS.map(() => "<col><col>").join("")}</colgroup>
      <thead>
        <tr><th rowspan="2">কোড নম্বর</th><th rowspan="2">আয়ের খাত</th>${PERIOD_KEYS.map((k) => `<th colspan="2">${periodTitle(k, "income", years, data.actualAsOf)}</th>`).join("")}</tr>
        <tr>${PERIOD_KEYS.map(() => "<th>টাকা</th><th>বিশ্ববিদ্যালয়কে পরিশোধ যোগ্য</th>").join("")}</tr>
      </thead>
      <tbody>${rows.join("")}</tbody>
    </table>`;
}

// ---------------------------------------------------------------------------
// Detailed statement: income
// Per period: ব্যাচ/কোর্স | ছাত্র-ছাত্রী সংখ্যা | ভর্তি ফি এর হার | টাকার পরিমাণ | মোট টাকা | বিশ্ববিদ্যালয়কে আয়ের ২০%
// ---------------------------------------------------------------------------

const INCOME_LABELS = { batchLabel: "ব্যাচ/কোর্স", count: "ছাত্র-ছাত্রী সংখ্যা", rate: "ভর্তি ফি এর হার", amount: "টাকার পরিমাণ" };

function incomeDetailCells(cell: IncomeCell): string {
  return `<td class="note">${text(cell.batchLabel)}</td><td class="num">${opt(cell.count)}</td><td class="num">${opt(cell.rate)}</td><td class="num">${cell.amount ? bn(cell.amount) : ""}</td>`;
}

function renderIncomeCategory(category: IncomeGroup["categories"][number]): string {
  const totals = categoryTotals(category);
  const payable = categoryPayable(category);

  if (isFlat(category)) {
    const item = category.lineItems[0];
    return `<tr class="item-row"><td class="code">${esc(category.code)}</td><td colspan="2" class="bold">${esc(category.name)}</td>${PERIOD_KEYS.map((k) => {
      const c = item ? (item.periods[k] as IncomeCell) : null;
      return `<td class="note">${text(c?.batchLabel)}</td><td class="num">${opt(c?.count ?? null)}</td><td class="num">${opt(c?.rate ?? null)}</td><td></td><td class="num total">${fig(totals[k])}</td><td class="num">${fig(payable[k])}</td>`;
    }).join("")}</tr>`;
  }

  const labels = category.detailLabels ?? null;
  const span = category.lineItems.length + 2;
  const ownCodes = hasItemCodes(category.lineItems);
  const letters = letterCells(category.lineItems);
  const header = `<tr class="category-row"><td class="code"${ownCodes ? "" : ` rowspan="${span}"`}>${esc(category.code)}</td><td colspan="2" class="bold">${esc(category.name)}</td>${PERIOD_KEYS.map(
    (k) =>
      (labels
        ? (["batchLabel", "count", "rate", "amount"] as const).map((f) => `<td class="sublabel">${esc(labels[f] ?? "")}</td>`).join("")
        : `<td colspan="4"></td>`) +
      `<td class="num total" rowspan="${span}">${fig(totals[k])}</td><td class="num" rowspan="${span}">${fig(payable[k])}</td>`,
  ).join("")}</tr>`;

  const items = category.lineItems
    .map(
      (item, i) =>
        `<tr class="item-row">${ownCodes ? `<td class="code">${esc(item.code)}</td><td></td>` : letters[i]}<td>${esc(item.name)}</td>${PERIOD_KEYS.map((k) => incomeDetailCells(item.periods[k] as IncomeCell)).join("")}</tr>`,
    )
    .join("");

  const total = `<tr class="cat-total-row">${ownCodes ? "<td></td>" : ""}<td colspan="2">মোট</td>${PERIOD_KEYS.map((k) => `<td colspan="3"></td><td class="num">${fig(totals[k])}</td>`).join("")}</tr>`;
  return header + items + total;
}

function renderIncomeDetail(data: BudgetReportData, years: Years): string {
  const rows: string[] = [];
  if (data.openingBalance) {
    rows.push(`<tr class="opening-row"><td colspan="3">${esc(data.openingBalanceLabel)}</td>${PERIOD_KEYS.map((k) => `<td colspan="4"></td><td class="num total">${fig(data.openingBalance![k])}</td><td></td>`).join("")}</tr>`);
  }
  const payableTotal = emptyTotals();
  data.income.forEach((group, gi) => {
    rows.push(`<tr class="group-row"><td class="code">${esc(group.code)}</td><td colspan="2">${letter(gi)}) ${esc(group.name)}ঃ</td><td colspan="24"></td></tr>`);
    group.categories.forEach((c) => rows.push(renderIncomeCategory(c)));
    const totals = groupTotals(group);
    const gp = groupPayable(group);
    addTotals(payableTotal, gp);
    rows.push(`<tr class="subtotal-row"><td></td><td colspan="2">উপ-মোট</td>${PERIOD_KEYS.map((k) => `<td colspan="4"></td><td class="num">${fig(totals[k])}</td><td class="num">${fig(gp[k])}</td>`).join("")}</tr>`);
  });
  const grand = addTotals(sectionTotals(data.income), data.openingBalance ?? emptyTotals());
  const letters = data.income.map((_, i) => letter(i)).join("+");
  rows.push(`<tr class="grand-row"><td colspan="3">সর্বমোট আয় ${letters ? `(${letters})` : ""}</td>${PERIOD_KEYS.map((k) => `<td colspan="4"></td><td class="num">${fig(grand[k])}</td><td class="num">${fig(payableTotal[k])}</td>`).join("")}</tr>`);

  return `
    <table class="detail income">
      <colgroup><col class="c-code"><col class="c-letter"><col class="c-name-detail">${PERIOD_KEYS.map(() => '<col class="c-note"><col class="c-small"><col class="c-small"><col class="c-amt"><col class="c-amt"><col class="c-amt">').join("")}</colgroup>
      <thead>
        <tr><th rowspan="2">কোড নম্বর</th><th rowspan="2" colspan="2">আয়ের খাত</th>${PERIOD_KEYS.map((k) => `<th colspan="6">${periodTitle(k, "income", years, data.actualAsOf)}</th>`).join("")}</tr>
        <tr>${PERIOD_KEYS.map(
          (k) =>
            `<th>${INCOME_LABELS.batchLabel}</th><th>${INCOME_LABELS.count}</th><th>${INCOME_LABELS.rate}</th><th>${INCOME_LABELS.amount}</th><th>${k === "proposed" ? "প্রস্তাবিত আয়" : "মোট টাকা"}</th><th>বিশ্ববিদ্যালয়কে আয়ের ২০%</th>`,
        ).join("")}</tr>
      </thead>
      <tbody>${rows.join("")}</tbody>
    </table>`;
}

// ---------------------------------------------------------------------------
// Detailed statement: expenditure
// Per period: two breakdown columns (labelled per category) | মোট টাকা | বরাদ্দ টাকা; then remarks.
// ---------------------------------------------------------------------------

/** The two breakdown cells: quantity × rate, or a note spanning both (e.g. "এমআইটি ৮ম ব্যাচ"). */
function expenseBreakdown(cell: ExpenseCell | null): string {
  if (!cell) return `<td colspan="2"></td>`;
  if (cell.quantity === null && cell.rate === null) return `<td colspan="2" class="note">${text(cell.batchLabel)}</td>`;
  const qty = [cell.batchLabel ? text(cell.batchLabel) : "", opt(cell.quantity), esc(cell.unitLabel)].filter(Boolean).join(" ");
  return `<td class="num">${qty}</td><td class="num">${opt(cell.rate)}</td>`;
}

const remarksOf = (category: ExpenseGroup["categories"][number]) =>
  [category.remarks, ...category.lineItems.map((i) => i.remarks)].filter(Boolean).map((r) => text(r)).join("<br>");

function renderExpenseCategory(category: ExpenseGroup["categories"][number]): string {
  const totals = categoryTotals(category);
  const remarks = remarksOf(category);

  if (isFlat(category)) {
    const item = category.lineItems[0];
    return `<tr class="item-row"><td class="code">${esc(category.code)}</td><td colspan="2" class="bold">${esc(category.name)}</td>${PERIOD_KEYS.map(
      (k) => `${expenseBreakdown(item ? (item.periods[k] as ExpenseCell) : null)}<td></td><td class="num total">${fig(totals[k])}</td>`,
    ).join("")}<td class="remarks">${remarks}</td></tr>`;
  }

  const labels = category.detailLabels ?? null;
  const span = category.lineItems.length + 2;
  const ownCodes = hasItemCodes(category.lineItems);
  const letters = letterCells(category.lineItems);
  const header = `<tr class="category-row"><td class="code"${ownCodes ? "" : ` rowspan="${span}"`}>${esc(category.code)}</td><td colspan="2" class="bold">${esc(category.name)}</td>${PERIOD_KEYS.map(
    (k) =>
      (labels
        ? `<td class="sublabel">${esc(labels.quantity ?? "")}</td><td class="sublabel">${esc(labels.rate ?? "")}</td><td class="sublabel">মোট টাকা</td>`
        : `<td colspan="3"></td>`) + `<td class="num total" rowspan="${span}">${fig(totals[k])}</td>`,
  ).join("")}<td class="remarks" rowspan="${span}">${remarks}</td></tr>`;

  const items = category.lineItems
    .map(
      (item, i) =>
        `<tr class="item-row">${ownCodes ? `<td class="code">${esc(item.code)}</td><td></td>` : letters[i]}<td>${esc(item.name)}</td>${PERIOD_KEYS.map((k) => {
          const c = item.periods[k] as ExpenseCell;
          return `${expenseBreakdown(c)}<td class="num">${c.amount ? bn(c.amount) : ""}</td>`;
        }).join("")}</tr>`,
    )
    .join("");

  const total = `<tr class="cat-total-row">${ownCodes ? "<td></td>" : ""}<td colspan="2">মোট</td>${PERIOD_KEYS.map((k) => `<td colspan="2"></td><td class="num">${fig(totals[k])}</td>`).join("")}</tr>`;
  return header + items + total;
}

function renderExpenseDetail(data: BudgetReportData, years: Years): string {
  const rows: string[] = [];
  data.expense.forEach((group, gi) => {
    rows.push(`<tr class="group-row"><td class="code">${esc(group.code)}</td><td colspan="2">${letter(gi)}) ${esc(group.name)}ঃ</td><td colspan="17"></td></tr>`);
    group.categories.forEach((c) => rows.push(renderExpenseCategory(c)));
    const totals = groupTotals(group);
    rows.push(`<tr class="subtotal-row"><td></td><td colspan="2">উপ-মোট</td>${PERIOD_KEYS.map((k) => `<td colspan="3"></td><td class="num">${fig(totals[k])}</td>`).join("")}<td></td></tr>`);
  });
  const grand = sectionTotals(data.expense);
  const letters = data.expense.map((_, i) => letter(i)).join("+");
  rows.push(`<tr class="grand-row"><td colspan="3">সর্বমোট ব্যয় ${letters ? `(${letters})` : ""}</td>${PERIOD_KEYS.map((k) => `<td colspan="3"></td><td class="num">${fig(grand[k])}</td>`).join("")}<td></td></tr>`);

  return `
    <table class="detail expense">
      <colgroup><col class="c-code-wide"><col class="c-letter"><col class="c-name-detail">${PERIOD_KEYS.map(() => '<col class="c-small"><col class="c-small"><col class="c-amt"><col class="c-amt">').join("")}<col class="c-remarks"></colgroup>
      <thead>
        <tr><th rowspan="2">অর্থনৈতিক কোড</th><th rowspan="2" colspan="2">ব্যয়ের খাত</th>${PERIOD_KEYS.map((k) => `<th colspan="4">${periodTitle(k, "expense", years, data.actualAsOf)}</th>`).join("")}<th rowspan="2">বাখ্যামূলক মন্তব্য</th></tr>
        <tr>${PERIOD_KEYS.map((k) => `<th></th><th></th><th>মোট টাকা</th><th>${k === "actual" ? "টাকা" : "বরাদ্দ টাকা"}</th>`).join("")}</tr>
      </thead>
      <tbody>${rows.join("")}</tbody>
    </table>`;
}

// ---------------------------------------------------------------------------

export function renderBudgetReportHtml(data: BudgetReportData): string {
  const years = yearsOf(data.budget.financialYear);
  const lh = data.letterhead;
  const status = BN_STATUS_LABELS[data.budget.status] ?? data.budget.status;

  return `<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="UTF-8" />
<style>
  ${getFontFaceCss()}
  @page {
    size: legal landscape;
    margin: 10mm 8mm 10mm 8mm;
    @top-right { content: "পৃষ্ঠা: " counter(page, bengali); font-family: ${fontStack()}; font-size: 8px; }
  }
  * { box-sizing: border-box; }
  body { font-family: ${fontStack()}; font-size: 8px; color: #000; margin: 0; }
  .doc-header { text-align: center; margin-bottom: 6px; }
  .doc-header .institute { font-size: 14px; font-weight: 700; }
  .doc-header .doc-title { font-size: 12px; font-weight: 700; margin-top: 2px; }
  .doc-header .section-title { font-size: 11px; margin-top: 4px; text-decoration: underline; }
  .meta { text-align: right; font-size: 7px; color: #444; margin-bottom: 4px; }
  .page-break { page-break-before: always; }

  table { width: 100%; border-collapse: collapse; table-layout: fixed; }
  thead { display: table-header-group; }
  th, td { border: 0.6px solid #333; padding: 2px 3px; vertical-align: top; word-wrap: break-word; }
  th { font-weight: 700; text-align: center; vertical-align: middle; font-size: 7.5px; line-height: 1.25; }
  td.num { text-align: right; white-space: nowrap; }
  td.code { text-align: center; white-space: nowrap; }
  td.letter { text-align: center; width: 14px; }
  td.bold, tr.group-row td, tr.subtotal-row td, tr.grand-row td, tr.total-row td { font-weight: 700; }
  td.total { vertical-align: top; }
  td.note { font-size: 7px; line-height: 1.25; }
  td.sublabel { font-size: 6.8px; text-align: center; font-weight: 700; line-height: 1.2; }
  td.remarks { font-size: 7px; line-height: 1.3; }
  td.indent { padding-left: 12px; }
  tr { page-break-inside: avoid; }
  tr.group-row td { background: #f0f0f0; }
  tr.cat-total-row td { font-weight: 700; }
  tr.subtotal-row td { border-top: 1.2px solid #000; }
  tr.grand-row td { border-top: 1.5px solid #000; border-bottom: 1.5px solid #000; background: #f0f0f0; }
  tr.opening-row td { font-weight: 700; }

  col.c-code { width: 54px; }
  col.c-code-wide { width: 52px; }
  col.c-letter { width: 14px; }
  col.c-name { width: 220px; }
  col.c-name-detail { width: 150px; }
  col.c-note { width: 46px; }
  col.c-small { width: 30px; }
  col.c-amt { width: 44px; }
  col.c-remarks { width: 70px; }
  table.summary { font-size: 9px; }
  table.summary th { font-size: 8.5px; }

  /* A one-row table: Chrome never splits a table row across pages, unlike flex boxes. */
  table.signature-block { margin-top: 18px; font-size: 9px; table-layout: fixed; }
  table.signature-block td { border: none; text-align: center; vertical-align: top; padding-top: 28px; }
  .signature-line { border-top: 0.8px solid #000; padding-top: 3px; margin: 0 12%; }
  table.signature-block td.signed { padding-top: 0; }
  .signature-img { display: block; height: 42px; max-width: 160px; margin: 0 auto 2px; object-fit: contain; }
  .approved-on { font-size: 8px; color: #333; }
</style>
</head>
<body>
  ${pageHeader(data, years, "সারাংশ — ব্যয়ের খাত")}
  <div class="meta">অবস্থা: ${esc(status)} · প্রস্তুতের তারিখ: ${toBnDate(data.budget.generatedAt)}</div>
  ${renderExpenseSummary(data, years)}

  <div class="page-break"></div>
  ${pageHeader(data, years, "সারাংশ — আয়ের খাত")}
  ${renderIncomeSummary(data, years)}

  <div class="page-break"></div>
  ${pageHeader(data, years, "বিস্তারিত বিবরণী — আয়ের খাত")}
  ${renderIncomeDetail(data, years)}

  <div class="page-break"></div>
  ${pageHeader(data, years, "বিস্তারিত বিবরণী — ব্যয়ের খাত")}
  ${renderExpenseDetail(data, years)}

  <table class="signature-block"><tr>
    ${renderPreparerSignature(data)}
    <td></td>
    ${renderApproverSignature(data)}
  </tr></table>
</body>
</html>`;
}

/**
 * The preparer's column: the budget creator's signature and name; without an
 * uploaded signature, a blank line for signing by hand with the name under it.
 */
function renderPreparerSignature(data: BudgetReportData): string {
  const lh = data.letterhead;
  const p = data.preparedBy;
  if (!p) {
    return `<td><div class="signature-line">${esc(lh.preparedByLabelBn)}</div></td>`;
  }
  if (!p.signatureDataUri) {
    // No uploaded signature: leave the space above the line to sign by hand, but still name the preparer.
    return `<td>
      <div class="signature-line">${esc(lh.preparedByLabelBn)}</div>
      <div>${esc(p.name)}</div>
      <div>${esc(toBnJobTitle(p.jobTitle))}</div>
    </td>`;
  }
  return `<td class="signed">
      <img class="signature-img" src="${p.signatureDataUri}" alt="">
      <div class="signature-line">${esc(lh.preparedByLabelBn)}</div>
      <div>${esc(p.name)}</div>
      <div>${esc(toBnJobTitle(p.jobTitle))}</div>
    </td>`;
}

/**
 * The approver's column: their signature, name and approval date once the
 * budget is approved; a blank line for signing by hand before that.
 */
function renderApproverSignature(data: BudgetReportData): string {
  const lh = data.letterhead;
  const a = data.approval;
  if (!a) {
    return `<td>
      <div class="signature-line">${esc(lh.directorNameEn)}</div>
      <div>${esc(lh.directorTitleBn)}</div>
      <div>${esc(lh.instituteNameBn)}</div>
      <div>${esc(lh.universityNameBn)}</div>
    </td>`;
  }
  const title = a.role === "director" ? lh.directorTitleBn : a.jobTitle;
  return `<td class="signed">
      ${a.signatureDataUri ? `<img class="signature-img" src="${a.signatureDataUri}" alt="">` : '<div style="height:44px"></div>'}
      <div class="signature-line">${esc(a.name)}</div>
      <div>${esc(toBnJobTitle(title))}</div>
      <div>${esc(lh.instituteNameBn)}</div>
      <div>${esc(lh.universityNameBn)}</div>
      <div class="approved-on">অনুমোদনের তারিখ: ${toBnDate(a.approvedAt)}</div>
    </td>`;
}

// Re-exported for callers that only need the cell math.
export { payableOf };
