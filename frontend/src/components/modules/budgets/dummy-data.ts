import { BudgetGroup, ExpenseLineItem, IncomeLineItem } from "./types";

// ---------------------------------------------------------------------------
// Dummy content reconstructed from the IICT budget document pages (Approved
// Budget 2025-2026 / Actual as of 29.06.2026 / Revised Budget 2025-2026 /
// Proposed Budget 2026-2027). All 5 income categories (ক-ঙ) and all 3
// expenditure categories (ক-গ) are represented with real line-item names in
// English and Bangla.
//
// CAVEAT: the source pages are photographed at an angle with fold/shadow
// artifacts over small handwritten Bengali numerals. Most figures here are
// transcribed directly and should match the source; a few line items
// (Teachers' Remuneration and Officers'/Staff Remuneration under Academic &
// Revenue Expenditure, and Contingency Expenses under Other Expenditure) use
// best-effort reconstructed figures where the source digits weren't fully
// legible. Verify against the original document before using this as
// anything more than example/seed data.
// ---------------------------------------------------------------------------

export const dummyIncomeGroups: BudgetGroup<IncomeLineItem>[] = [
  {
    "code": "A",
    "name": "Revenue & Capital Income",
    "nameBn": "রাজস্ব ও মূলধনী আয়",
    "sections": [
      {
        "code": "ক",
        "name": "Student Fees",
        "nameBn": "ছাত্র-ছাত্রীদের নিকট থেকে ফিস",
        "items": [
          {
            "name": "Admission Application Fee",
            "nameBn": "ভর্তি আবেদন ফি",
            "universityPayablePct": 20,
            "periods": {
              "approved": {
                "batch": "9th batch",
                "count": null,
                "rate": null,
                "amount": 90000
              },
              "actual": {
                "batch": "9th batch",
                "count": null,
                "rate": null,
                "amount": 54000
              },
              "revised": {
                "batch": "9th batch",
                "count": null,
                "rate": null,
                "amount": 68000
              },
              "proposed": {
                "batch": "9th batch (95 students)",
                "count": null,
                "rate": null,
                "amount": 95000
              }
            }
          },
          {
            "name": "Admission / Re-admission / Course Fee",
            "nameBn": "ভর্তি/পুন:ভর্তি ফি/কোর্স ফি",
            "universityPayablePct": 20,
            "periods": {
              "approved": {
                "batch": "All active batches",
                "count": null,
                "rate": null,
                "amount": 3620000
              },
              "actual": {
                "batch": "All active batches",
                "count": null,
                "rate": null,
                "amount": 2870000
              },
              "revised": {
                "batch": "All active batches",
                "count": null,
                "rate": null,
                "amount": 2850000
              },
              "proposed": {
                "batch": "All active batches",
                "count": null,
                "rate": null,
                "amount": 8080000
              }
            }
          },
          {
            "name": "Undergraduate (Honors) Departmental Admission Fee",
            "nameBn": "স্নাতক (অনার্স) এর বিভাগীয় ভর্তি ফি",
            "universityPayablePct": 20,
            "periods": {
              "approved": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 300000
              },
              "actual": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 168000
              },
              "revised": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 168000
              },
              "proposed": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 168000
              }
            }
          },
          {
            "name": "Undergraduate (Honors) Course Registration/Recess Fee",
            "nameBn": "স্নাতক (অনার্স) কোর্সের রিসেস ফি",
            "universityPayablePct": 20,
            "periods": {
              "approved": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 978000
              },
              "actual": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 1888000
              },
              "revised": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 1652000
              },
              "proposed": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 1568000
              }
            }
          },
          {
            "name": "Registration Fee",
            "nameBn": "রেজিস্ট্রেশন ফিস",
            "universityPayablePct": 20,
            "periods": {
              "approved": {
                "batch": "8th batch",
                "count": 66,
                "rate": 2000,
                "amount": 132000
              },
              "actual": {
                "batch": "8th batch",
                "count": 31,
                "rate": 2000,
                "amount": 62000
              },
              "revised": {
                "batch": "8th batch",
                "count": 31,
                "rate": 2000,
                "amount": 62000
              },
              "proposed": {
                "batch": "9th batch (80 students)",
                "count": 80,
                "rate": 2000,
                "amount": 160000
              }
            }
          },
          {
            "name": "Fines & Penalties",
            "nameBn": "জরিমানা ও দণ্ড",
            "universityPayablePct": 20,
            "periods": {
              "approved": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 10000
              },
              "actual": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 9500
              },
              "revised": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 9500
              },
              "proposed": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 10000
              }
            }
          },
          {
            "name": "Other Fees",
            "nameBn": "অন্যান্য ফিস",
            "universityPayablePct": 20,
            "periods": {
              "approved": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 5000
              },
              "actual": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 2500
              },
              "revised": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 2500
              },
              "proposed": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 5000
              }
            }
          }
        ]
      },
      {
        "code": "খ",
        "name": "Capital Income",
        "nameBn": "মূলধনী আয়",
        "items": [
          {
            "name": "Rent Collection",
            "nameBn": "ভাড়া আদায়",
            "universityPayablePct": 20,
            "periods": {
              "approved": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 96000
              },
              "actual": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 28000
              },
              "revised": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 28000
              },
              "proposed": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 60000
              }
            }
          },
          {
            "name": "IICT FDR Interest Income",
            "nameBn": "আইআইসিটি-এর এফডিআর লক্ষ্য আয়",
            "universityPayablePct": 20,
            "periods": {
              "approved": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 280000
              },
              "actual": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 838690
              },
              "revised": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 838690
              },
              "proposed": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 280000
              }
            }
          },
          {
            "name": "Bank Interest",
            "nameBn": "ব্যাংক সুদ",
            "universityPayablePct": 0,
            "periods": {
              "approved": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 60000
              },
              "actual": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 24851
              },
              "revised": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 24851
              },
              "proposed": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 50000
              }
            }
          }
        ]
      },
      {
        "code": "গ",
        "name": "Other Income",
        "nameBn": "অন্যান্য আয়",
        "items": [
          {
            "name": "Certificate / Marksheet / Transcript Fee",
            "nameBn": "সার্টিফিকেট/মার্কসীট/প্রত্যয়ন পত্র প্রদান ফি",
            "universityPayablePct": 0,
            "periods": {
              "approved": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 30000
              },
              "actual": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 13950
              },
              "revised": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 13950
              },
              "proposed": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 20000
              }
            }
          },
          {
            "name": "Other Income",
            "nameBn": "অন্যান্য আয়",
            "universityPayablePct": 0,
            "periods": {
              "approved": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 60000
              },
              "actual": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 500
              },
              "revised": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 500
              },
              "proposed": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 20000
              }
            }
          }
        ]
      },
      {
        "code": "ঘ",
        "name": "University Central Revenue Fund / Grants",
        "nameBn": "বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল/অনুদান",
        "items": [
          {
            "name": "From University Central Revenue Fund",
            "nameBn": "বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল থেকে প্রাপ্ত অর্থ",
            "universityPayablePct": 0,
            "periods": {
              "approved": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 8000000
              },
              "actual": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 1500000
              },
              "revised": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 1500000
              },
              "proposed": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 6000000
              }
            }
          },
          {
            "name": "Grant for Fieldwork & Study Tour",
            "nameBn": "বিশ্ববিদ্যালয় হতে অনুদান প্রাপ্তি (ফিল্ডওয়ার্ক ও শিক্ষা সফর)",
            "universityPayablePct": 0,
            "periods": {
              "approved": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 125000
              },
              "actual": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 125000
              },
              "revised": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 125000
              },
              "proposed": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 125000
              }
            }
          },
          {
            "name": "Fund for Sports Equipment Purchase",
            "nameBn": "বিশ্ববিদ্যালয় হতে খেলাধুলা সামগ্রী ক্রয় বাবদ প্রাপ্ত অর্থ",
            "universityPayablePct": 0,
            "periods": {
              "approved": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 20000
              },
              "actual": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 25000
              },
              "revised": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 25000
              },
              "proposed": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 25000
              }
            }
          },
          {
            "name": "Software Students' Internship Fund (Central Revenue Fund)",
            "nameBn": "বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল সফটওয়্যার ছাত্রদের ইন্টার্নশীপ",
            "universityPayablePct": 0,
            "periods": {
              "approved": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 0
              },
              "actual": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 0
              },
              "revised": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 0
              },
              "proposed": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 6800000
              }
            }
          }
        ]
      },
      {
        "code": "ঙ",
        "name": "Miscellaneous Receipts",
        "nameBn": "বিবিধ প্রাপ্তি",
        "items": [
          {
            "name": "Sale of Unused Goods",
            "nameBn": "অব্যবহৃত দ্রব্যাদি বিক্রয় আয়",
            "universityPayablePct": 0,
            "periods": {
              "approved": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 0
              },
              "actual": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 0
              },
              "revised": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 0
              },
              "proposed": {
                "batch": "—",
                "count": null,
                "rate": null,
                "amount": 20000
              }
            }
          }
        ]
      }
    ]
  }
];

export const dummyExpenseGroups: BudgetGroup<ExpenseLineItem>[] = [
  {
    "code": "A",
    "name": "Revenue & Capital Expenditure",
    "nameBn": "রাজস্ব ও মূলধনী ব্যয়",
    "sections": [
      {
        "code": "ক",
        "name": "Academic & Revenue Expenditure",
        "nameBn": "একাডেমিক ও রাজস্ব ব্যয়",
        "items": [
          {
            "name": "Admission Test Expenses",
            "nameBn": "ভর্তি পরীক্ষার ব্যয়",
            "fundingSource": "Own Fund",
            "periods": {
              "approved": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 63000
              },
              "actual": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 26950
              },
              "revised": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 26950
              },
              "proposed": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 52500
              }
            }
          },
          {
            "name": "Teachers' Remuneration",
            "nameBn": "শিক্ষকগণের পারিতোষিক",
            "fundingSource": "Own Fund",
            "periods": {
              "approved": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 1865000
              },
              "actual": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 1891000
              },
              "revised": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 1891000
              },
              "proposed": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 1865000
              }
            }
          },
          {
            "name": "Officers'/Staff Remuneration",
            "nameBn": "কর্মকর্তা/কর্মচারীদের পারিতোষিক এবং পারিশ্রমিক",
            "fundingSource": "Own Fund",
            "periods": {
              "approved": {
                "batch": "5 staff",
                "qty": 12,
                "unit": "months",
                "rate": null,
                "amount": 192800
              },
              "actual": {
                "batch": "5 staff",
                "qty": 12,
                "unit": "months",
                "rate": null,
                "amount": 188000
              },
              "revised": {
                "batch": "5 staff",
                "qty": 12,
                "unit": "months",
                "rate": null,
                "amount": 188000
              },
              "proposed": {
                "batch": "5 staff",
                "qty": 12,
                "unit": "months",
                "rate": null,
                "amount": 192800
              }
            }
          },
          {
            "name": "Duty Allowance",
            "nameBn": "দায়িত্ব ভাতা",
            "fundingSource": "Own Fund",
            "periods": {
              "approved": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 168000
              },
              "actual": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 129000
              },
              "revised": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 129000
              },
              "proposed": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 168000
              }
            }
          },
          {
            "name": "Travel & TA/DA Expenses",
            "nameBn": "ভ্রমণ ও ভ্রমণ ভাতা খরচ",
            "fundingSource": "Own Fund",
            "periods": {
              "approved": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 50000
              },
              "actual": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 16112
              },
              "revised": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 16112
              },
              "proposed": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 60000
              }
            }
          },
          {
            "name": "Advertisement & Publicity",
            "nameBn": "বিজ্ঞাপন ও প্রচার-প্রসার",
            "fundingSource": "Own Fund",
            "periods": {
              "approved": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 100000
              },
              "actual": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 220808
              },
              "revised": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 220808
              },
              "proposed": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 100000
              }
            }
          },
          {
            "name": "Stationery",
            "nameBn": "স্টেশনারী",
            "fundingSource": "Own Fund",
            "periods": {
              "approved": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 50000
              },
              "actual": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 49206
              },
              "revised": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 49206
              },
              "proposed": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 50000
              }
            }
          },
          {
            "name": "Printing & Binding",
            "nameBn": "মুদ্রণ ও বাধাই",
            "fundingSource": "Own Fund",
            "periods": {
              "approved": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 30000
              },
              "actual": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 49809
              },
              "revised": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 49809
              },
              "proposed": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 150000
              }
            }
          },
          {
            "name": "Repair & Maintenance",
            "nameBn": "মেরামত ও রক্ষণাবেক্ষণ",
            "fundingSource": "Own Fund",
            "periods": {
              "approved": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 325000
              },
              "actual": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 692459
              },
              "revised": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 692459
              },
              "proposed": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 800000
              }
            }
          },
          {
            "name": "Web & Software Development / Subscription",
            "nameBn": "ওয়েব এন্ড সফটওয়্যার ডেভেলপমেন্ট/সাবস্ক্রিপশন ব্যয়",
            "fundingSource": "Central Revenue Fund",
            "periods": {
              "approved": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 800000
              },
              "actual": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 0
              },
              "revised": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 0
              },
              "proposed": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 90000
              }
            }
          },
          {
            "name": "Hospitality / Entertainment",
            "nameBn": "আপ্যায়ন",
            "fundingSource": "Own Fund",
            "periods": {
              "approved": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 60000
              },
              "actual": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 50930
              },
              "revised": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 50930
              },
              "proposed": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 90000
              }
            }
          },
          {
            "name": "Sitting Allowance / Honorarium",
            "nameBn": "সিটিং ভাতা/সম্মানী",
            "fundingSource": "Own Fund",
            "periods": {
              "approved": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 219600
              },
              "actual": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 119500
              },
              "revised": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 119500
              },
              "proposed": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 226000
              }
            }
          },
          {
            "name": "Co-curricular & Extra-curricular Grant",
            "nameBn": "অনুদান ব্যয় (Co-curriculum and Extra curriculum)",
            "fundingSource": "Own Fund",
            "periods": {
              "approved": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 100000
              },
              "actual": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 40030
              },
              "revised": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 40030
              },
              "proposed": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 150000
              }
            }
          },
          {
            "name": "Other Expenses",
            "nameBn": "অন্যান্য ব্যয়",
            "fundingSource": "Own Fund",
            "periods": {
              "approved": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 50000
              },
              "actual": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 40560
              },
              "revised": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 40560
              },
              "proposed": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 100000
              }
            }
          },
          {
            "name": "Examination Expenses",
            "nameBn": "পরীক্ষা ব্যয়",
            "fundingSource": "Own Fund",
            "periods": {
              "approved": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 45000
              },
              "actual": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 82081
              },
              "revised": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 82081
              },
              "proposed": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 156000
              }
            }
          },
          {
            "name": "Fieldwork & Study Tour",
            "nameBn": "ফিল্ডওয়ার্ক ও শিক্ষা সফর",
            "fundingSource": "Central Revenue Fund",
            "periods": {
              "approved": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 125000
              },
              "actual": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 150000
              },
              "revised": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 150000
              },
              "proposed": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 125000
              }
            }
          }
        ]
      },
      {
        "code": "খ",
        "name": "Capital Expenditure",
        "nameBn": "মূলধনী ব্যয়",
        "items": [
          {
            "name": "Furniture & Fixtures",
            "nameBn": "আসবাবপত্র ও ফিক্সচার",
            "fundingSource": "Own Fund",
            "periods": {
              "approved": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 100000
              },
              "actual": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 0
              },
              "revised": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 0
              },
              "proposed": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 100000
              }
            }
          },
          {
            "name": "Office Equipment",
            "nameBn": "অফিস ইকুইপমেন্ট",
            "fundingSource": "Own Fund",
            "periods": {
              "approved": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 50000
              },
              "actual": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 0
              },
              "revised": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 0
              },
              "proposed": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 50000
              }
            }
          },
          {
            "name": "Computer & Computer Equipment",
            "nameBn": "কম্পিউটার ও কম্পিউটার উপকরণ",
            "fundingSource": "Central Revenue Fund",
            "periods": {
              "approved": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 9000000
              },
              "actual": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 1800000
              },
              "revised": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 1800000
              },
              "proposed": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 5300000
              }
            }
          },
          {
            "name": "Computer & Computer Equipment",
            "nameBn": "কম্পিউটার ও কম্পিউটার উপকরণ",
            "fundingSource": "Own Fund",
            "periods": {
              "approved": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 300000
              },
              "actual": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 621000
              },
              "revised": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 621000
              },
              "proposed": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 1000000
              }
            }
          },
          {
            "name": "Laboratory Equipment",
            "nameBn": "ল্যাবরেটরী ইকুইপমেন্ট",
            "fundingSource": "Central Revenue Fund",
            "periods": {
              "approved": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 1000000
              },
              "actual": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 100000
              },
              "revised": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 100000
              },
              "proposed": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 200000
              }
            }
          },
          {
            "name": "Electrical Equipment",
            "nameBn": "ইলেকট্রিকাল ইকুইপমেন্ট",
            "fundingSource": "Own Fund",
            "periods": {
              "approved": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 25000
              },
              "actual": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 11655
              },
              "revised": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 11655
              },
              "proposed": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 50000
              }
            }
          }
        ]
      },
      {
        "code": "গ",
        "name": "Other Expenditure",
        "nameBn": "অন্যান্য ব্যয়",
        "items": [
          {
            "name": "20% of IICT Income Payable to University",
            "nameBn": "আইআইসিটি কর্তৃক আয়ের ২০% বিশ্ববিদ্যালয়ে পরিশোধ যোগ্য",
            "fundingSource": "Own Fund",
            "periods": {
              "approved": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 981800
              },
              "actual": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 838680
              },
              "revised": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 838680
              },
              "proposed": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 1106600
              }
            }
          },
          {
            "name": "Bank Charge",
            "nameBn": "ব্যাংক চার্জ",
            "fundingSource": "Own Fund",
            "periods": {
              "approved": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 20000
              },
              "actual": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 6326
              },
              "revised": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 6326
              },
              "proposed": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 50000
              }
            }
          },
          {
            "name": "Contingency Expenses",
            "nameBn": "কনটিজেন্সি ব্যয়",
            "fundingSource": "Own Fund",
            "periods": {
              "approved": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 1200000
              },
              "actual": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 900000
              },
              "revised": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 950000
              },
              "proposed": {
                "batch": "—",
                "qty": null,
                "unit": "",
                "rate": null,
                "amount": 1200000
              }
            }
          }
        ]
      }
    ]
  }
];