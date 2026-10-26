const bnNumberFormatter = new Intl.NumberFormat("bn-BD", {
  maximumFractionDigits: 2,
});

const bnIntegerFormatter = new Intl.NumberFormat("bn-BD", {
  maximumFractionDigits: 0,
});

/** Formats a number using Bengali digits + Bangladeshi lakh/crore grouping, e.g. 9275000 -> "৯২,৭৫,০০০". */
export function toBnNumber(value: number): string {
  if (value === 0) return "০";
  return bnNumberFormatter.format(value);
}

/** Same as toBnNumber but always drops the decimal portion (for whole-taka display). */
export function toBnInteger(value: number): string {
  return bnIntegerFormatter.format(Math.round(value));
}

const WESTERN_TO_BENGALI_DIGITS: Record<string, string> = {
  "0": "০",
  "1": "১",
  "2": "২",
  "3": "৩",
  "4": "৪",
  "5": "৫",
  "6": "৬",
  "7": "৭",
  "8": "৮",
  "9": "৯",
};

/** Converts any western-digit string (e.g. a formatted date "2026-09-14") to Bengali digits. */
export function toBnDigits(input: string): string {
  return input.replace(/[0-9]/g, (d) => WESTERN_TO_BENGALI_DIGITS[d] ?? d);
}

const BN_MONTHS = [
  "জানুয়ারি",
  "ফেব্রুয়ারি",
  "মার্চ",
  "এপ্রিল",
  "মে",
  "জুন",
  "জুলাই",
  "আগস্ট",
  "সেপ্টেম্বর",
  "অক্টোবর",
  "নভেম্বর",
  "ডিসেম্বর",
];

/** Formats an ISO date (YYYY-MM-DD) or Date as "১৪ সেপ্টেম্বর ২০২৬". */
export function toBnDate(input: string | Date): string {
  const date = typeof input === "string" ? new Date(input) : input;
  const day = toBnDigits(String(date.getUTCDate()));
  const month = BN_MONTHS[date.getUTCMonth()];
  const year = toBnDigits(String(date.getUTCFullYear()));
  return `${day} ${month} ${year}`;
}

export const BN_PERIOD_LABELS: Record<string, string> = {
  approved: "অনুমোদিত বাজেট",
  actual: "প্রকৃত ব্যয়/আয়",
  revised: "সংশোধিত বাজেট",
  proposed: "প্রস্তাবিত বাজেট",
};

export const BN_STATUS_LABELS: Record<string, string> = {
  DRAFT: "খসড়া",
  SUBMITTED: "দাখিলকৃত",
  APPROVED: "অনুমোদিত",
  REJECTED: "প্রত্যাখ্যাত",
  ARCHIVED: "সংরক্ষণাগারভুক্ত",
};
