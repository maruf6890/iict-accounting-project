import { BudgetSection, ExpenseLineItem, IncomeLineItem } from "./types";

// ---------------------------------------------------------------------------
// Dummy content, loosely modeled on the shape of a real IICT-style budget so
// the component reads realistically. Swap for API data via BudgetDetailView's
// `incomeSections` / `expenseSections` props — the component never imports
// this file itself.
// ---------------------------------------------------------------------------

export const dummyIncomeSections: BudgetSection<IncomeLineItem>[] = [
  {
    code: "101-200",
    name: "Student Fees",
    nameBn: "শিক্ষার্থী ফি",
    items: [
      {
        "code":"101",
        name: "Admission Application Fee",
        nameBn: "ভর্তি আবেদন ফি",
        universityPayablePct: 20,
        periods: {
          approved: { batch: "9th batch", count: null, rate: null, amount: 90000 },
          actual: { batch: "9th batch", count: null, rate: null, amount: 54000 },
          revised: { batch: "9th batch", count: null, rate: null, amount: 68000 },
          proposed: { batch: "9th batch", count: null, rate: null, amount: 95000 },
        },
      },
      {
        name: "Admission / Re-admission / Course Fee",
        code: "102",
        nameBn: "ভর্তি / পুনরায় ভর্তি / কোর্স ফি",
        universityPayablePct: 20,
        periods: {
          approved: {
            batch: "2020-21 to 2024-25 batches",
            count: 108,
            rate: 2000,
            amount: 216000,
          },
          actual: {
            batch: "6 batches, various",
            count: 386,
            rate: 2000,
            amount: 772000,
          },
          revised: {
            batch: "6 batches, various",
            count: 424,
            rate: 2000,
            amount: 848000,
          },
          proposed: {
            batch: "2021-22 to 2025-26 batches",
            count: 404,
            rate: 2000,
            amount: 808000,
          },
        },
      },
      {
        name: "Registration Fee",
        code: "103",
        nameBn: "রেজিস্ট্রেশন ফি",
        universityPayablePct: 20,
        periods: {
          approved: { batch: "8th batch", count: 66, rate: 2000, amount: 132000 },
          actual: { batch: "8th batch", count: 31, rate: 2000, amount: 62000 },
          revised: { batch: "8th batch", count: 31, rate: 2000, amount: 62000 },
          proposed: { batch: "9th batch (80 students)", count: 80, rate: 2000, amount: 160000 },
        },
      },
      {
        name: "Fines & Penalties",
        code: "104",
        nameBn: "দণ্ড ও শাসকীয় অনুদান",
        universityPayablePct: 20,
        periods: {
          approved: { batch: "—", count: null, rate: null, amount: 10000 },
          actual: { batch: "—", count: null, rate: null, amount: 9500 },
          revised: { batch: "—", count: null, rate: null, amount: 9500 },
          proposed: { batch: "—", count: null, rate: null, amount: 10000 },
        },
      },
    ],
  },
  {

    name: "Capital Income",
    nameBn: "ক্যাপিটাল আয়",
    code: "201-300",
    items: [
      {
        name: "Rent Collection",
        code: "201",
        nameBn: "ভাড়া সংগ্রহ",
        universityPayablePct: 20,
        periods: {
          approved: { batch: "—", count: null, rate: null, amount: 96000 },
          actual: { batch: "—", count: null, rate: null, amount: 28000 },
          revised: { batch: "—", count: null, rate: null, amount: 28000 },
          proposed: { batch: "—", count: null, rate: null, amount: 60000 },
        },
      },
      {
        name: "Bank Interest",
        nameBn: "ব্যাংক সুদ",
        code: "202",
        universityPayablePct: 0,
        periods: {
          approved: { batch: "—", count: null, rate: null, amount: 60000 },
          actual: { batch: "—", count: null, rate: null, amount: 24851 },
          revised: { batch: "—", count: null, rate: null, amount: 24851 },
          proposed: { batch: "—", count: null, rate: null, amount: 50000 },
        },
      },
    ],
  },
];

export const dummyExpenseSections: BudgetSection<ExpenseLineItem>[] = [
  {
    code: "ক",
    name: "Academic & Revenue Expenditure",
    nameBn: "শিক্ষাগত ও আয় ব্যয়",
    items: [
      {
        name: "Admission Test Expenses",
        nameBn: "ভর্তি পরীক্ষা খরচ",
        fundingSource: "Own Fund",
        periods: {
          approved: { batch: "9th batch", qty: null, unit: "", rate: null, amount: 63000 },
          actual: { batch: "8th batch", qty: null, unit: "", rate: null, amount: 26950 },
          revised: { batch: "8th batch", qty: null, unit: "", rate: null, amount: 26950 },
          proposed: { batch: "9th batch", qty: null, unit: "", rate: null, amount: 52500 },
        },
      },
      {
        name: "Officers'/Staff Remuneration",
        nameBn: "অফিসার/কর্মচারী পেমেন্ট",
        fundingSource: "Own Fund",
        periods: {
          approved: { batch: "5 staff", qty: 12, unit: "months", rate: 14000, amount: 168000 },
          actual: { batch: "5 staff", qty: 12, unit: "months", rate: null, amount: 129000 },
          revised: { batch: "5 staff", qty: 12, unit: "months", rate: null, amount: 129000 },
          proposed: { batch: "5 staff", qty: 12, unit: "months", rate: 14000, amount: 168000 },
        },
      },
      {
        name: "Examiner/Supervisor Honorarium (PGD)",
        nameBn: "পরীক্ষক/সুপারভাইজার সম্মানী (পিজিডি)",
        fundingSource: "Own Fund",
        periods: {
          approved: { batch: "—", qty: 36, unit: "classes/sem.", rate: 10000, amount: 360000 },
          actual: { batch: "—", qty: 3, unit: "classes/sem.", rate: null, amount: 360000 },
          revised: { batch: "—", qty: 3, unit: "classes/sem.", rate: null, amount: 360000 },
          proposed: { batch: "—", qty: 36, unit: "classes/sem.", rate: 10000, amount: 360000 },
        },
      },
    ],
  },
  {
    code: "খ",
    name: "Capital Expenditure",
    nameBn: "মূলধন ব্যয়",
    items: [
      {
        name: "Furniture & Fixtures",
        nameBn: "আসবাব ও ফিক্সচার",
        fundingSource: "Own Fund",
        periods: {
          approved: { batch: "—", qty: null, unit: "", rate: null, amount: 100000 },
          actual: { batch: "—", qty: null, unit: "", rate: null, amount: 0 },
          revised: { batch: "—", qty: null, unit: "", rate: null, amount: 0 },
          proposed: { batch: "—", qty: null, unit: "", rate: null, amount: 100000 },
        },
      },
      {
        name: "Computer & Computer Equipment",
        nameBn: "কম্পিউটার ও কম্পিউটার সরঞ্জাম",
        fundingSource: "Central Revenue Fund",
        periods: {
          approved: { batch: "—", qty: null, unit: "", rate: null, amount: 9000000 },
          actual: { batch: "—", qty: null, unit: "", rate: null, amount: 1800000 },
          revised: { batch: "—", qty: null, unit: "", rate: null, amount: 1800000 },
          proposed: { batch: "—", qty: null, unit: "", rate: null, amount: 5300000 },
        },
      },
      {
        name: "Laboratory Equipment",
        nameBn: "প্রতিষ্ঠান সরঞ্জাম",
        fundingSource: "Own Fund",
        periods: {
          approved: { batch: "—", qty: null, unit: "", rate: null, amount: 1000000 },
          actual: { batch: "—", qty: null, unit: "", rate: null, amount: 100000 },
          revised: { batch: "—", qty: null, unit: "", rate: null, amount: 100000 },
          proposed: { batch: "—", qty: null, unit: "", rate: null, amount: 200000 },
        },
      },
    ],
  },
  {
    code: "গ",
    name: "Other Expenditure",
    nameBn: "অন্যান্য ব্যয়",
    items: [
      {
        name: "Bank Charge",
        nameBn: "ব্যাংক চার্জ",
        fundingSource: "Own Fund",
        periods: {
          approved: { batch: "—", qty: null, unit: "", rate: null, amount: 20000 },
          actual: { batch: "—", qty: null, unit: "", rate: null, amount: 6326 },
          revised: { batch: "—", qty: null, unit: "", rate: null, amount: 6326 },
          proposed: { batch: "—", qty: null, unit: "", rate: null, amount: 50000 },
        },
      },
      {
        name: "Contingency Expenses",
        nameBn: "কন্টিঞ্জেন্সি খরচ",
        fundingSource: "Own Fund",
        periods: {
          approved: { batch: "—", qty: null, unit: "", rate: null, amount: 13909800 },
          actual: { batch: "—", qty: null, unit: "", rate: null, amount: 6700566 },
          revised: { batch: "—", qty: null, unit: "", rate: null, amount: 6800566 },
          proposed: { batch: "—", qty: null, unit: "", rate: null, amount: 13091300 },
        },
      },
    ],
  },
];
