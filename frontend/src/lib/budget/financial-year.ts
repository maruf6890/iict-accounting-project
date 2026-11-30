// ---------------------------------------------------------------------------
// Bangladesh-style fiscal year (July–June). "Current FY" is whichever FY
// contains today's date — used to decide whether a selected year should be
// suggested as a "Revised Budget" (the year currently in progress) or a
// "Proposed Original Budget" (next year, not yet approved), matching the
// convention used in the source ledger itself.
// ---------------------------------------------------------------------------

export interface FinancialYearOption {
  label: string;
  value: string;
}

export function getCurrentFinancialYearStart(today: Date = new Date()): number {
  const month = today.getMonth() + 1; // 1-12
  return month >= 7 ? today.getFullYear() : today.getFullYear() - 1;
}

function formatYear(startYear: number): string {
  return `${startYear}-${startYear + 1}`;
}

const BENGALI_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

/** Converts Latin digits (0-9) in a string to Bengali numerals (০-৯). */
export function toBengaliDigits(value: string): string {
  return value.replace(/[0-9]/g, (d) => BENGALI_DIGITS[Number(d)]);
}


export function getFinancialYearOptions(
  yearsBack = 2,
  yearsForward = 1,
  today: Date = new Date()
): FinancialYearOption[] {
  const currentStart = getCurrentFinancialYearStart(today);
  const options: FinancialYearOption[] = [];
  for (let start = currentStart - yearsBack; start <= currentStart + yearsForward; start++) {
    const label = formatYear(start);
    options.push({ label, value: label });
  }
  return options.reverse();
}

export interface TitleSuggestion {
  en: string;
  bn: string;
}


/**
 * Title for a budget whose proposed year is `financialYear` (an accounting
 * period name such as "2026-2027"); the revised year is the one before it.
 */
export function suggestBudgetTitles(financialYear: string): TitleSuggestion {
  const match = financialYear.match(/\d{4}/);
  if (!match) return { en: "", bn: "" };
  const proposedStart = Number(match[0]);

  const revisedYear = formatYear(proposedStart - 1);
  const proposedYear = formatYear(proposedStart);

  return {
    en: `${revisedYear} Revised Budget and ${proposedYear} Proposed Original Budget`,
    bn: `${toBengaliDigits(revisedYear)} অর্থ বছরের সংশোধিত বাজেট এবং ${toBengaliDigits(
      proposedYear
    )} অর্থ বছরের প্রস্তাবিত মূল বাজেট`,
  };
}