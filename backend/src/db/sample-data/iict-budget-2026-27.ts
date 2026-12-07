// ---------------------------------------------------------------------------
// IICT budget: 2025-2026 revised budget and 2026-2027 proposed original budget.
//
// GENERATED from "IICT__budget_2026-2027.xls" (Detail Budget sheets) by
// converting the SutonnyMJ text to Unicode. Every figure is taken from the
// workbook; line items add up to the workbook's category and grand totals.
// Edit in the app, or regenerate from the workbook, rather than by hand.
// ---------------------------------------------------------------------------

import type { ExpenseSectionBody, IncomeSectionBody } from "@/modules/budgets/budget-structure.schema";

export const budgetMeta = {
  "title": "2025-2026 Revised Budget and 2026-2027 Proposed Original Budget",
  "titleBn": "২০২৫-২০২৬ অর্থ বছরের সংশোধিত বাজেট এবং ২০২৬-২০২৭ অর্থ বছরের প্রস্তাবিত মূল বাজেট",
  "financialYear": "2026-2027",
  "details": {
    "openingBalance": {
      "approved": 1299798,
      "actual": 1299798,
      "revised": 1299798,
      "proposed": 1051303
    },
    "openingBalanceLabel": "অর্থ বছর ২০২৪-২৫ ও ২০২৫-২৬ এর উদবৃত্ত",
    "actualAsOf": "2026-06-29"
  }
};

export const income: IncomeSectionBody = {
  "groups": [
    {
      "code": "101-200",
      "name": "ছাত্র-ছাত্রীদের নিকট থেকে ফিস",
      "categories": [
        {
          "code": "101",
          "name": "ভর্তি আবেদন ফি",
          "showUniversityPayable": true,
          "lineItems": [
            {
              "code": "ক",
              "name": "পিজিডি ইন আইটি (সংখ্যা-১টি)",
              "periods": {
                "approved": {
                  "batchLabel": "৯ম",
                  "count": 50,
                  "rate": 500,
                  "amount": 25000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "actual": {
                  "batchLabel": "৯ম",
                  "count": 30,
                  "rate": 500,
                  "amount": 15000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "revised": {
                  "batchLabel": "৯ম",
                  "count": 30,
                  "rate": 500,
                  "amount": 15000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "proposed": {
                  "batchLabel": "৯ম",
                  "count": 30,
                  "rate": 500,
                  "amount": 15000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                }
              }
            },
            {
              "code": "খ",
              "name": "ওয়েব ডেভেলপমেন্ট ব্যাচ (সংখ্যা-২টি)",
              "periods": {
                "approved": {
                  "batchLabel": "৬ষ্ট ও ৭ম",
                  "count": 0,
                  "rate": 300,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "actual": {
                  "batchLabel": "৬ষ্ট ও ৭ম",
                  "count": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "revised": {
                  "batchLabel": "৬ষ্ট ও ৭ম",
                  "count": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "proposed": {
                  "batchLabel": "৬ষ্ট ও ৭ম",
                  "count": 0,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                }
              }
            },
            {
              "code": "গ",
              "name": "মাস্টার্স ইন আইটি",
              "periods": {
                "approved": {
                  "batchLabel": "৮ম",
                  "count": 130,
                  "rate": 500,
                  "amount": 65000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "actual": {
                  "batchLabel": "৮ম",
                  "count": 78,
                  "rate": 500,
                  "amount": 39000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "revised": {
                  "batchLabel": "৮ম",
                  "count": 78,
                  "rate": 500,
                  "amount": 39000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "proposed": {
                  "batchLabel": "৯ম",
                  "count": 120,
                  "rate": 500,
                  "amount": 60000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                }
              }
            },
            {
              "code": "ঘ",
              "name": "ডিসিএ (সংখ্যা ২টি)",
              "periods": {
                "approved": {
                  "batchLabel": "ডিসিএ-৩য় ব্যাচ",
                  "count": 0,
                  "rate": 500,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "actual": {
                  "batchLabel": "ডিসিএ-৩য় ব্যাচ",
                  "count": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "revised": {
                  "batchLabel": "ডিসিএ-৩য় ব্যাচ",
                  "count": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "proposed": {
                  "batchLabel": "ডিসিএ-৩য় ব্যাচ",
                  "count": 0,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                }
              }
            }
          ]
        },
        {
          "code": "102",
          "name": "ভর্তি/পুন: ভর্তি ফি/কোর্স ফি",
          "showUniversityPayable": true,
          "lineItems": [
            {
              "code": "ক",
              "name": "পিজিডি ইন আইটি (সংখ্যা-১টি)",
              "periods": {
                "approved": {
                  "batchLabel": "৯ম",
                  "count": 40,
                  "rate": 18000,
                  "amount": 720000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "actual": {
                  "batchLabel": "৯ম",
                  "count": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "revised": {
                  "batchLabel": "৯ম",
                  "count": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "proposed": {
                  "batchLabel": "৯ম",
                  "count": 40,
                  "rate": 18000,
                  "amount": 720000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                }
              }
            },
            {
              "code": "খ",
              "name": "ওয়েব ডেভেলপমেন্ট ব্যাচ (সংখ্যা-২টি)",
              "periods": {
                "approved": {
                  "batchLabel": "৬ষ্ট ও ৭ম",
                  "count": 0,
                  "rate": 8000,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "actual": {
                  "batchLabel": "৬ষ্ট ও ৭ম",
                  "count": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "revised": {
                  "batchLabel": "৬ষ্ট ও ৭ম",
                  "count": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "proposed": {
                  "batchLabel": "৬ষ্ট ও ৭ম",
                  "count": 0,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                }
              }
            },
            {
              "code": "গ",
              "name": "মাস্টার্স ইন আইটি",
              "periods": {
                "approved": {
                  "batchLabel": "৮ম ব্যাচ",
                  "count": 40,
                  "rate": 20000,
                  "amount": 800000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "actual": {
                  "batchLabel": "৮ম ব্যাচ",
                  "count": 48,
                  "rate": 20000,
                  "amount": 960000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "revised": {
                  "batchLabel": "৮ম ব্যাচ",
                  "count": 48,
                  "rate": 20000,
                  "amount": 960000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "proposed": {
                  "batchLabel": "২০২৫-২০২৬ ৯ম ব্যাচ (এম-১ ও এম-২)",
                  "count": 80,
                  "rate": 20000,
                  "amount": 1600000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                }
              }
            },
            {
              "code": "ঘ",
              "name": "মাস্টার্স ইন আইটি",
              "periods": {
                "approved": {
                  "batchLabel": "২০২৩-২০২৪ এম-৩ পুরাতন (৩০*১)+ পুন: ভর্তি(৪) ২০২৩-২০২৪ (নতুন) এম-২ ও এম-৩ (৩৫*২)",
                  "count": 105,
                  "rate": 20000,
                  "amount": 2100000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "actual": {
                  "batchLabel": "২০২৩-২০২৪ এম-৩ পুরাতন (৩০*১)+ পুন: ভর্তি(৪) ২০২৩-২০২৪ (নতুন) এম-২ ও এম-৩ (৩৫*২)",
                  "count": 89,
                  "rate": null,
                  "amount": 1620000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "revised": {
                  "batchLabel": "২০২৩-২০২৪ এম-৩ পুরাতন (৩০*১)+ পুন: ভর্তি(৪) ২০২৩-২০২৪ (নতুন) এম-২ ও এম-৩ (৩৫*২)",
                  "count": 89,
                  "rate": null,
                  "amount": 1620000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "proposed": {
                  "batchLabel": "২০২৪-২০২৫ এম-২ ও এম-৩ (৪০+৪০) এবং ২০২২-২৩ ও ২০২৩-২৪ এর পুন: ভর্তি(৬)",
                  "count": 86,
                  "rate": 20000,
                  "amount": 1720000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                }
              }
            },
            {
              "code": "ঙ",
              "name": "ডিসিএ ১ম (সংখ্যা ১টি)",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "count": 0,
                  "rate": 0,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "actual": {
                  "batchLabel": "৩য় ব্যাচ(৩০) (আভ্যন্তরীন-৭০০০ ও অন্যান্য-১০০০০/-)",
                  "count": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "revised": {
                  "batchLabel": "৩য় ব্যাচ(৩০) (আভ্যন্তরীন-৭০০০ ও অন্যান্য-১০০০০/-)",
                  "count": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "proposed": {
                  "batchLabel": null,
                  "count": 0,
                  "rate": 0,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                }
              }
            }
          ]
        },
        {
          "code": "103",
          "name": "স্নাতক (অনার্স) এর বিভাগীয় ভর্তি ফি",
          "showUniversityPayable": false,
          "lineItems": [
            {
              "code": "ক",
              "name": "সফটওয়ার ইঞ্জিনিয়ারিং বিভাগ",
              "periods": {
                "approved": {
                  "batchLabel": "2024-25",
                  "count": 50,
                  "rate": 6000,
                  "amount": 300000,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "actual": {
                  "batchLabel": "2023-24",
                  "count": 51,
                  "rate": 3300,
                  "amount": 168300,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "revised": {
                  "batchLabel": "2025-26",
                  "count": 51,
                  "rate": 3300,
                  "amount": 168300,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "proposed": {
                  "batchLabel": "2026-27",
                  "count": 50,
                  "rate": 3300,
                  "amount": 165000,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                }
              }
            }
          ]
        },
        {
          "code": "104",
          "name": "স্নাতক (অনার্স) এর রিসোর্স ফি",
          "showUniversityPayable": true,
          "lineItems": [
            {
              "code": "ক",
              "name": "2020-2021",
              "periods": {
                "approved": {
                  "batchLabel": "২০২০-২০২১ ব্যাচ-৩/২, ৪/১",
                  "count": 106,
                  "rate": 2000,
                  "amount": 212000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "actual": {
                  "batchLabel": "২০২০-২০২১ ব্যাচ-৩/২, ৪/১",
                  "count": 4,
                  "rate": null,
                  "amount": 16000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "revised": {
                  "batchLabel": "২০২০-২০২১ ব্যাচ-৩/২, ৪/১",
                  "count": 4,
                  "rate": null,
                  "amount": 16000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "proposed": {
                  "batchLabel": "২০২১-২০২২ ব্যাচ- ৪/১",
                  "count": 50,
                  "rate": 2000,
                  "amount": 100000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                }
              }
            },
            {
              "code": "খ",
              "name": "2021-2022",
              "periods": {
                "approved": {
                  "batchLabel": "২০২১-২০২২ ব্যাচ-২/২, ৩/১",
                  "count": 106,
                  "rate": 2000,
                  "amount": 212000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "actual": {
                  "batchLabel": "২০২১-২০২২ ব্যাচ-২/২, ৩/১",
                  "count": 18,
                  "rate": 2000,
                  "amount": 36000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "revised": {
                  "batchLabel": "২০২১-২০২২ ব্যাচ-২/২, ৩/১",
                  "count": 50,
                  "rate": 2000,
                  "amount": 100000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "proposed": {
                  "batchLabel": "২০২২-২০২৩ ব্যাচ-৩/২, ৪/১",
                  "count": 102,
                  "rate": 2000,
                  "amount": 204000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                }
              }
            },
            {
              "code": "গ",
              "name": "2022-2023",
              "periods": {
                "approved": {
                  "batchLabel": "২০২২-২০২৩ ব্যাচ-৩/১, ৩/২",
                  "count": 102,
                  "rate": 2000,
                  "amount": 204000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "actual": {
                  "batchLabel": "২০২২-২০২৩ ব্যাচ-২/১, ২/২",
                  "count": 56,
                  "rate": 2000,
                  "amount": 112000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "revised": {
                  "batchLabel": "২০২২-২০২৩ ব্যাচ-২/১, ২/২",
                  "count": 56,
                  "rate": 2000,
                  "amount": 112000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "proposed": {
                  "batchLabel": "২০২৩-২০২৪ ব্যাচ-৩/১, ৩/২",
                  "count": 100,
                  "rate": 2000,
                  "amount": 200000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                }
              }
            },
            {
              "code": "ঘ",
              "name": "2023-2024",
              "periods": {
                "approved": {
                  "batchLabel": "২০২৩-২০২৪ ব্যাচ-২/১, ২/২",
                  "count": 100,
                  "rate": 2000,
                  "amount": 200000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "actual": {
                  "batchLabel": "২০২৩-২০২৪ ব্যাচ-১/১, ১/২",
                  "count": 78,
                  "rate": 2000,
                  "amount": 156000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "revised": {
                  "batchLabel": "২০২৩-২০২৪ ব্যাচ-১/১, ১/২",
                  "count": 98,
                  "rate": 2000,
                  "amount": 196000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "proposed": {
                  "batchLabel": "২০২৪-২০২৫ ব্যাচ-২/১, ২/২",
                  "count": 100,
                  "rate": 2000,
                  "amount": 200000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                }
              }
            },
            {
              "code": "ঙ",
              "name": "2024-2025",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "actual": {
                  "batchLabel": "২০২৪-২০২৫ ব্যাচ-২/১, ২/২",
                  "count": 84,
                  "rate": 2000,
                  "amount": 168000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "revised": {
                  "batchLabel": "২০২৪-২০২৫ ব্যাচ-২/১, ২/২",
                  "count": 114,
                  "rate": 2000,
                  "amount": 228000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "proposed": {
                  "batchLabel": "২০২৫-২০২৬ ব্যাচ-১/১, ১/২",
                  "count": 102,
                  "rate": 2000,
                  "amount": 204000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                }
              }
            },
            {
              "code": "চ",
              "name": "2016-2017, 2017-2018, 2018-2019, 2019-2020",
              "periods": {
                "approved": {
                  "batchLabel": "অন্যান্য সেশনের আদায়",
                  "count": 30,
                  "rate": 5000,
                  "amount": 150000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "actual": {
                  "batchLabel": "অন্যান্য সেশনের আদায়",
                  "count": 47,
                  "rate": null,
                  "amount": 960000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "revised": {
                  "batchLabel": "অন্যান্য সেশনের আদায়",
                  "count": 47,
                  "rate": null,
                  "amount": 960000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "proposed": {
                  "batchLabel": "অন্যান্য সেশনের বকেয়া আদায়",
                  "count": 50,
                  "rate": 5000,
                  "amount": 250000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                }
              }
            }
          ]
        },
        {
          "code": "105",
          "name": "রেজিস্ট্রেশন ফিস",
          "showUniversityPayable": true,
          "lineItems": [
            {
              "name": "পিজিডি ইন আইটি (জন প্রতি ২০০০/- প্রতি টার্মে, টার্ম সংখ্যা -৩টি)",
              "periods": {
                "approved": {
                  "batchLabel": "৮ম ব্যাচের-২টি টার্ম (২৬ জন) ও ৯ম ব্যাচের ১টি টার্ম-৪০জন",
                  "count": 66,
                  "rate": 2000,
                  "amount": 132000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "actual": {
                  "batchLabel": "৮ম ব্যাচ",
                  "count": 31,
                  "rate": 2000,
                  "amount": 62000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "revised": {
                  "batchLabel": "৮ম ব্যাচ",
                  "count": 31,
                  "rate": 2000,
                  "amount": 62000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "proposed": {
                  "batchLabel": "৯ম ব্যাচের-২টি টার্ম (৪০ জন করে)",
                  "count": 80,
                  "rate": 2000,
                  "amount": 160000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                }
              }
            },
            {
              "name": "ডিসিএ (জন প্রতি ১০০০/- প্রতি টার্মে, টার্ম সংখ্যা -২টি)",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "count": 0,
                  "rate": 1000,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "actual": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "revised": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "proposed": {
                  "batchLabel": null,
                  "count": 0,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                }
              }
            }
          ]
        },
        {
          "code": "106",
          "name": "জরিমানা ও দণ্ড",
          "showUniversityPayable": true,
          "lineItems": [
            {
              "name": "জরিমানা ও দণ্ড",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 10000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "actual": {
                  "batchLabel": "এমআইটি, সফটওয়ার",
                  "count": null,
                  "rate": null,
                  "amount": 9500,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "revised": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 9500,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "proposed": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 10000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                }
              }
            }
          ]
        },
        {
          "code": "107",
          "name": "অন্যান্য ফিস",
          "showUniversityPayable": true,
          "lineItems": [
            {
              "name": "অন্যান্য ফিস",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 5000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "actual": {
                  "batchLabel": "গ্যালারী-১",
                  "count": null,
                  "rate": null,
                  "amount": 2500,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "revised": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 2500,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "proposed": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 5000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                }
              }
            }
          ]
        }
      ]
    },
    {
      "code": "201-300",
      "name": "মূলধনী আয়",
      "categories": [
        {
          "code": "201",
          "name": "ভাড়া আদায়",
          "showUniversityPayable": true,
          "lineItems": [
            {
              "code": "ক",
              "name": "নেস ক্যাফ",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "count": 0,
                  "rate": 1500,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "actual": {
                  "batchLabel": null,
                  "count": 0,
                  "rate": 0,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "revised": {
                  "batchLabel": null,
                  "count": 0,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "proposed": {
                  "batchLabel": null,
                  "count": 0,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                }
              }
            },
            {
              "code": "খ",
              "name": "ক্যাফেটেরিয়া",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "count": 12,
                  "rate": 8000,
                  "amount": 96000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 15.0
                },
                "actual": {
                  "batchLabel": "ক্যাফেটেরিয়া",
                  "count": null,
                  "rate": 0,
                  "amount": 24000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "revised": {
                  "batchLabel": null,
                  "count": 0,
                  "rate": 0,
                  "amount": 24000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 15.0
                },
                "proposed": {
                  "batchLabel": "ক্যাফেটেরিয়া",
                  "count": 12,
                  "rate": 5000,
                  "amount": 60000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 15.0
                }
              }
            }
          ],
          "detailLabels": {
            "count": "মাস",
            "rate": "মাসিক ভাড়ার পরিমাণ",
            "amount": "টাকার পরিমাণ"
          }
        },
        {
          "code": "202",
          "name": "আইআইসিটি-এর এফডিআর লব্ধ আয়",
          "showUniversityPayable": false,
          "lineItems": [
            {
              "name": "আইআইসিটি-এর এফডিআর লব্ধ আয়",
              "periods": {
                "approved": {
                  "batchLabel": "৪টি কোয়াটার*৭০০০০/-",
                  "count": null,
                  "rate": null,
                  "amount": 280000,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "actual": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 414673,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "revised": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 414673,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "proposed": {
                  "batchLabel": "৪টি কোয়াটার*৬০০০০/-",
                  "count": null,
                  "rate": null,
                  "amount": 240000,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                }
              }
            }
          ]
        },
        {
          "code": "203",
          "name": "ব্যাংক সুদ",
          "showUniversityPayable": false,
          "lineItems": [
            {
              "name": "ব্যাংক সুদ",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 60000,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "actual": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 24851,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "revised": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 24851,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "proposed": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 50000,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                }
              }
            }
          ]
        }
      ]
    },
    {
      "code": "301-400",
      "name": "অন্যান্য আয়",
      "categories": [
        {
          "code": "301",
          "name": "সার্টিফিকেট/মার্কসীট/প্রত্যয়ন পত্র প্রদান ফি",
          "showUniversityPayable": true,
          "lineItems": [
            {
              "name": "সার্টিফিকেট/মার্কসীট/প্রত্যয়ন পত্র প্রদান ফি",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 30000,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "actual": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 13750,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "revised": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 13750,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "proposed": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 20000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                }
              }
            }
          ]
        },
        {
          "code": "302",
          "name": "অন্যান্য আয়",
          "showUniversityPayable": true,
          "lineItems": [
            {
              "name": "অন্যান্য আয়",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 60000,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "actual": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 500,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                },
                "revised": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 500,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "proposed": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 20000,
                  "allocatedAmount": null,
                  "universityPayablePercent": 20.0
                }
              }
            }
          ]
        }
      ]
    },
    {
      "code": "401-500",
      "name": "বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল/অনুদান",
      "categories": [
        {
          "code": "401",
          "name": "বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল থেকে প্রাপ্ত অর্থ",
          "showUniversityPayable": false,
          "lineItems": [
            {
              "name": "বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল থেকে প্রাপ্ত অর্থ",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 8000000,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "actual": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 1500000,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "revised": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 1500000,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "proposed": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 6000000,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                }
              }
            }
          ]
        },
        {
          "code": "402",
          "name": "বিশ্বাবিদ্যালয় হতে অনুদান প্রাপ্তি (ফিল্ডওয়ার্ক ও শিক্ষাসফর)",
          "showUniversityPayable": false,
          "lineItems": [
            {
              "name": "বিশ্বাবিদ্যালয় হতে অনুদান প্রাপ্তি (ফিল্ডওয়ার্ক ও শিক্ষাসফর)",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 125000,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "actual": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 125000,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "revised": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 125000,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "proposed": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 125000,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                }
              }
            }
          ]
        },
        {
          "code": "403",
          "name": "বিশ্ববিদ্যালয় হতে খেলাধুলা সামগ্রী ক্রয় বাবদ রাজস্ব তহবিল থেকে প্রাপ্ত অর্থ",
          "showUniversityPayable": false,
          "lineItems": [
            {
              "name": "বিশ্ববিদ্যালয় হতে খেলাধুলা সামগ্রী ক্রয় বাবদ রাজস্ব তহবিল থেকে প্রাপ্ত অর্থ",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 25000,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "actual": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 25000,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "revised": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 25000,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "proposed": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 25000,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                }
              }
            }
          ]
        },
        {
          "code": "404",
          "name": "বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল সফটওয়ার ছাত্রদের ইন্টারশীপ",
          "showUniversityPayable": false,
          "lineItems": [
            {
              "name": "বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল সফটওয়ার ছাত্রদের ইন্টারশীপ",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "actual": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "revised": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "proposed": {
                  "batchLabel": "সফটওয়ার ছাত্রদের ইন্টারশীপ",
                  "count": null,
                  "rate": null,
                  "amount": 250000,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                }
              }
            }
          ]
        }
      ]
    },
    {
      "code": "501-600",
      "name": "বিবিধ প্রাপ্তি",
      "categories": [
        {
          "code": "501",
          "name": "অব্যবহৃত দ্রবাদি বিক্রয় আয়",
          "showUniversityPayable": false,
          "lineItems": [
            {
              "name": "অব্যবহৃত দ্রবাদি বিক্রয় আয়",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "actual": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "revised": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                },
                "proposed": {
                  "batchLabel": null,
                  "count": null,
                  "rate": null,
                  "amount": 20000,
                  "allocatedAmount": null,
                  "universityPayablePercent": null
                }
              }
            }
          ]
        }
      ]
    }
  ]
};

export const expense: ExpenseSectionBody = {
  "groups": [
    {
      "code": "ক",
      "name": "একাডেমিক ও রাজস্ব ব্যয়",
      "categories": [
        {
          "code": "3221101",
          "name": "ভর্তি পরীক্ষা ব্যয়",
          "lineItems": [
            {
              "code": "ক",
              "name": "পিজিডি (প্রশ্নপত্র প্রণয়ন. পরীক্ষন,পরিদর্শন, সহায়ক কর্মচারীর পারিতোষিক এবং অন্যান্য)",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": "৯ম",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 17500,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": "৮ম ব্যাচ",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": "৯ম",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 10500,
                  "allocatedAmount": null
                }
              }
            },
            {
              "code": "খ",
              "name": "ওয়েব ডেভেলপমেন্ট (প্রশ্নপত্র প্রণয়ন. পরীক্ষন,পরিদর্শন, সহায়ক কর্মচারীর পারিতোষিক এবং অন্যান্য)",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                }
              }
            },
            {
              "code": "গ",
              "name": "মাস্টার্স ইন আইটি(MIT)(প্রশ্নপত্র প্রণয়ন. পরীক্ষন,পরিদর্শন, সহায়ক কর্মচারীর পারিতোষিক এবং অন্যান্য)",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": "এমআইটি ৮ম ব্যাচ",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 45500,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 26950,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": "এমআইটি ৮ম ব্যাচ",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 26950,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": "এমআইটি ৯ম ব্যাচ",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 42000,
                  "allocatedAmount": null
                }
              }
            },
            {
              "code": "ঘ",
              "name": "ডিসিএ (প্রশ্নপত্র প্রণয়ন. পরীক্ষন,পরিদর্শন, সহায়ক কর্মচারীর পারিতোষিক এবং অন্যান্য)",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": "ডিসিএ ৩য় ব্যাচ",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": 0,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": "ডিসিএ ১ম ব্যাচ ও ২য় ব্যাচ",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": "ডিসিএ ৩য় ব্যাচ",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "3257102",
          "name": "শিক্ষকগণের পারিতোষিক (পরীক্ষক, প্রশিক্ষক ও শিক্ষক)",
          "lineItems": [
            {
              "code": "ক",
              "name": "পরীক্ষক ও প্রশিক্ষক (পিজিডি) পারিতোষিক",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": 36,
                  "unitLabel": null,
                  "rate": 10000,
                  "amount": 360000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": 3,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 360000,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": 3,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 360000,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": 36,
                  "unitLabel": null,
                  "rate": 10000,
                  "amount": 360000,
                  "allocatedAmount": null
                }
              }
            },
            {
              "name": "পরীক্ষক ও প্রশিক্ষক (MIT) পারিতোষিক",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": 3,
                  "unitLabel": null,
                  "rate": 300000,
                  "amount": 900000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": 4,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 1306000,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": 4,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 1306000,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": 3,
                  "unitLabel": null,
                  "rate": 300000,
                  "amount": 900000,
                  "allocatedAmount": null
                }
              }
            },
            {
              "code": "খ",
              "name": "পরীক্ষক ও প্রশিক্ষক (DCA)পারিতোষিক",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": 0,
                  "unitLabel": null,
                  "rate": 7000,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": 0,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                }
              }
            },
            {
              "name": "কো-অর্ডিনেটর পারিতোষিক(MIT)",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": 12,
                  "unitLabel": null,
                  "rate": 15000,
                  "amount": 180000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": 12,
                  "unitLabel": null,
                  "rate": 15000,
                  "amount": 180000,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": 12,
                  "unitLabel": null,
                  "rate": 15000,
                  "amount": 180000,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": 12,
                  "unitLabel": null,
                  "rate": 15000,
                  "amount": 180000,
                  "allocatedAmount": null
                }
              }
            },
            {
              "name": "পরীক্ষক ও প্রশিক্ষক (ওয়েব ডেভেলপমেন্ট) সম্মানী",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": 0,
                  "unitLabel": null,
                  "rate": 0,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": 0,
                  "unitLabel": null,
                  "rate": 0,
                  "amount": 0,
                  "allocatedAmount": null
                }
              }
            },
            {
              "code": "গ",
              "name": "ইনভিজিলেশন-১১টি, কো-অরডিনেশন-১জন ও টেবুলেটর-১জন (পিজিডি)পারিতোষিক",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": "ব্যাচ-১",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": 0,
                  "amount": 25000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 25000,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 25000,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": "ব্যাচ-১",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": 0,
                  "amount": 25000,
                  "allocatedAmount": null
                }
              }
            },
            {
              "code": "ঘ",
              "name": "কো-অরডিনেশন-১জন (ডিসিএ)",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": 0,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": 0,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                }
              }
            }
          ],
          "detailLabels": {
            "quantity": "ক্রেডিট/ক্লাস সংখ্যা/প্রতি সেমিস্টার/ প্রতি মাস",
            "rate": "ক্রেডিট/ক্লাস প্রতি/ প্রতি মাস টাকা/প্রতি সেমিস্টার/"
          }
        },
        {
          "code": "3221103",
          "name": "কর্মকর্তা/কর্মচারীদের পারিতোষিক/পারিশ্রমিক",
          "lineItems": [
            {
              "code": "ক",
              "name": "ল্যাবসহকারী (পিজিডি) পারিতোষিক",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": 3,
                  "unitLabel": null,
                  "rate": 23040,
                  "amount": 69120,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": 3,
                  "unitLabel": null,
                  "rate": 0,
                  "amount": 48000,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": 3,
                  "unitLabel": null,
                  "rate": 0,
                  "amount": 48000,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": 3,
                  "unitLabel": null,
                  "rate": 23040,
                  "amount": 69120,
                  "allocatedAmount": null
                }
              }
            },
            {
              "code": "খ",
              "name": "ল্যাবসহকারী (MIT) পারিতোষিক (৩জন)",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": 3,
                  "unitLabel": null,
                  "rate": 34560,
                  "amount": 103680,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": 3,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 96000,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": 3,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 96000,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": 3,
                  "unitLabel": null,
                  "rate": 34560,
                  "amount": 103680,
                  "allocatedAmount": null
                }
              }
            },
            {
              "code": "গ",
              "name": "ল্যাবসহকারী (ডিসিএ) পারিতোষিক",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": 0,
                  "unitLabel": null,
                  "rate": 17280,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": 0,
                  "unitLabel": null,
                  "rate": 17280,
                  "amount": 0,
                  "allocatedAmount": null
                }
              }
            }
          ],
          "detailLabels": {
            "quantity": "প্রতি সেমিস্টার/ প্রতি মাস",
            "rate": "প্রতি সেমিস্টার/ প্রতি মাস টাকা/"
          }
        },
        {
          "code": "3111104",
          "name": "দায়িত্ব ভাতা",
          "lineItems": [
            {
              "code": "ক",
              "name": "কর্মকর্তা/কর্মচারী (৫জন)",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": 12,
                  "unitLabel": null,
                  "rate": 14000,
                  "amount": 168000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": 12,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 127000,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": 12,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 127000,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": 12,
                  "unitLabel": null,
                  "rate": 14000,
                  "amount": 168000,
                  "allocatedAmount": null
                }
              }
            }
          ],
          "detailLabels": {
            "quantity": "প্রতি মাস",
            "rate": "প্রতি মাস (টাকা)"
          }
        },
        {
          "code": "3244105",
          "name": "ভ্রমণ ও ভ্রমণ ভাতা খরচ",
          "lineItems": [
            {
              "code": "ক",
              "name": "বহি: পরীক্ষক",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 30000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 16112,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 16112,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 30000,
                  "allocatedAmount": null
                }
              }
            },
            {
              "code": "খ",
              "name": "অন্যান্য",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 20000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 30000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "3221106",
          "name": "বিজ্ঞাপন ও প্রচার-প্রসার",
          "lineItems": [
            {
              "name": "বিজ্ঞাপন ও প্রচার-প্রসার",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": "এমআইটি ৮ম ব্যাচ ও পিজিডি-৯ম ব্যাচ ফেসবুক বুষ্ট পো: সহ",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 100000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": "এমআইটি ৭ম ব্যাচ, পিজিডি ৮ম ব্যাচ,IICT publicity",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 220808,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": "এমআইটি ৭ম ব্যাচ, পিজিডি ৮ম ব্যাচ,IICT publicity",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 220808,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": "এমআইটি ৯ম ব্যাচ ফেসবুক বুষ্ট পো: সহ",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 100000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "3255107",
          "name": "ষ্টেশনারী সামগ্রী",
          "remarks": "dcpm50k",
          "lineItems": [
            {
              "name": "ষ্টেশনারী সামগ্রী",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 50000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 47236,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 47236,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 50000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "3255108",
          "name": "মুদ্রণ ও বাধাই",
          "remarks": "dcpm30k",
          "lineItems": [
            {
              "name": "মুদ্রণ ও বাধাই",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 30000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": "এমআইটি ৭ম ব্যাচ, পিজিডি ৮ম ব্যাচ আইডি কার্ড",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 47457,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": "এমআইটি ৭ম ব্যাচ, পিজিডি ৮ম ব্যাচ আইডি কার্ড",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 47457,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 30000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "3258109",
          "name": "মেরামত ও রক্ষনাবেক্ষন",
          "remarks": "এসি ও ফটোকপিয়ার মেইনটেনেন্স ব্যয় ধরা হয়েছে",
          "lineItems": [
            {
              "code": "3258109.1",
              "name": "কম্পিউটার ও নেটওয়ার্কিং ইকুইপমেন্টস",
              "fundingSource": "Own Fund",
              "remarks": "dcpm-50 & Rfq-50k",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 100000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": "পাওয়ার সাপলাই",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 30500,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": "পাওয়ার সাপলাই",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 30500,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 150000,
                  "allocatedAmount": null
                }
              }
            },
            {
              "code": "3258109.2",
              "name": "ইলেকট্রিক ও ইলেকট্রনিক্স ইকুইপমেন্টস",
              "fundingSource": "Own Fund",
              "remarks": "dcpm-25 & Rfq-75k",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 100000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": "এসি রিপিয়ারিং",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 394492,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": "এসি রিপিয়ারিং",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 494492,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 80000,
                  "allocatedAmount": null
                }
              }
            },
            {
              "code": "3258109.3",
              "name": "অফিস ইকুইপমেন্টস",
              "fundingSource": "Own Fund",
              "remarks": "dcpm50k",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 50000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": "ফটোকপিয়ার,কালার প্রিন্টার",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 61710,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": "ফটোকপিয়ার,কালার প্রিন্টার",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 61710,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 70000,
                  "allocatedAmount": null
                }
              }
            },
            {
              "code": "3258109.4",
              "name": "অন্যান্য (সিসি টিভি, সেনেটারি, লাইব্রেরীর গ্লাস পুটিং ইত্যাদি )",
              "fundingSource": "Own Fund",
              "remarks": "dcpm-25 & Rfq-50k",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 75000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": "ক্যাফেটেরিয়ার চুলা রিপিয়ার",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 105757,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": "ক্যাফেটেরিয়ার চুলা রিপিয়ার",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 105757,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 100000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "3258110",
          "name": "ক্রয় ও রক্ষনাবেক্ষন (কেন্দ্রীয় রাজস্ব তহবিল)",
          "lineItems": [
            {
              "name": "ক্রয় ও রক্ষনাবেক্ষন (কেন্দ্রীয় রাজস্ব তহবিল)",
              "fundingSource": "Central Revenue Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "4113111",
          "name": "ওয়েব এন্ড সফটওয়ার ডেভেলপমেন্ট/ সার্ভিস সাবস্ক্রিপশন ব্যয়",
          "lineItems": [
            {
              "code": "ক",
              "name": "হিসাবরক্ষণ ও ষ্টোর সফটওয়ার",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": "IICT Automation",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 400000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": "IICT Automation",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 400000,
                  "allocatedAmount": null
                }
              }
            },
            {
              "code": "খ",
              "name": "Learning Management System(LMS)",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "3211112",
          "name": "আপ্যায়ন(বোর্ড সভা ৪*৬০০০/-, এফসি সভা ৪*৩০০০/-, এসি সভা ৪*৫০০০ এবং অন্যান্য সভা-১৪০০০/- (বিজি, এফসি, এসি টেক এবং অফিস ইত্যাদি সভার জন্য)",
          "lineItems": [
            {
              "name": "আপ্যায়ন(বোর্ড সভা ৪*৬০০০/-, এফসি সভা ৪*৩০০০/-, এসি সভা ৪*৫০০০ এবং অন্যান্য সভা-১৪০০০/- (বিজি, এফসি, এসি টেক এবং অফিস ইত্যাদি সভার জন্য)",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 50000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": "(বোর্ড সভা ১, এফসি সভা ১, এসি সভা ২ এবং অন্যান্য সভা-১)",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 50390,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 50390,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 70000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "3257113",
          "name": "সিটিং ভাতা/সম্মানী(বোর্ড সভা ৪*২৮০০০/-, এফসি সভা ৪*১০৫০০, দরপত্র মূল্যায়ন সভা-৪*২৪০০)",
          "lineItems": [
            {
              "name": "সিটিং ভাতা/সম্মানী(বোর্ড সভা ৪*২৮০০০/-, এফসি সভা ৪*১০৫০০, দরপত্র মূল্যায়ন সভা-৪*২৪০০)",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": "সিটিং ভাতা/সম্মানী(বোর্ড সভা ৪*৩৭০০০/-, এফসি সভা ৪*১৫৫০০, দরপত্র মূল্যায়ন সভা-৪*২৪০০)",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 219600,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": "বোর্ড সভা ২, এফসি সভা ৩, টেক-২",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 119500,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 119500,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": "সিটিং ভাতা/সম্মানী(বোর্ড সভা ৪*৩৭০০০/-, এফসি সভা ৪*১৫৫০০, দরপত্র মূল্যায়ন সভা-৪*৪০০০)",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 226000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "3221114",
          "name": "অনুদান ব্যয়(Co-curriculum and Extra curriculum)",
          "lineItems": [
            {
              "name": "অনুদান ব্যয়(Co-curriculum and Extra curriculum)",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 100000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 43330,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 43330,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 150000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "3211115",
          "name": "অন্যান্য ব্যয় (সীল, সার্টিফিকেট লিখা ইত্যাদি)",
          "remarks": "dcpm50k",
          "lineItems": [
            {
              "name": "অন্যান্য ব্যয় (সীল, সার্টিফিকেট লিখা ইত্যাদি)",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 50000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 43560,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 43560,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 100000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "3221116",
          "name": "পরীক্ষা ব্যয় (মডারেশন ও পরীক্ষা গ্রহণ-পিজিডি, এমআইটি, সফটওয়ার ইঞ্জি: এবং ওয়েব ডেভলোপমেন্ট)",
          "lineItems": [
            {
              "name": "পরীক্ষা ব্যয় (মডারেশন ও পরীক্ষা গ্রহণ-পিজিডি, এমআইটি, সফটওয়ার ইঞ্জি: এবং ওয়েব ডেভলোপমেন্ট)",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 45000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": "এমআইটি ও সফটওয়ার এর সেমিস্টার ফাইনাল পরীক্ষা ও মডারেশন",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 82341,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": "এমআইটি ও সফটওয়ার এর সেমিস্টার ফাইনাল পরীক্ষা ও মডারেশন",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 82341,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": "প্রতি পরীক্ষা কমিটি ১২০০০/=*১৩টি কমিটি",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 156000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "3211117",
          "name": "টেলিফোন/ফ্যাক্স/ ইন্টারনেট ব্যয়",
          "lineItems": [
            {
              "name": "টেলিফোন/ফ্যাক্স/ ইন্টারনেট ব্যয়",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "3211118",
          "name": "সেমিনার ও কনফারেন্স ব্যয়",
          "lineItems": [
            {
              "name": "সেমিনার ও কনফারেন্স ব্যয়",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 50000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 150000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "3821119",
          "name": "বৃত্তি ব্যয়",
          "lineItems": [
            {
              "name": "বৃত্তি ব্যয়",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "3631120",
          "name": "গবেষনা ব্যয় ও অ্যাওয়ার্ড অনুদান",
          "lineItems": [
            {
              "name": "গবেষনা ব্যয় ও অ্যাওয়ার্ড অনুদান",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 25000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 25000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "3257121",
          "name": "অনুষ্ঠান/উৎসবাদি ব্যয় (এমআইটি, সফটওয়ার, পিজিডি এবং অন্যান্য)",
          "lineItems": [
            {
              "name": "অনুষ্ঠান/উৎসবাদি ব্যয় (এমআইটি, সফটওয়ার, পিজিডি এবং অন্যান্য)",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 70000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 82217,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 82217,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 70000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "3221122",
          "name": "ফিল্ডওয়ার্ক ও শিক্ষা সফর(কেন্দ্রীয় রাজস্ব তহবিল)",
          "lineItems": [
            {
              "name": "ফিল্ডওয়ার্ক ও শিক্ষা সফর(কেন্দ্রীয় রাজস্ব তহবিল)",
              "fundingSource": "Central Revenue Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 125000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 150000,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 150000,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 125000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "3221123",
          "name": "খেলাধুলা সামগ্রী ক্রয়(কেন্দ্রীয় রাজস্ব তহবিল)",
          "remarks": "dcpm",
          "lineItems": [
            {
              "name": "খেলাধুলা সামগ্রী ক্রয়(কেন্দ্রীয় রাজস্ব তহবিল)",
              "fundingSource": "Central Revenue Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 25000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 25000,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 25000,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 25000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "3221124",
          "name": "বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল সফটওয়ার ছাত্রদের ইন্টারশীপ",
          "lineItems": [
            {
              "name": "বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল সফটওয়ার ছাত্রদের ইন্টারশীপ",
              "fundingSource": "Central Revenue Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": "সফটওয়ার ছাত্রদের ইন্টারশীপ",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 250000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "3221125",
          "name": "ব্যবস্থাপনা ব্যয়",
          "lineItems": [
            {
              "name": "ব্যবস্থাপনা ব্যয়",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": "আইআইসিটি'র সৌন্দর্যবর্ধন করা",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 50000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        }
      ]
    },
    {
      "code": "খ",
      "name": "মূলধনী ব্যয়",
      "categories": [
        {
          "code": "4112201",
          "name": "আসবাবপত্র ও ফিক্সচার",
          "lineItems": [
            {
              "name": "আসবাবপত্র ও ফিক্সচার",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 100000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 100000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "4112202",
          "name": "আসবাবপত্র ও ফিক্সচার (কেন্দ্রীয় রাজস্ব তহবিল )",
          "remarks": "পুরাতন ল্যাবগুলোয় পিসি পুন:স্থাপন করার জন্য ব্যয় ধরা হয়েছে ও নতুন ল্যাবের জন্য পিসি ক্রয়",
          "lineItems": [
            {
              "name": "আসবাবপত্র ও ফিক্সচার (কেন্দ্রীয় রাজস্ব তহবিল )",
              "fundingSource": "Central Revenue Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "4112203",
          "name": "অফিস ইকুইপমেন্টস (ডিসপ্লে বোর্ড, নোটিশ বোর্ড, ফাইল কেবিনেট, ফটোকপিয়ার, প্রিন্টার ইত্যাদি)",
          "remarks": "rfq-50k",
          "lineItems": [
            {
              "name": "অফিস ইকুইপমেন্টস (ডিসপ্লে বোর্ড, নোটিশ বোর্ড, ফাইল কেবিনেট, ফটোকপিয়ার, প্রিন্টার ইত্যাদি)",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 50000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 50000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "4112204",
          "name": "কম্পিউটার ও কম্পিউটার উপকরণ (কেন্দ্রীয় রাজস্ব তহবিল )",
          "lineItems": [
            {
              "name": "কম্পিউটার ও কম্পিউটার উপকরণ (কেন্দ্রীয় রাজস্ব তহবিল )",
              "fundingSource": "Central Revenue Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 7000000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 1400000,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 1400000,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 5900000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "4112205",
          "name": "কম্পিউটার ও কম্পিউটার উপকরণ",
          "remarks": "Dcpm50k rfq-250000",
          "lineItems": [
            {
              "code": "ক",
              "name": "কম্পিউটার (এআই ল্যাব)",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 499200,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 499200,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": "(এআই ল্যাব)",
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 1000000,
                  "allocatedAmount": null
                }
              }
            },
            {
              "code": "খ",
              "name": "কম্পিউটার উপকরণ (পেন ড্রাইভ, হার্ড ডিক্স, মাদার বোর্ড, র‍্যাম, মনিটর ইত্যাদি)",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 300000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 122100,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 122100,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 300000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "4112206",
          "name": "মেশিনারিজ এন্ড ইনিস্ট্রুমেন্ট",
          "lineItems": [
            {
              "name": "মেশিনারিজ এন্ড ইনিস্ট্রুমেন্ট",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "4112207",
          "name": "ল্যাবরেটরী ইকুইপমেন্ট (কেন্দ্রীয় রাজস্ব তহবিল)",
          "remarks": "দুটি নতুন ল্যাব স্থাপন",
          "lineItems": [
            {
              "name": "ল্যাবরেটরী ইকুইপমেন্ট (কেন্দ্রীয় রাজস্ব তহবিল)",
              "fundingSource": "Central Revenue Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 1000000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 100000,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 100000,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 100000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "4112208",
          "name": "ল্যাবরেটরী ইকুইপমেন্ট",
          "remarks": "dcpm-25, Rfq (goods+works)-375k",
          "lineItems": [
            {
              "code": "ক",
              "name": "নেটওয়ার্কিং সুইচ, হাব, রাউটার, নেটওয়ার্কিং কেবল, মডিউলার ও অন্যান্য অ্যাকসেসরিজ",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 400000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 200000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "4112209",
          "name": "ইলেকট্রিকাল ইকুইপমেন্ট (কেন্দ্রীয় রাজস্ব তহবিল)",
          "lineItems": [
            {
              "name": "ইলেকট্রিকাল ইকুইপমেন্ট (কেন্দ্রীয় রাজস্ব তহবিল)",
              "fundingSource": "Central Revenue Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "4112210",
          "name": "ইলেকট্রিকাল ইকুইপমেন্ট",
          "remarks": "dcpm-25, Rfq (goods+works)-375k",
          "lineItems": [
            {
              "code": "ক",
              "name": "স্পিল্ট টাইপ এসি",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 0,
                  "allocatedAmount": null
                }
              }
            },
            {
              "code": "খ",
              "name": "ইউপিএস, মাল্টি প্লাগ, বাল্ব, ও অন্যান্য অ্যাকসেসরিজ",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 400000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 23078,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 23078,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 200000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "4112211",
          "name": "অন্যান্য সম্পদ ক্রয়",
          "remarks": "dcpm-25,",
          "lineItems": [
            {
              "code": "ক",
              "name": "অন্যান্য সামগ্রী",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 25000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 11655,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 11655,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 50000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        }
      ]
    },
    {
      "code": "গ",
      "name": "অন্যান্য ব্যয়",
      "categories": [
        {
          "code": "3000301",
          "name": "আইআইসিটি কর্তৃক আয়ের ২০% বিশ্ববিদ্যালয়ে পরিশোধ যোগ্য",
          "remarks": "প্রকৃত আয়ের উপর কম/বেশি হবে।",
          "lineItems": [
            {
              "name": "আইআইসিটি কর্তৃক আয়ের ২০% বিশ্ববিদ্যালয়ে পরিশোধ যোগ্য",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 981400,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 838850,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 838850,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 1106600,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "3221302",
          "name": "ব্যাংক চার্জ",
          "lineItems": [
            {
              "name": "ব্যাংক চার্জ",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 20000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 6326,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 6326,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 20000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        },
        {
          "code": "3221303",
          "name": "কনটিজেন্সি ব্যয়",
          "lineItems": [
            {
              "name": "কনটিজেন্সি ব্যয়",
              "fundingSource": "Own Fund",
              "periods": {
                "approved": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 50000,
                  "allocatedAmount": null
                },
                "actual": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 10000,
                  "allocatedAmount": null
                },
                "revised": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 10000,
                  "allocatedAmount": null
                },
                "proposed": {
                  "batchLabel": null,
                  "quantity": null,
                  "unitLabel": null,
                  "rate": null,
                  "amount": 50000,
                  "allocatedAmount": null
                }
              }
            }
          ]
        }
      ]
    }
  ]
};
