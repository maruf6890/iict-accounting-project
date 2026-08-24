// src/mock/budget/income-heads.config.ts
// Static structural metadata for Income heads/sub-heads, transcribed from
// the source budget workbook. This is config, not user data — it defines
// which columns render for each sub-head in the Details tab, and which
// subsections are predefined vs freely added.
import type { IncomeHeadConfig } from "@/lib/types/budget";

export const incomeHeadsConfig: IncomeHeadConfig[] = [
  {
    code: "101-200",
    name: "Fees from students/ছাত্র-ছাত্রীদের নিকট থেকে ফিস",
    nameBn: "ছাত্র-ছাত্রীদের নিকট থেকে ফিস",
    subheads: [
      {
        code: "101",
        name: "Admission application fee/আবেদন ফি",
        nameBn: "ভর্তি আবেদন ফি",
        calculationType: "quantity_rate",
        subsectionMode: "predefined",
        predefinedSubsections: [
          "PGD in IT",
          "Web development batch",
          "Masters in IT",
          "DCA",
        ],
        quantityLabel: "Student count",
        rateLabel: "Per-student rate",
        hasUniversityShare: true,
      },
      {
        code: "102",
        name: "Admission / re-admission / course fee/ভর্তি/পুনঃ ভর্তি ফি/কোর্স",
        nameBn: "ভর্তি/পুনঃ ভর্তি ফি/কোর্স",
        calculationType: "quantity_rate",
        subsectionMode: "predefined",
        predefinedSubsections: [
          "PGD in IT",
          "Web development batch",
          "Masters in IT",
          "DCA 1st",
        ],
        quantityLabel: "Student count",
        rateLabel: "Per-student rate",
        hasUniversityShare: true,
        notes:
          "Source data separates regular, re-admission, and arrears cohorts within Masters in IT across several batches — represented here as one row per predefined subsection; ask if these need to split further",
      },
      {
        code: "103",
        name: "Undergraduate departmental admission fees/স্নাতক (অনার্স) এর বিভাগীয় ভর্তি ফি",
        nameBn: "স্নাতক (অনার্স) এর বিভাগীয় ভর্তি ফি",
        calculationType: "quantity_rate",
        subsectionMode: "predefined",
        predefinedSubsections: ["Software Engineering Department"],
        quantityLabel: "Student count",
        rateLabel: "Per-student rate",
        hasUniversityShare: true,
      },
      {
        code: "104",
        name: "Undergraduate course resource fees/স্নাতক (অনার্স) এর রিসোর্স ফি",
        nameBn: "স্নাতক (অনার্স) এর রিসোর্স ফি",
        calculationType: "quantity_rate",
        // Source describes batch-wise cohorts across several academic
        // sessions plus arrears from older sessions, but doesn't give a
        // fixed enumerated list — flagged for confirmation, kept freeform
        // for now rather than guessing the exact session list.
        subsectionMode: "freeform",
        quantityLabel: "Student count",
        rateLabel: "Per-student rate",
        hasUniversityShare: true,
      },
      {
        code: "105",
        name: "Registration fees/রেজিস্ট্রেশন ফি",
        nameBn: "রেজিস্ট্রেশন ফি",
        calculationType: "quantity_rate",
        subsectionMode: "predefined",
        predefinedSubsections: ["PGD in IT", "DCA"],
        quantityLabel: "Student count",
        rateLabel: "Rate per term",
        hasUniversityShare: true,
      },
      {
        code: "106",
        name: "Fines and penalties/জরিমানা ও দণ্ড",
        nameBn: "জরিমানা ও দণ্ড",
        calculationType: "lump_sum",
        subsectionMode: "none",
        hasUniversityShare: true,
      },
      {
        code: "107",
        name: "Other fees/অন্যান্য ফি",
        nameBn: "অন্যান্য ফি",
        calculationType: "lump_sum",
        subsectionMode: "none",
        hasUniversityShare: true,
      },
    ],
  },
  {
    code: "201-300",
    name: "Capital income/মূলধনী আয়",
    nameBn: "খ) মূলধনী আয়",
    subheads: [
      {
        code: "201",
        name: "Rent realization/ভাড়া আদায়",
        nameBn: "ভাড়া আদায়",
        calculationType: "quantity_rate",
        subsectionMode: "predefined",
        predefinedSubsections: ["Mess/Cafe", "Cafeteria"],
        quantityLabel: "Number of months",
        rateLabel: "Monthly rent amount",
        hasUniversityShare: true,
      },
      {
        code: "202",
        name: "Income from IICT FDR dividend/আইআইসিটি-এর এফডিআর লভ্যাংশ",
        nameBn: "আইআইসিটি-এর এফডিআর লভ্যাংশ",
        calculationType: "lump_sum",
        subsectionMode: "none",
        hasUniversityShare: true,
      },
      {
        code: "203",
        name: "Bank interest/ব্যাংক সুদ",
        nameBn: "ব্যাংক সুদ",
        calculationType: "lump_sum",
        subsectionMode: "none",
        hasUniversityShare: true,
      },
    ],
  },
  {
    code: "301-400",
    name: "Other income/অন্যান্য আয়",
    nameBn: "গ) অন্যান্য আয়",
    subheads: [
      {
        code: "301",
        name: "Certificate / transcript / testimonial fee/সার্টিফিকেট/মার্কসিট/প্রত্যয়ন পত্র প্রদান ফি",
        nameBn: "সার্টিফিকেট/মার্কসিট/প্রত্যয়ন পত্র প্রদান ফি",
        calculationType: "lump_sum",
        subsectionMode: "none",
        hasUniversityShare: true,
      },
      {
        code: "302",
        name: "Other income/অন্যান্য আয়",
        nameBn: "অন্যান্য আয়",
        calculationType: "lump_sum",
        subsectionMode: "none",
        hasUniversityShare: true,
      },
    ],
  },
  {
    code: "401-500",
    name: "University central revenue fund / grants/বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল/অনুদান",
    nameBn: "ঘ) বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল/অনুদান",
    subheads: [
      {
        code: "401",
        name: "Grants from university central revenue fund/বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল থেকে প্রাপ্ত অর্থ",
        nameBn: "বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল থেকে প্রাপ্ত অর্থ",
        calculationType: "lump_sum",
        subsectionMode: "none",
        hasUniversityShare: true,
      },
      {
        code: "402",
        name: "Grants for feedback & study tour/বিশ্ববিদ্যালয় হতে অনুদান প্রাপ্তি (ফিডব্যাক ও শিক্ষা সফর)",
        nameBn: "বিশ্ববিদ্যালয় হতে অনুদান প্রাপ্তি (ফিডব্যাক ও শিক্ষা সফর)",
        calculationType: "lump_sum",
        subsectionMode: "none",
        hasUniversityShare: true,
      },
      {
        code: "403",
        name: "Grants for sports equipment purchase/বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল হতে খেলাধুলা সামগ্রী ক্রয় বাবদ প্রাপ্ত অর্থ",
        nameBn: "বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল হতে খেলাধুলা সামগ্রী ক্রয় বাবদ প্রাপ্ত অর্থ",
        calculationType: "lump_sum",
        subsectionMode: "none",
        hasUniversityShare: true,
      },
      {
        code: "404",
        name: "Software students internship grant/বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল সফটওয়্যার ছাত্রের ইন্টার্নশীপ",
        nameBn: "বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল সফটওয়্যার ছাত্রের ইন্টার্নশীপ",
        calculationType: "lump_sum",
        subsectionMode: "none",
        hasUniversityShare: true,
      },
    ],
  },
  {
    code: "501-600",
    name: "Miscellaneous receipts",
    nameBn: "ঙ) বিবিধ প্রাপ্তি",
    subheads: [
      {
        code: "501",
        name: "Income from sale of unused goods/অব্যবহৃত দ্রব্যাদি বিক্রয় আয়",
        nameBn: "অব্যবহৃত দ্রব্যাদি বিক্রয় আয়",
        calculationType: "lump_sum",
        subsectionMode: "predefined",
        predefinedSubsections: ["General sale of unused goods"],
        hasUniversityShare: true,
      },
    ],
  },
];
