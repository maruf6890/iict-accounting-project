# Budget group dictionary (Income & Expenditure)

Generated from the IICT budget workbook data (`backend/src/db/sample-data/iict-budget-2026-27.ts`). Structure is **group › category › line item › four period cells** (Approved, Actual, Revised, Proposed).

## How to read this

- **Code** — the head code shown in the workbook. Income groups carry a range (e.g. `101-200`); expense groups are lettered ক, খ, গ in the workbook (the categories under them carry the numeric codes, e.g. 3221101).
- **Custom header** — "—" means the category uses the standard column headings. Otherwise the listed sub-column headings replace the defaults (set per category as *detail labels*).
- **Always filled** — present in every line item of the category (every period). Treat as required for that category.
- **Sometimes filled** — used by some line items/periods only; keep optional.
- **Never used** — not needed for that category; the form can hide it.

## Minimum required for any line item

The API requires only a **name** on groups, categories and line items. A period cell needs just an **amount** (defaults to 0). Everything else is optional:

| Level | Required | Optional |
|---|---|---|
| Group | name | code, Bangla name |
| Category | name | code, Bangla name, custom header labels, remarks (expense), "show university payable" (income) |
| Income line item | name; amount per period | item code, batch label, count, rate, allocated amount, university payable % |
| Expense line item | name; amount per period; funding source (defaults to *Own Fund*) | item code, remarks, batch label, quantity, unit, rate, allocated amount |

**Never used anywhere in the workbook** (safe to drop from the form): Allocated amount (income and expense), Unit (expense), line-item Remarks on income, and Quantity/Rate outside the few expense categories marked above.

## Income

### Group 101-200 — ছাত্র-ছাত্রীদের নিকট থেকে ফিস

| Code | Category | Custom header (detail labels) | Univ. payable % column | Line items | Always filled | Sometimes filled | Never used |
|---|---|---|---|---|---|---|---|
| 101 | ভর্তি আবেদন ফি | — | Yes | 4 | Batch, Amount, Item code | Count, Rate, Univ. % | Allocated |
| 102 | ভর্তি/পুন: ভর্তি ফি/কোর্স ফি | — | Yes | 5 | Amount, Item code | Batch, Count, Rate, Univ. % | Allocated |
| 103 | স্নাতক (অনার্স) এর বিভাগীয় ভর্তি ফি | — | No | 1 | Batch, Count, Rate, Amount, Item code | — | Allocated, Univ. % |
| 104 | স্নাতক (অনার্স) এর রিসোর্স ফি | — | Yes | 6 | Amount, Item code | Batch, Count, Rate, Univ. % | Allocated |
| 105 | রেজিস্ট্রেশন ফিস | — | Yes | 2 | Amount | Batch, Count, Rate, Univ. % | Allocated, Item code |
| 106 | জরিমানা ও দণ্ড | — | Yes | 1 | Amount, Univ. % | Batch | Count, Rate, Allocated, Item code |
| 107 | অন্যান্য ফিস | — | Yes | 1 | Amount, Univ. % | Batch | Count, Rate, Allocated, Item code |

### Group 201-300 — মূলধনী আয়

| Code | Category | Custom header (detail labels) | Univ. payable % column | Line items | Always filled | Sometimes filled | Never used |
|---|---|---|---|---|---|---|---|
| 201 | ভাড়া আদায় | Count → "মাস"<br>Rate → "মাসিক ভাড়ার পরিমাণ"<br>Amount → "টাকার পরিমাণ" | Yes | 2 | Amount, Item code | Batch, Count, Rate, Univ. % | Allocated |
| 202 | আইআইসিটি-এর এফডিআর লব্ধ আয় | — | No | 1 | Amount | Batch | Count, Rate, Allocated, Univ. %, Item code |
| 203 | ব্যাংক সুদ | — | No | 1 | Amount | — | Batch, Count, Rate, Allocated, Univ. %, Item code |

### Group 301-400 — অন্যান্য আয়

| Code | Category | Custom header (detail labels) | Univ. payable % column | Line items | Always filled | Sometimes filled | Never used |
|---|---|---|---|---|---|---|---|
| 301 | সার্টিফিকেট/মার্কসীট/প্রত্যয়ন পত্র প্রদান ফি | — | Yes | 1 | Amount | Univ. % | Batch, Count, Rate, Allocated, Item code |
| 302 | অন্যান্য আয় | — | Yes | 1 | Amount | Univ. % | Batch, Count, Rate, Allocated, Item code |

### Group 401-500 — বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল/অনুদান

| Code | Category | Custom header (detail labels) | Univ. payable % column | Line items | Always filled | Sometimes filled | Never used |
|---|---|---|---|---|---|---|---|
| 401 | বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল থেকে প্রাপ্ত অর্থ | — | No | 1 | Amount | — | Batch, Count, Rate, Allocated, Univ. %, Item code |
| 402 | বিশ্বাবিদ্যালয় হতে অনুদান প্রাপ্তি (ফিল্ডওয়ার্ক ও শিক্ষাসফর) | — | No | 1 | Amount | — | Batch, Count, Rate, Allocated, Univ. %, Item code |
| 403 | বিশ্ববিদ্যালয় হতে খেলাধুলা সামগ্রী ক্রয় বাবদ রাজস্ব তহবিল থেকে প্রাপ্ত অর্থ | — | No | 1 | Amount | — | Batch, Count, Rate, Allocated, Univ. %, Item code |
| 404 | বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল সফটওয়ার ছাত্রদের ইন্টারশীপ | — | No | 1 | Amount | Batch | Count, Rate, Allocated, Univ. %, Item code |

### Group 501-600 — বিবিধ প্রাপ্তি

| Code | Category | Custom header (detail labels) | Univ. payable % column | Line items | Always filled | Sometimes filled | Never used |
|---|---|---|---|---|---|---|---|
| 501 | অব্যবহৃত দ্রবাদি বিক্রয় আয় | — | No | 1 | Amount | — | Batch, Count, Rate, Allocated, Univ. %, Item code |

## Expenditure

### Group ক — একাডেমিক ও রাজস্ব ব্যয়

| Code | Category | Custom header (detail labels) | Line items | Always filled | Sometimes filled | Never used |
|---|---|---|---|---|---|---|
| 3221101 | ভর্তি পরীক্ষা ব্যয় | — | 4 | Amount, Item code, Funding | Batch, Quantity | Unit, Rate, Allocated, Remarks |
| 3257102 | শিক্ষকগণের পারিতোষিক (পরীক্ষক, প্রশিক্ষক ও শিক্ষক) | Quantity → "ক্রেডিট/ক্লাস সংখ্যা/প্রতি সেমিস্টার/ প্রতি মাস"<br>Rate → "ক্রেডিট/ক্লাস প্রতি/ প্রতি মাস টাকা/প্রতি সেমিস্টার/" | 7 | Amount, Funding | Batch, Quantity, Rate, Item code | Unit, Allocated, Remarks |
| 3221103 | কর্মকর্তা/কর্মচারীদের পারিতোষিক/পারিশ্রমিক | Quantity → "প্রতি সেমিস্টার/ প্রতি মাস"<br>Rate → "প্রতি সেমিস্টার/ প্রতি মাস টাকা/" | 3 | Amount, Item code, Funding | Quantity, Rate | Batch, Unit, Allocated, Remarks |
| 3111104 | দায়িত্ব ভাতা | Quantity → "প্রতি মাস"<br>Rate → "প্রতি মাস (টাকা)" | 1 | Quantity, Amount, Item code, Funding | Rate | Batch, Unit, Allocated, Remarks |
| 3244105 | ভ্রমণ ও ভ্রমণ ভাতা খরচ | — | 2 | Amount, Item code, Funding | — | Batch, Quantity, Unit, Rate, Allocated, Remarks |
| 3221106 | বিজ্ঞাপন ও প্রচার-প্রসার | — | 1 | Batch, Amount, Funding | — | Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 3255107 | ষ্টেশনারী সামগ্রী | — | 1 | Amount, Funding | Category remarks | Batch, Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 3255108 | মুদ্রণ ও বাধাই | — | 1 | Amount, Funding | Batch, Category remarks | Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 3258109 | মেরামত ও রক্ষনাবেক্ষন | — | 4 | Amount, Item code, Remarks, Funding | Batch, Category remarks | Quantity, Unit, Rate, Allocated |
| 3258110 | ক্রয় ও রক্ষনাবেক্ষন (কেন্দ্রীয় রাজস্ব তহবিল) | — | 1 | Amount, Funding | — | Batch, Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 4113111 | ওয়েব এন্ড সফটওয়ার ডেভেলপমেন্ট/ সার্ভিস সাবস্ক্রিপশন ব্যয় | — | 2 | Amount, Item code, Funding | Batch | Quantity, Unit, Rate, Allocated, Remarks |
| 3211112 | আপ্যায়ন(বোর্ড সভা ৪*৬০০০/-, এফসি সভা ৪*৩০০০/-, এসি সভা ৪*৫০০০ এবং অন্যান্য সভা-১৪০০০/- (বিজি, এফসি, এসি টেক এবং অফিস ইত্যাদি সভার জন্য) | — | 1 | Amount, Funding | Batch | Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 3257113 | সিটিং ভাতা/সম্মানী(বোর্ড সভা ৪*২৮০০০/-, এফসি সভা ৪*১০৫০০, দরপত্র মূল্যায়ন সভা-৪*২৪০০) | — | 1 | Amount, Funding | Batch | Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 3221114 | অনুদান ব্যয়(Co-curriculum and Extra curriculum) | — | 1 | Amount, Funding | — | Batch, Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 3211115 | অন্যান্য ব্যয় (সীল, সার্টিফিকেট লিখা ইত্যাদি) | — | 1 | Amount, Funding | Category remarks | Batch, Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 3221116 | পরীক্ষা ব্যয় (মডারেশন ও পরীক্ষা গ্রহণ-পিজিডি, এমআইটি, সফটওয়ার ইঞ্জি: এবং ওয়েব ডেভলোপমেন্ট) | — | 1 | Amount, Funding | Batch | Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 3211117 | টেলিফোন/ফ্যাক্স/ ইন্টারনেট ব্যয় | — | 1 | Amount, Funding | — | Batch, Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 3211118 | সেমিনার ও কনফারেন্স ব্যয় | — | 1 | Amount, Funding | — | Batch, Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 3821119 | বৃত্তি ব্যয় | — | 1 | Amount, Funding | — | Batch, Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 3631120 | গবেষনা ব্যয় ও অ্যাওয়ার্ড অনুদান | — | 1 | Amount, Funding | — | Batch, Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 3257121 | অনুষ্ঠান/উৎসবাদি ব্যয় (এমআইটি, সফটওয়ার, পিজিডি এবং অন্যান্য) | — | 1 | Amount, Funding | — | Batch, Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 3221122 | ফিল্ডওয়ার্ক ও শিক্ষা সফর(কেন্দ্রীয় রাজস্ব তহবিল) | — | 1 | Amount, Funding | — | Batch, Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 3221123 | খেলাধুলা সামগ্রী ক্রয়(কেন্দ্রীয় রাজস্ব তহবিল) | — | 1 | Amount, Funding | Category remarks | Batch, Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 3221124 | বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল সফটওয়ার ছাত্রদের ইন্টারশীপ | — | 1 | Amount, Funding | Batch | Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 3221125 | ব্যবস্থাপনা ব্যয় | — | 1 | Amount, Funding | Batch | Quantity, Unit, Rate, Allocated, Item code, Remarks |

### Group খ — মূলধনী ব্যয়

| Code | Category | Custom header (detail labels) | Line items | Always filled | Sometimes filled | Never used |
|---|---|---|---|---|---|---|
| 4112201 | আসবাবপত্র ও ফিক্সচার | — | 1 | Amount, Funding | — | Batch, Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 4112202 | আসবাবপত্র ও ফিক্সচার (কেন্দ্রীয় রাজস্ব তহবিল ) | — | 1 | Amount, Funding | Category remarks | Batch, Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 4112203 | অফিস ইকুইপমেন্টস (ডিসপ্লে বোর্ড, নোটিশ বোর্ড, ফাইল কেবিনেট, ফটোকপিয়ার, প্রিন্টার ইত্যাদি) | — | 1 | Amount, Funding | Category remarks | Batch, Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 4112204 | কম্পিউটার ও কম্পিউটার উপকরণ (কেন্দ্রীয় রাজস্ব তহবিল ) | — | 1 | Amount, Funding | — | Batch, Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 4112205 | কম্পিউটার ও কম্পিউটার উপকরণ | — | 2 | Amount, Item code, Funding | Batch, Category remarks | Quantity, Unit, Rate, Allocated, Remarks |
| 4112206 | মেশিনারিজ এন্ড ইনিস্ট্রুমেন্ট | — | 1 | Amount, Funding | — | Batch, Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 4112207 | ল্যাবরেটরী ইকুইপমেন্ট (কেন্দ্রীয় রাজস্ব তহবিল) | — | 1 | Amount, Funding | Category remarks | Batch, Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 4112208 | ল্যাবরেটরী ইকুইপমেন্ট | — | 1 | Amount, Item code, Funding | Category remarks | Batch, Quantity, Unit, Rate, Allocated, Remarks |
| 4112209 | ইলেকট্রিকাল ইকুইপমেন্ট (কেন্দ্রীয় রাজস্ব তহবিল) | — | 1 | Amount, Funding | — | Batch, Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 4112210 | ইলেকট্রিকাল ইকুইপমেন্ট | — | 2 | Amount, Item code, Funding | Category remarks | Batch, Quantity, Unit, Rate, Allocated, Remarks |
| 4112211 | অন্যান্য সম্পদ ক্রয় | — | 1 | Amount, Item code, Funding | Category remarks | Batch, Quantity, Unit, Rate, Allocated, Remarks |

### Group গ — অন্যান্য ব্যয়

| Code | Category | Custom header (detail labels) | Line items | Always filled | Sometimes filled | Never used |
|---|---|---|---|---|---|---|
| 3000301 | আইআইসিটি কর্তৃক আয়ের ২০% বিশ্ববিদ্যালয়ে পরিশোধ যোগ্য | — | 1 | Amount, Funding | Category remarks | Batch, Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 3221302 | ব্যাংক চার্জ | — | 1 | Amount, Funding | — | Batch, Quantity, Unit, Rate, Allocated, Item code, Remarks |
| 3221303 | কনটিজেন্সি ব্যয় | — | 1 | Amount, Funding | — | Batch, Quantity, Unit, Rate, Allocated, Item code, Remarks |

