// ---------------------------------------------------------------------------
// IICT budget: 2025-2026 revised budget and 2026-2027 original budget,
// transcribed from the photographed paper budget (detailed pages).
//
// Income reconciles exactly with the paper's printed totals (e.g. approved
// সর্বমোট আয় ১৫,১১০,৯৯৮ and proposed ১৩,৪৭৪,৩০০ including the brought-forward
// surplus). A few expenditure figures were hard to read in the photos; those
// are marked VERIFY below — check them against the original.
// ---------------------------------------------------------------------------

import type { ExpenseSectionBody, IncomeSectionBody } from "@/modules/budgets/budget-structure.schema";

type IncomeCell = IncomeSectionBody["groups"][number]["categories"][number]["lineItems"][number]["periods"]["approved"];
type ExpenseCell = ExpenseSectionBody["groups"][number]["categories"][number]["lineItems"][number]["periods"]["approved"];

/** One income cell. University share defaults to 20% on cells that hold figures. */
const i = (batchLabel: string | null, count: number | null, rate: number | null, amount = 0, pct: number | null = 20): IncomeCell => ({
  batchLabel,
  count,
  rate,
  amount,
  allocatedAmount: null,
  universityPayablePercent: amount ? pct : null,
});
/** An income cell with no university share. */
const iNo = (batchLabel: string | null, count: number | null, rate: number | null, amount = 0) => i(batchLabel, count, rate, amount, null);
const iEmpty = (): IncomeCell => i(null, null, null);

/** One expense cell: a note (batch / description), quantity × rate, and the amount. */
const e = (batchLabel: string | null, quantity: number | null, rate: number | null, amount = 0, unitLabel: string | null = null): ExpenseCell => ({
  batchLabel,
  quantity,
  unitLabel,
  rate,
  amount,
  allocatedAmount: null,
});
const amt = (amount: number, note: string | null = null) => e(note, null, null, amount);
const eEmpty = (): ExpenseCell => e(null, null, null);

const periods = <T>(approved: T, actual: T, revised: T, proposed: T) => ({ approved, actual, revised, proposed });
/** Same cell for actual and revised, which match on most rows of the paper budget. */
const p3 = <T>(approved: T, actualAndRevised: T, proposed: T) => periods(approved, actualAndRevised, actualAndRevised, proposed);

const MIT_CONTINUING =
  "২০২৩-২০২৪ এম-৩ পুরাতন (৩০*১)+ পুনঃ ভর্তি(৪) ২০২৩-২০২৪ (নতুন) এম-২ ও এম-৩ (৩৫*২)";

export const budgetMeta = {
  title: "2025-2026 Revised Budget and 2026-2027 Original Budget",
  titleBn: "২০২৫-২০২৬ অর্থ বছরের সংশোধিত বাজেট এবং ২০২৬-২০২৭ অর্থ বছরের মূল বাজেট",
  financialYear: "2026-2027",
  details: {
    openingBalance: { approved: 1299998, actual: 1299998, revised: 1299998, proposed: 1051300 },
    openingBalanceLabel: "অর্থ বছর ২০২৪-২৫ ও ২০২৫-২৬ এর উদ্বৃত্ত",
    actualAsOf: "2026-06-29",
  },
};

// ---------------------------------------------------------------------------
// Income
// ---------------------------------------------------------------------------

export const income: IncomeSectionBody = {
  groups: [
    {
      code: "১০১-২০০",
      name: "ছাত্র-ছাত্রীদের নিকট থেকে ফিস",
      categories: [
        {
          code: "১০১",
          name: "ভর্তি আবেদন ফি",
          showUniversityPayable: true,
          lineItems: [
            { name: "পিজিডি ইন আইটি (সংখ্যা-১টি)", periods: p3(i("৯ম", 50, 500, 25000), i("৯ম", 30, 500, 15000), i("৯ম", 30, 500, 15000)) },
            { name: "ওয়েব ডেভেলপমেন্ট ব্যাচ (সংখ্যা-২টি)", periods: p3(i("৬ষ্ঠ ও ৭ম", null, 300), i("৬ষ্ঠ ও ৭ম", null, null), i("৬ষ্ঠ ও ৭ম", null, null)) },
            { name: "মাস্টার্স ইন আইটি", periods: p3(i("৮ম", 130, 500, 65000), i("৮ম", 78, 500, 39000), i("৯ম", 120, 500, 60000)) },
            { name: "ডিসিএ (সংখ্যা ২টি)", periods: p3(i("ডিসিএ-৩য় ব্যাচ", null, 500), i("ডিসিএ-৩য় ব্যাচ", null, null), i("ডিসিএ-৩য় ব্যাচ", null, null)) },
          ],
        },
        {
          code: "১০২",
          name: "ভর্তি/পুনঃ ভর্তি ফি/কোর্স ফি",
          showUniversityPayable: true,
          lineItems: [
            { name: "পিজিডি ইন আইটি (সংখ্যা-১টি)", periods: p3(i("৯ম", 40, 18000, 720000), i("৯ম", null, null), i("৯ম", 40, 18000, 720000)) },
            { name: "ওয়েব ডেভেলপমেন্ট ব্যাচ (সংখ্যা-২টি)", periods: p3(i("৬ষ্ঠ ও ৭ম", null, 8000), i("৬ষ্ঠ ও ৭ম", null, null), i("৬ষ্ঠ ও ৭ম", null, null)) },
            {
              name: "মাস্টার্স ইন আইটি",
              periods: p3(i("৮ম ব্যাচ", 40, 20000, 800000), i("৮ম ব্যাচ", 48, 20000, 960000), i("২০২৫-২০২৬ ৯ম ব্যাচ (এম-১ ও এম-২)", 80, 20000, 1600000)),
            },
            {
              name: "মাস্টার্স ইন আইটি",
              periods: p3(
                i(MIT_CONTINUING, 105, 20000, 2100000),
                i(MIT_CONTINUING, 81, null, 1620000),
                i("২০২৪-২০২৫ এম-২ ও এম-৩ (৪০+৪০) এবং ২০২২-২৩ ও ২০২৩-২৪ এর পুনঃ ভর্তি(৬)", 86, 20000, 1720000),
              ),
            },
            {
              name: "ডিসিএ ১ম (সংখ্যা ১টি)",
              periods: p3(iEmpty(), i("৩য় ব্যাচ(৩০) (আভ্যন্তরীন-৭০০০ ও অন্যান্য-১০০০০/-)", null, null), iEmpty()),
            },
          ],
        },
        {
          code: "১০৩",
          name: "স্নাতক (অনার্স) এর বিভাগীয় ভর্তি ফি",
          showUniversityPayable: false,
          lineItems: [
            {
              name: "সফটওয়্যার ইঞ্জিনিয়ারিং বিভাগ",
              periods: periods(iNo("২০২৪-২৫", 50, 6000, 300000), iNo("২০২৩-২৪", 51, 3300, 168300), iNo("২০২৫-২৬", 51, 3300, 168300), iNo("২০২৬-২৭", 50, 3300, 165000)),
            },
          ],
        },
        {
          code: "১০৪",
          name: "স্নাতক (অনার্স) এর রিসোর্স ফি",
          showUniversityPayable: true,
          lineItems: [
            {
              name: "২০২০-২০২১",
              periods: periods(i("২০২০-২০২১ ব্যাচ-৩/২, ৪/১", 106, 2000, 212000), i("২০২০-২০২১ ব্যাচ-৩/২, ৪/১", 8, null, 16000), i("২০২০-২০২১ ব্যাচ-৩/২, ৪/১", 8, null, 16000), i("২০২১-২০২২ ব্যাচ- ৪/১", 50, 2000, 100000)),
            },
            {
              name: "২০২১-২০২২",
              periods: periods(i("২০২১-২০২২ ব্যাচ-২/২, ৩/১", 106, 2000, 212000), i("২০২১-২০২২ ব্যাচ-২/২, ৩/১", 18, 2000, 36000), i("২০২১-২০২২ ব্যাচ-২/২, ৩/১", 50, 2000, 100000), i("২০২২-২০২৩ ব্যাচ-৩/২, ৪/১", 102, 2000, 204000)),
            },
            {
              name: "২০২২-২০২৩",
              periods: periods(i("২০২২-২০২৩ ব্যাচ-২/১, ২/২", 102, 2000, 204000), i("২০২২-২০২৩ ব্যাচ-২/১, ২/২", 56, 2000, 112000), i("২০২২-২০২৩ ব্যাচ-২/১, ২/২", 56, 2000, 112000), i("২০২৩-২০২৪ ব্যাচ-৩/১, ৩/২", 100, 2000, 200000)),
            },
            {
              name: "২০২৩-২০২৪",
              periods: periods(i("২০২৩-২০২৪ ব্যাচ-১/১, ১/২", 100, 2000, 200000), i("২০২৩-২০২৪ ব্যাচ-১/১, ১/২", 78, 2000, 156000), i("২০২৩-২০২৪ ব্যাচ-১/১, ১/২", 98, 2000, 196000), i("২০২৪-২০২৫ ব্যাচ-২/১, ২/২", 100, 2000, 200000)),
            },
            {
              name: "২০২৪-২০২৫",
              periods: periods(iEmpty(), i("২০২৪-২০২৫ ব্যাচ-১/১, ১/২", 84, 2000, 168000), i("২০২৪-২০২৫ ব্যাচ-১/১, ১/২", 114, 2000, 228000), i("২০২৫-২০২৬ ব্যাচ-১/১, ১/২", 102, 2000, 204000)),
            },
            {
              name: "২০১৬-২০১৭, ২০১৭-২০১৮, ২০১৮-২০১৯, ২০১৯-২০২০",
              periods: periods(i("অন্যান্য সেশনের আদায়", 30, 5000, 150000), i("অন্যান্য সেশনের আদায়", 41, null, 960000), i("অন্যান্য সেশনের আদায়", 41, null, 960000), i("অন্যান্য সেশনের বকেয়া আদায়", 50, 5000, 250000)),
            },
          ],
        },
        {
          code: "১০৫",
          name: "রেজিস্ট্রেশন ফি",
          showUniversityPayable: true,
          lineItems: [
            {
              name: "পিজিডি ইন আইটি (জন প্রতি ২০০০/- প্রতি টার্ম, টার্ম সংখ্যা -৩টি)",
              periods: p3(i("৯ম ব্যাচে ৩টি টার্ম (২২ জন)", 66, 2000, 132000), i("৮ম ব্যাচ", 31, 2000, 62000), i("৯ম ব্যাচে- ২টি টার্ম (৪০ জন করে)", 80, 2000, 160000)),
            },
            { name: "ডিসিএ (জন প্রতি ১০০০/- প্রতি টার্ম, টার্ম সংখ্যা -২টি)", periods: p3(i(null, null, 1000), iEmpty(), iEmpty()) },
          ],
        },
        {
          code: "১০৬",
          name: "জরিমানা ও দণ্ড",
          showUniversityPayable: true,
          lineItems: [{ name: "জরিমানা ও দণ্ড", periods: p3(i(null, null, null, 10000), i("এমআইটি, সফটওয়্যার", null, null, 9500), i(null, null, null, 10000)) }],
        },
        {
          code: "১০৭",
          name: "অন্যান্য ফিস",
          showUniversityPayable: true,
          lineItems: [{ name: "অন্যান্য ফিস", periods: p3(i(null, null, null, 5000), i("গ্যালারী-১", null, null, 2500), i(null, null, null, 5000)) }],
        },
      ],
    },
    {
      code: "২০১-৩০০",
      name: "মূলধনী আয়",
      categories: [
        {
          code: "২০১",
          name: "ভাড়া আদায়",
          showUniversityPayable: true,
          detailLabels: { batchLabel: "", count: "মাস", rate: "মাসিক ভাড়ার পরিমাণ", amount: "টাকার পরিমাণ" },
          lineItems: [
            { name: "রেন্ট কার", periods: p3(i(null, null, 1800), iEmpty(), iEmpty()) },
            // The paper shows a 15% university share for rent, except in the actual column (20%).
            {
              name: "ক্যাফেটেরিয়া",
              periods: periods(i(null, 12, 8000, 96000, 15), i("ক্যাফেটেরিয়া", null, null, 24000, 20), i("ক্যাফেটেরিয়া", null, null, 24000, 15), i("ক্যাফেটেরিয়া", 12, 5000, 60000, 15)),
            },
          ],
        },
        {
          code: "২০২",
          name: "আইআইসিটি-এর কোয়ার্টার ভাড়া আয়",
          showUniversityPayable: false,
          lineItems: [
            {
              name: "আইআইসিটি-এর কোয়ার্টার ভাড়া আয়",
              periods: p3(iNo("৪টি কোয়ার্টার*৭০০০০/-", null, null, 280000), iNo(null, null, null, 414670), iNo("৪টি কোয়ার্টার*৬০০০০/-", null, null, 240000)),
            },
          ],
        },
        {
          code: "২০৫",
          name: "ব্যাংক সুদ",
          showUniversityPayable: false,
          lineItems: [{ name: "ব্যাংক সুদ", periods: p3(iNo(null, null, null, 60000), iNo(null, null, null, 24854), iNo(null, null, null, 50000)) }],
        },
      ],
    },
    {
      code: "৩০১-৪০০",
      name: "অন্যান্য আয়",
      categories: [
        {
          code: "৩০১",
          name: "সার্টিফিকেট/মার্কশীট/প্রত্যয়ন পত্র প্রদান ফি",
          showUniversityPayable: true,
          lineItems: [{ name: "সার্টিফিকেট/মার্কশীট/প্রত্যয়ন পত্র প্রদান ফি", periods: p3(i(null, null, null, 30000, null), i(null, null, null, 13750), i(null, null, null, 20000)) }],
        },
        {
          code: "৩০২",
          name: "অন্যান্য আয়",
          showUniversityPayable: true,
          // VERIFY: the proposed column's subtotal (৪০,০০০ / ৮,০০০) implies 20,000 here.
          lineItems: [{ name: "অন্যান্য আয়", periods: p3(i(null, null, null, 60000, null), i(null, null, null, 500), i(null, null, null, 20000)) }],
        },
      ],
    },
    {
      code: "৪০১-৫০০",
      name: "বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল/অনুদান",
      categories: [
        {
          code: "৪০১",
          name: "বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল থেকে প্রাপ্ত অর্থ",
          showUniversityPayable: false,
          lineItems: [{ name: "বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল থেকে প্রাপ্ত অর্থ", periods: p3(iNo(null, null, null, 8000000), iNo(null, null, null, 1500000), iNo(null, null, null, 6000000)) }],
        },
        {
          code: "৪০২",
          name: "বিশ্ববিদ্যালয় হতে অনুদান প্রাপ্তি (ফিল্ডওয়ার্ক ও শিক্ষা সফর)",
          showUniversityPayable: false,
          lineItems: [{ name: "বিশ্ববিদ্যালয় হতে অনুদান প্রাপ্তি (ফিল্ডওয়ার্ক ও শিক্ষা সফর)", periods: p3(iNo(null, null, null, 125000), iNo(null, null, null, 125000), iNo(null, null, null, 125000)) }],
        },
        {
          code: "৪০৩",
          name: "বিশ্ববিদ্যালয় হতে খেলাধুলা সামগ্রী ক্রয় বাবদ রাজস্ব তহবিল থেকে প্রাপ্ত অর্থ",
          showUniversityPayable: false,
          lineItems: [{ name: "বিশ্ববিদ্যালয় হতে খেলাধুলা সামগ্রী ক্রয় বাবদ রাজস্ব তহবিল থেকে প্রাপ্ত অর্থ", periods: p3(iNo(null, null, null, 25000), iNo(null, null, null, 25000), iNo(null, null, null, 25000)) }],
        },
        {
          code: "৪০৪",
          name: "বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল সফটওয়্যার ছাত্রদের ইন্টারশীপ",
          showUniversityPayable: false,
          lineItems: [{ name: "বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল সফটওয়্যার ছাত্রদের ইন্টারশীপ", periods: p3(iEmpty(), iEmpty(), iNo("সফটওয়্যার ছাত্রদের ইন্টারশীপ", null, null, 250000)) }],
        },
      ],
    },
    {
      code: "৫০১-৬০০",
      name: "বিবিধ প্রাপ্তি",
      categories: [
        {
          code: "৫০১",
          name: "অব্যবহৃত দ্রব্যাদি বিক্রয় আয়",
          showUniversityPayable: false,
          lineItems: [{ name: "অব্যবহৃত দ্রব্যাদি বিক্রয় আয়", periods: p3(iEmpty(), iEmpty(), iNo(null, null, null, 20000)) }],
        },
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// Expenditure
// ---------------------------------------------------------------------------

const EXAM_DUTIES = "(প্রশ্নপত্র প্রণয়ন, পরীক্ষণ, পরিদর্শন, সহায়ক কর্মচারীর পারিতোষিক এবং অন্যান্য)";
const flat = (code: string, name: string, cells: ReturnType<typeof periods<ExpenseCell>>, remarks: string | null = null) => ({
  code,
  name,
  remarks,
  lineItems: [{ name, fundingSource: "Own Fund" as const, periods: cells }],
});

export const expense: ExpenseSectionBody = {
  groups: [
    {
      code: null,
      name: "একাডেমিক ও রাজস্ব ব্যয়",
      categories: [
        {
          code: "৩২১১১০১",
          name: "ভর্তি পরীক্ষা ব্যয়",
          lineItems: [
            { name: `পিজিডি ${EXAM_DUTIES}`, fundingSource: "Own Fund", periods: periods(amt(17500, "৯ম"), eEmpty(), e("৮ম ব্যাচ", null, null), amt(10500, "৯ম")) },
            { name: `ওয়েব ডেভেলপমেন্ট ${EXAM_DUTIES}`, fundingSource: "Own Fund", periods: periods(eEmpty(), eEmpty(), eEmpty(), eEmpty()) },
            { name: `মাস্টার্স ইন আইটি (MIT) ${EXAM_DUTIES}`, fundingSource: "Own Fund", periods: periods(amt(45500, "এমআইটি ৮ম ব্যাচ"), amt(26950), amt(26950, "এমআইটি ৮ম ব্যাচ"), amt(42000, "এমআইটি ৯ম ব্যাচ")) },
            { name: `ডিসিএ ${EXAM_DUTIES}`, fundingSource: "Own Fund", periods: periods(e("ডিসিএ ৩য় ব্যাচ", null, null), eEmpty(), e("ডিসিএ ১ম ব্যাচ ও ২য়", null, null), e("ডিসিএ ৩য় ব্যাচ", null, null)) },
          ],
        },
        {
          code: "৩২৫৭১০২",
          name: "শিক্ষকগণের পারিতোষিক (পরীক্ষক, প্রশিক্ষক ও শিক্ষক)",
          detailLabels: {
            quantity: "ক্রেডিট/ক্লাস সংখ্যা/প্রতি সেমিস্টার/প্রতি মাস",
            rate: "ক্রেডিট/ক্লাস প্রতি/ প্রতি মাস টাকা/প্রতি সেমিস্টার",
          },
          lineItems: [
            { code: "ক", name: "পরীক্ষক ও প্রশিক্ষক (পিজিডি) পারিতোষিক", fundingSource: "Own Fund", periods: p3(e(null, 36, 10000, 360000), e(null, 3, null, 360000), e(null, 36, 10000, 360000)) },
            { code: "ক", name: "পরীক্ষক ও প্রশিক্ষক (MIT) পারিতোষিক", fundingSource: "Own Fund", periods: p3(e(null, 3, 300000, 900000), e(null, 4, null, 1306000), e(null, 3, 300000, 900000)) },
            { code: "ক", name: "পরীক্ষক ও প্রশিক্ষক (DCA) পারিতোষিক", fundingSource: "Own Fund", periods: p3(e(null, 0, 7000, 0), eEmpty(), e(null, 0, null, 0)) },
            { code: "খ", name: "কো-অর্ডিনেটর পারিতোষিক (MIT)", fundingSource: "Own Fund", periods: p3(e(null, 12, 15000, 180000), e(null, 12, 15000, 180000), e(null, 12, 15000, 180000)) },
            { code: "খ", name: "পরীক্ষক ও প্রশিক্ষক (ওয়েব ডেভেলপমেন্ট) সম্মানী", fundingSource: "Own Fund", periods: p3(e(null, 0, 0, 0), eEmpty(), e(null, 0, 0, 0)) },
            { code: "গ", name: "ইনভিজিলেশন-১১টি, কো-অর্ডিনেশন-১জন ও টেবুলেটর-১জন (পিজিডি)পারিতোষিক", fundingSource: "Own Fund", periods: p3(e("ব্যাচ-১", null, 0, 25000), amt(25000), e("ব্যাচ-১", null, 0, 25000)) },
            { code: "ঘ", name: "কো-অর্ডিনেশন-১জন (ডিসিএ)", fundingSource: "Own Fund", periods: p3(e(null, 0, null, 0), eEmpty(), e(null, 0, null, 0)) },
          ],
        },
        {
          code: "৩২১১১০৩",
          name: "কর্মকর্তা/কর্মচারীদের পারিতোষিক/পারিশ্রমিক",
          detailLabels: { quantity: "প্রতি সেমিস্টার/ প্রতি মাস", rate: "প্রতি সেমিস্টার/ প্রতি মাস টাকা/" },
          lineItems: [
            { name: "ল্যাবসহকারী (পিজিডি) পারিতোষিক", fundingSource: "Own Fund", periods: p3(e(null, 3, 23040, 69120), e(null, 3, 0, 48000), e(null, 3, 23040, 69120)) },
            { name: "ল্যাবসহকারী (MIT) পারিতোষিক (৩জন)", fundingSource: "Own Fund", periods: p3(e(null, 3, 34560, 103680), e(null, 3, null, 96000), e(null, 3, 34560, 103680)) },
            { name: "ল্যাবসহকারী (ডিসিএ) পারিতোষিক", fundingSource: "Own Fund", periods: p3(e(null, 0, 19280, 0), e(null, null, null, 0), e(null, 0, 19280, 0)) },
          ],
        },
        {
          // VERIFY: the economic code is cut off at the edge of the photo.
          code: null,
          name: "নৈমিত্তিক ভাতা",
          detailLabels: { quantity: "প্রতি মাস", rate: "প্রতি মাস (টাকা)" },
          lineItems: [{ name: "কর্মকর্তা/কর্মচারী (৫জন)", fundingSource: "Own Fund", periods: p3(e(null, 12, 14000, 168000), e(null, 12, null, 127000), e(null, 12, 14000, 168000)) }],
        },
        {
          code: "৩২৪৪১০৫",
          name: "ভ্রমণ ও ভ্রমণ ভাতা খরচ",
          lineItems: [
            { name: "বহিঃ পরীক্ষক", fundingSource: "Own Fund", periods: p3(amt(30000), amt(16112), amt(30000)) },
            { name: "অন্যান্য", fundingSource: "Own Fund", periods: p3(amt(20000), amt(0), amt(30000)) },
          ],
        },
        flat("৩২২১১০৬", "বিজ্ঞাপন ও প্রচার-প্রসার", p3(amt(100000, "এমআইটি ৮ম ব্যাচ ও পিজিডি-৯ম ব্যাচ ফেসবুক বুষ্ট পো: সহ"), amt(220808, "এমআইটি ৭ম ব্যাচ, পিজিডি ৮ম ব্যাচ , IICT publicity"), amt(100000, "এমআইটি ৯ম ব্যাচ ফেসবুক বুষ্ট পো: সহ"))),
        flat("৩২৫৫১০৭", "স্টেশনারী সামগ্রী", p3(amt(50000), amt(47236), amt(50000))),
        flat("৩২৫৫১০৮", "মুদ্রণ ও বাঁধাই", p3(amt(30000), amt(47457, "এমআইটি ৭ম ব্যাচ, পিজিডি ৮ম ব্যাচ আইডি কার্ড"), amt(30000))),
        {
          code: "৩২৫৮১০৯",
          name: "মেরামত ও রক্ষণাবেক্ষণ",
          remarks: "এসি ও ফটোকপিয়ার মেইনটেনেন্স ব্যয় ধরা হয়েছে",
          lineItems: [
            { code: "৩২৫৮১০৯.১", name: "কম্পিউটার ও নেটওয়ার্কিং ইকুইপমেন্টস", fundingSource: "Own Fund", periods: p3(amt(100000), amt(30500, "পাওয়ার সাপলাই"), amt(150000)) },
            // Printed actual total ৬৯২,৪৫৯ implies ৪৯৪,০৯২ here (the photo reads like ৪৯৪,৪৯২).
            { code: "৩২৫৮১০৯.২", name: "ইলেকট্রিক ও ইলেকট্রনিক্স ইকুইপমেন্টস", fundingSource: "Own Fund", periods: p3(amt(100000), amt(494092, "এসি রিপিয়ারিং"), amt(80000)) },
            { code: "৩২৫৮১০৯.৩", name: "অফিস ইকুইপমেন্টস", fundingSource: "Own Fund", periods: p3(amt(50000), amt(61910, "ফটোকপিয়ার,কালার প্রিন্টার"), amt(70000)) },
            { code: "৩২৫৮১০৯.৪", name: "অন্যান্য (সিসি টিভি, সেনেটারি, লাইব্রেরীর গ্লাস পুটিং ইত্যাদি )", fundingSource: "Own Fund", periods: p3(amt(75000), amt(105957, "ক্যাফেটেরিয়ার চুলা রিপিয়ার"), amt(100000)) },
          ],
        },
        flat("৩২৫৮১১০", "ক্রয় ও রক্ষণাবেক্ষণ (কেন্দ্রীয় রাজস্ব তহবিল)", p3(eEmpty(), amt(0), eEmpty())),
        {
          code: "৪১১৩১১১",
          name: "ওয়েব এন্ড সফটওয়্যার ডেভেলপমেন্ট/ সার্ভিস সাবস্ক্রিপশন ব্যয়",
          lineItems: [
            { name: "হিসাবরক্ষণ ও স্টোর সফটওয়্যার", fundingSource: "Own Fund", periods: p3(amt(800000, "IICT Automation"), amt(0), amt(800000, "IICT Automation")) },
            { name: "Learning Management System(LMS)", fundingSource: "Own Fund", periods: p3(eEmpty(), amt(0), eEmpty()) },
          ],
        },
        flat(
          "৩২১১১১২",
          "আপ্যায়ন (বোর্ড সভা ৪*৬০০০/-, এফসি সভা ৪*৩০০০/-, এসি সভা ৪*৫০০০ এবং অন্যান্য সভা-১৪০০০/- (বিজি, এফসি, এসি টেক এবং অফিস ইত্যাদি সভার জন্য))",
          p3(amt(50000), amt(50390, "(বোর্ড সভা ১, এফসি সভা ১, এসি সভা ২ এবং অন্যান্য সভা-১)"), amt(70000)),
        ),
        flat(
          "৩২৫৭১১৩",
          "সিটিং ভাতা/সম্মানী (বোর্ড সভা ৪*২৮০০০/-, এফসি সভা ৪*১০৫০০, দরপত্র মূল্যায়ন সভা-৪*২৮০০)",
          p3(
            amt(219600, "সিটিং ভাতা/সম্মানী (বোর্ড সভা ৪*৩৭০০০/-, এফসি সভা ৪*১৫৫০০, দরপত্র মূল্যায়ন সভা-৪*২৮০০)"),
            amt(119600, "বোর্ড সভা ২ , এফসি সভা ৩, টেক-২"),
            amt(226000, "সিটিং ভাতা/সম্মানী (বোর্ড সভা ৪*৩৭০০০/-, এফসি সভা ৪*১৫৫০০, দরপত্র মূল্যায়ন সভা-৪*৪০০০)"),
          ),
        ),
        // VERIFY: code prefix and the actual/revised figures of the next two rows (photo is faint).
        flat("৩২১১১১৪", "অনুদান ব্যয় (Co-curriculum and Extra curriculum)", p3(amt(100000), amt(40330), amt(150000))),
        flat("৩২১১১১৫", "অন্যান্য ব্যয় (সীল, সার্টিফিকেট লিখা ইত্যাদি)", p3(amt(50000), amt(40060), amt(100000))),
        flat(
          "৩২১১১১৬",
          "পরীক্ষা ব্যয় (মডারেশন ও পরীক্ষা গ্রহণ-পিজিডি, এমআইটি, সফটওয়্যার ইঞ্জিঃ এবং ওয়েব ডেভেলপমেন্ট)",
          p3(amt(45000), amt(82381, "এমআইটি ও সফটওয়্যার এর সেমিস্টার ফাইনাল পরীক্ষা ও মডারেশন"), amt(156000, "প্রতি পরীক্ষা কমিটি ১২০০০/=*১৩টি কমিটি")),
        ),
        flat("৩২১১১১৭", "টেলিফোন/ফ্যাক্স/ ইন্টারনেট ব্যয়", p3(eEmpty(), eEmpty(), eEmpty())),
        flat("৩২১১১১৮", "সেমিনার ও কনফারেন্স ব্যয়", p3(amt(50000), eEmpty(), amt(150000))),
        flat("৩৮২১১১৯", "বৃত্তি ব্যয়", p3(eEmpty(), eEmpty(), eEmpty())),
        flat("৩৬৩১১২০", "গবেষণা ব্যয় ও অ্যাওয়ার্ড অনুদান", p3(amt(25000), eEmpty(), amt(25000))),
        flat("৩২৫৭১২১", "অনুষ্ঠান/উৎসবাদি ব্যয় (এমআইটি, সফটওয়্যার, পিজিডি এবং অন্যান্য)", p3(amt(70000), amt(82217), amt(90000))),
        flat("৩২২১১২২", "ফিল্ডওয়ার্ক ও শিক্ষা সফর (কেন্দ্রীয় রাজস্ব তহবিল)", p3(amt(125000), amt(150000), amt(125000))),
        flat("৩২২১১২৩", "খেলাধুলা সামগ্রী ক্রয় (কেন্দ্রীয় রাজস্ব তহবিল)", p3(amt(25000), amt(25000), amt(25000))),
        flat("৩২২১১২৪", "বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল সফটওয়্যার ছাত্রদের ইন্টারশীপ", p3(eEmpty(), eEmpty(), amt(250000, "সফটওয়্যার ছাত্রদের ইন্টারশীপ"))),
        flat("৩২২১১২৫", "ব্যবস্থাপনা ব্যয়", p3(eEmpty(), eEmpty(), amt(50000, "আইআইসিটি'র সৌন্দর্যবর্ধন করা"))),
      ],
    },
    {
      code: null,
      name: "মূলধনী ব্যয়",
      categories: [
        flat("৪১১২২০১", "আসবাবপত্র & ফিক্সচার", p3(amt(100000), eEmpty(), amt(100000))),
        flat("৪১১২২০২", "আসবাবপত্র ও ফিক্সচার (কেন্দ্রীয় রাজস্ব তহবিল )", p3(eEmpty(), eEmpty(), eEmpty())),
        flat("৪১১২২০৩", "অফিস ইকুইপমেন্টস (ডিসপ্লে বোর্ড, নোটিশ বোর্ড, ফাইল কেবিনেট, ফটোকপিয়ার, প্রিন্টার ইত্যাদি)", p3(amt(50000), eEmpty(), amt(50000))),
        flat("৪১১২২০৪", "কম্পিউটার ও কম্পিউটার উপকরণ (কেন্দ্রীয় রাজস্ব তহবিল )", p3(amt(7000000), amt(1800000), amt(5900000))),
        {
          code: "৪১১২২০৫",
          name: "কম্পিউটার ও কম্পিউটার উপকরণ",
          remarks: "পুরাতন ল্যাবগুলোর পিসি পুনঃস্থাপন করার জন্য ব্যয় ধরা হয়েছে ও নতুন ল্যাবের জন্য পিসি ক্রয়",
          lineItems: [
            { name: "কম্পিউটার (এআই ল্যাব())", fundingSource: "Own Fund", periods: p3(eEmpty(), amt(499200), amt(1000000, "(এআই ল্যাব())")) },
            { name: "কম্পিউটার উপকরণ (পেন ড্রাইভ, হার্ড ডিস্ক, মাদার বোর্ড, র‍্যাম, মনিটর ইত্যাদি)", fundingSource: "Own Fund", periods: p3(amt(300000), amt(122100), amt(300000)) },
          ],
        },
      ],
    },
  ],
};
