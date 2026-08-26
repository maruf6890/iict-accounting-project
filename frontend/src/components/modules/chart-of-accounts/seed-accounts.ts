import { AccountNode } from "./types";

// Generated from the uploaded income_expenditure_heads.json (IICT GL Index).
// 6 top-level groups (Income, Liabilities, Expenditure, Capital Expenditure,
// Other Miscellaneous Expenditure, Current Assets), with Capital Expenditure
// containing one nested subgroup (Fixed Assets) — everything else is a
// two-level group -> leaf-account structure.
export const seedAccounts: AccountNode[] = [
  {
    "id": "grp-income",
    "code": null,
    "nameEn": "Income",
    "nameBn": "আয়",
    "type": "income",
    "parentId": null,
    "pageRange": null,
    "sortOrder": 1
  },
  {
    "id": "income-1",
    "code": "101",
    "nameEn": "Admission Test Fees",
    "nameBn": "ভর্তি পরীক্ষার ফি",
    "type": "income",
    "parentId": "grp-income",
    "pageRange": "01-08",
    "sortOrder": 2
  },
  {
    "id": "income-2",
    "code": "102",
    "nameEn": "Admission/Re-admission/Course Fees",
    "nameBn": "ভর্তি/পুনঃ ভর্তি ফি/কোর্স ফি",
    "type": "income",
    "parentId": "grp-income",
    "pageRange": "09-22",
    "sortOrder": 3
  },
  {
    "id": "income-3",
    "code": "103",
    "nameEn": "Departmental Admission Fees",
    "nameBn": "বিভাগীয় ভর্তি ফি",
    "type": "income",
    "parentId": "grp-income",
    "pageRange": "23-25",
    "sortOrder": 4
  },
  {
    "id": "income-4",
    "code": "104",
    "nameEn": "Tuition/Resource Fees",
    "nameBn": "টিউশন/রিসোর্স ফি",
    "type": "income",
    "parentId": "grp-income",
    "pageRange": "26-35",
    "sortOrder": 5
  },
  {
    "id": "income-5",
    "code": "105",
    "nameEn": "Registration Fees",
    "nameBn": "রেজিস্ট্রেশন ফিস",
    "type": "income",
    "parentId": "grp-income",
    "pageRange": "36-41",
    "sortOrder": 6
  },
  {
    "id": "income-6",
    "code": "106",
    "nameEn": "Fine & Penalties",
    "nameBn": "জরিমানা ও দণ্ড",
    "type": "income",
    "parentId": "grp-income",
    "pageRange": "42-44",
    "sortOrder": 7
  },
  {
    "id": "income-7",
    "code": "107",
    "nameEn": "Others Fees",
    "nameBn": "অন্যান্য ফিস",
    "type": "income",
    "parentId": "grp-income",
    "pageRange": "45-47",
    "sortOrder": 8
  },
  {
    "id": "income-8",
    "code": "201",
    "nameEn": "Income from Rent",
    "nameBn": "ভাড়া বাবদ আয়",
    "type": "income",
    "parentId": "grp-income",
    "pageRange": "48-50",
    "sortOrder": 9
  },
  {
    "id": "income-9",
    "code": "202",
    "nameEn": "Income from IICT FDR",
    "nameBn": "আইআইসিটি এফডিআর হতে প্রাপ্ত আয়",
    "type": "income",
    "parentId": "grp-income",
    "pageRange": "51-53",
    "sortOrder": 10
  },
  {
    "id": "income-10",
    "code": "203",
    "nameEn": "Bank Interest",
    "nameBn": "ব্যাংক সুদ",
    "type": "income",
    "parentId": "grp-income",
    "pageRange": "54-56",
    "sortOrder": 11
  },
  {
    "id": "income-11",
    "code": "301",
    "nameEn": "Certificate & Certification Fees",
    "nameBn": "সার্টিফিকেট/মার্কসীট/প্রত্যয়ন পত্র প্রদান ফি",
    "type": "income",
    "parentId": "grp-income",
    "pageRange": "57-62",
    "sortOrder": 12
  },
  {
    "id": "income-12",
    "code": "302",
    "nameEn": "Other Income",
    "nameBn": "অন্যান্য আয়",
    "type": "income",
    "parentId": "grp-income",
    "pageRange": "63-65",
    "sortOrder": 13
  },
  {
    "id": "income-13",
    "code": null,
    "nameEn": "Sale of Tender Schedule",
    "nameBn": "টেন্ডার সিডিউল বিক্রয় আয়",
    "type": "income",
    "parentId": "grp-income",
    "pageRange": "66-68",
    "sortOrder": 14
  },
  {
    "id": "income-14",
    "code": "401",
    "nameEn": "SUST regular (Revenue) Fund",
    "nameBn": "বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল হতে প্রাপ্ত অর্থ",
    "type": "income",
    "parentId": "grp-income",
    "pageRange": null,
    "sortOrder": 15
  },
  {
    "id": "income-15",
    "code": "402",
    "nameEn": "SUST regular Grants (Revenue) for Field & Study tour",
    "nameBn": "বিশ্ববিদ্যালয় হতে অনুদান প্রাপ্তি (ফিল্ডওয়ার্ক ও শিক্ষা সফর)",
    "type": "income",
    "parentId": "grp-income",
    "pageRange": "72-73",
    "sortOrder": 16
  },
  {
    "id": "income-16",
    "code": "403",
    "nameEn": "SUST Grants (Revenue) for Sports equipment's",
    "nameBn": "বিশ্ববিদ্যালয় হতে খেলাধুলা সামগ্রী ক্রয় বাবদ রাজস্ব তহবিল হতে প্রাপ্ত অর্থ",
    "type": "income",
    "parentId": "grp-income",
    "pageRange": null,
    "sortOrder": 17
  },
  {
    "id": "income-17",
    "code": null,
    "nameEn": "SUST Grants (Revenue) for Software students Internee ship",
    "nameBn": "বিশ্ববিদ্যালয়ের কেন্দ্রীয় রাজস্ব তহবিল সফটওয়্যার ছাত্রদের ইন্টার্নশীপ",
    "type": "income",
    "parentId": "grp-income",
    "pageRange": null,
    "sortOrder": 18
  },
  {
    "id": "income-18",
    "code": null,
    "nameEn": "Grant from CRTC to PGD",
    "nameBn": "সিআরটিসি থেকে পিজিডি অনুদান",
    "type": "income",
    "parentId": "grp-income",
    "pageRange": "74-76",
    "sortOrder": 19
  },
  {
    "id": "income-19",
    "code": null,
    "nameEn": "University Contingency",
    "nameBn": "বিশ্ববিদ্যালয় কন্টিনজেন্সি",
    "type": "income",
    "parentId": "grp-income",
    "pageRange": "77-79",
    "sortOrder": 20
  },
  {
    "id": "income-20",
    "code": null,
    "nameEn": "University Grant",
    "nameBn": "বিশ্ববিদ্যালয় অনুদান",
    "type": "income",
    "parentId": "grp-income",
    "pageRange": "81-83",
    "sortOrder": 21
  },
  {
    "id": "income-21",
    "code": null,
    "nameEn": "IICT Prokolpo",
    "nameBn": "আইআইসিটি প্রকল্প",
    "type": "income",
    "parentId": "grp-income",
    "pageRange": "84-86",
    "sortOrder": 22
  },
  {
    "id": "income-22",
    "code": null,
    "nameEn": "UGC Grant",
    "nameBn": "ইউজিসি অনুদান",
    "type": "income",
    "parentId": "grp-income",
    "pageRange": "87-89",
    "sortOrder": 23
  },
  {
    "id": "income-23",
    "code": "501",
    "nameEn": "Miscellaneous receive",
    "nameBn": "বিবিধ প্রাপ্তি",
    "type": "income",
    "parentId": "grp-income",
    "pageRange": "90-92",
    "sortOrder": 24
  },
  {
    "id": "income-24",
    "code": null,
    "nameEn": "Sale of Old Khata & Paper",
    "nameBn": "পুরাতন খাতা ও কাগজ বিক্রয় আয়",
    "type": "income",
    "parentId": "grp-income",
    "pageRange": "93-95",
    "sortOrder": 25
  },
  {
    "id": "income-25",
    "code": null,
    "nameEn": "Sale of Condemned Goods",
    "nameBn": "অব্যবহৃত দ্রব্যাদি বিক্রয় আয়",
    "type": "income",
    "parentId": "grp-income",
    "pageRange": "96-98",
    "sortOrder": 26
  },
  {
    "id": "grp-liabilities",
    "code": null,
    "nameEn": "Liabilities",
    "nameBn": "দায়",
    "type": "liability",
    "parentId": null,
    "pageRange": null,
    "sortOrder": 27
  },
  {
    "id": "liab-1",
    "code": null,
    "nameEn": "Caution Money",
    "nameBn": "কশন মানি (জামানত)",
    "type": "liability",
    "parentId": "grp-liabilities",
    "pageRange": "111-113",
    "sortOrder": 28
  },
  {
    "id": "liab-2",
    "code": null,
    "nameEn": "Security Money",
    "nameBn": "নিরাপত্তা জামানত",
    "type": "liability",
    "parentId": "grp-liabilities",
    "pageRange": "114-116",
    "sortOrder": 29
  },
  {
    "id": "liab-3",
    "code": null,
    "nameEn": "Income Tax (Deduction at source)",
    "nameBn": "আয়কর (উৎসে কর্তন)",
    "type": "liability",
    "parentId": "grp-liabilities",
    "pageRange": "117-127",
    "sortOrder": 30
  },
  {
    "id": "liab-4",
    "code": null,
    "nameEn": "VAT (Deduction at source)",
    "nameBn": "ভ্যাট (উৎসে কর্তন)",
    "type": "liability",
    "parentId": "grp-liabilities",
    "pageRange": "128-136",
    "sortOrder": 31
  },
  {
    "id": "liab-5",
    "code": null,
    "nameEn": "Service Charge (Deduction at source)",
    "nameBn": "সার্ভিস চার্জ (উৎসে কর্তন)",
    "type": "liability",
    "parentId": "grp-liabilities",
    "pageRange": "137-139",
    "sortOrder": 32
  },
  {
    "id": "liab-6",
    "code": null,
    "nameEn": "SUST 15% of Honorarium",
    "nameBn": "সাস্ট এর সম্মানীর ১৫%",
    "type": "liability",
    "parentId": "grp-liabilities",
    "pageRange": "140-148",
    "sortOrder": 33
  },
  {
    "id": "liab-7",
    "code": null,
    "nameEn": "Loan",
    "nameBn": "ঋণ",
    "type": "liability",
    "parentId": "grp-liabilities",
    "pageRange": "149-151",
    "sortOrder": 34
  },
  {
    "id": "liab-8",
    "code": null,
    "nameEn": "Interest on IICT FDR",
    "nameBn": "আইআইসিটি এফডিআর এর সুদ",
    "type": "liability",
    "parentId": "grp-liabilities",
    "pageRange": "152-154",
    "sortOrder": 35
  },
  {
    "id": "grp-expenditure",
    "code": null,
    "nameEn": "Expenditure",
    "nameBn": "ব্যয়",
    "type": "expense",
    "parentId": null,
    "pageRange": null,
    "sortOrder": 36
  },
  {
    "id": "exp-1",
    "code": "3221101",
    "nameEn": "Admission Expenditure (PGD, MIT and Other course)",
    "nameBn": "ভর্তি পরীক্ষা ব্যয় (পিজিডি, এমআইটি এবং অন্যান্য কোর্স)",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "171-173",
    "sortOrder": 37
  },
  {
    "id": "exp-2",
    "code": "3257102",
    "nameEn": "Honorarium & Remuneration (PGD, MIT and Other course)",
    "nameBn": "শিক্ষকগণের পারিতোষিক (পিজিডি, এমআইটি এবং অন্যান্য কোর্স)",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "174-180",
    "sortOrder": 38
  },
  {
    "id": "exp-3",
    "code": "3221103",
    "nameEn": "Remuneration/Wages",
    "nameBn": "কর্মকর্তা/কর্মচারীদের পারিতোষিক এবং পারিশ্রমিক",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "181-183",
    "sortOrder": 39
  },
  {
    "id": "exp-4",
    "code": "3111104",
    "nameEn": "Duty allowances expenses",
    "nameBn": "দায়িত্ব ভাতা",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "184-186",
    "sortOrder": 40
  },
  {
    "id": "exp-5",
    "code": "3244105",
    "nameEn": "T.A & D.A expenses",
    "nameBn": "ভ্রমণ ও ভ্রমণ ভাতা খরচ",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "187-189",
    "sortOrder": 41
  },
  {
    "id": "exp-6",
    "code": "3221106",
    "nameEn": "Advertising & Publicity",
    "nameBn": "বিজ্ঞাপন ও প্রচার-প্রসার",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "190-192",
    "sortOrder": 42
  },
  {
    "id": "exp-7",
    "code": "3255107",
    "nameEn": "Stationeries",
    "nameBn": "স্টেশনারী সামগ্রী",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "193-195",
    "sortOrder": 43
  },
  {
    "id": "exp-8",
    "code": "3255108",
    "nameEn": "Printing & Binding",
    "nameBn": "মুদ্রণ ও বাধাই",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "196-198",
    "sortOrder": 44
  },
  {
    "id": "exp-9",
    "code": "3258109.1",
    "nameEn": "Maintenance of Computer & Networking equipment",
    "nameBn": "কম্পিউটার ও নেটওয়ার্কিং ইকুইপমেন্টস মেরামত ও রক্ষণাবেক্ষণ",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "199-201",
    "sortOrder": 45
  },
  {
    "id": "exp-10",
    "code": "3258109.2",
    "nameEn": "Maintenance of Electric & Electrical equipment",
    "nameBn": "ইলেকট্রিক ও ইলেকট্রনিক্স ইকুইপমেন্টস মেরামত ও রক্ষণাবেক্ষণ",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "202-204",
    "sortOrder": 46
  },
  {
    "id": "exp-11",
    "code": "3258109.3",
    "nameEn": "Maintenance of Office equipment",
    "nameBn": "অফিস ইকুইপমেন্টস মেরামত ও রক্ষণাবেক্ষণ",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "205-207",
    "sortOrder": 47
  },
  {
    "id": "exp-12",
    "code": "3258109.4",
    "nameEn": "Maintenance of Other equipment",
    "nameBn": "অন্যান্য (সিসি টিভি, সেন্সেটরি, লাইব্রেরির প্লাস পুঁথি ইত্যাদি) মেরামত ও রক্ষণাবেক্ষণ",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "208-210",
    "sortOrder": 48
  },
  {
    "id": "exp-13",
    "code": "3258110",
    "nameEn": "Purchases & maintenance expenses (Revenue)",
    "nameBn": "ক্রয় ও রক্ষণাবেক্ষণ (কেন্দ্রীয় রাজস্ব তহবিল)",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "211-213",
    "sortOrder": 49
  },
  {
    "id": "exp-14",
    "code": "4113111",
    "nameEn": "Web & Software Development/Service subscription expenses",
    "nameBn": "ওয়েব এন্ড সফটওয়্যার ডেভেলপমেন্ট/সার্ভিস সাবস্ক্রিপশন ব্যয়",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "214-216",
    "sortOrder": 50
  },
  {
    "id": "exp-15",
    "code": "3211112",
    "nameEn": "Entertainment expenses",
    "nameBn": "আপ্যায়ন ব্যয়",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "217-219",
    "sortOrder": 51
  },
  {
    "id": "exp-16",
    "code": "3257113",
    "nameEn": "Sitting allowance/honorarium",
    "nameBn": "সিটিং ভাতা/সম্মানী",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "220-222",
    "sortOrder": 52
  },
  {
    "id": "exp-17",
    "code": "3221114",
    "nameEn": "Co-curriculum and Extra curriculum",
    "nameBn": "অনুদান ব্যয় (কো-কারিকুলাম ও এক্সট্রা কারিকুলাম)",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "223-225",
    "sortOrder": 53
  },
  {
    "id": "exp-18",
    "code": "3211115",
    "nameEn": "Others expenses",
    "nameBn": "অন্যান্য ব্যয়",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "226-228",
    "sortOrder": 54
  },
  {
    "id": "exp-19",
    "code": "3221116",
    "nameEn": "Examination Expenses (Moderation, exam & etc)",
    "nameBn": "পরীক্ষা ব্যয় (মডারেশন ও পরীক্ষা গ্রহণ ইত্যাদি)",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "229-231",
    "sortOrder": 55
  },
  {
    "id": "exp-20",
    "code": "3211117",
    "nameEn": "Telephone/Fax & Internet",
    "nameBn": "টেলিফোন/ফ্যাক্স/ইন্টারনেট ব্যয়",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "232-234",
    "sortOrder": 56
  },
  {
    "id": "exp-21",
    "code": "3211118",
    "nameEn": "Seminar & Conference expenses",
    "nameBn": "সেমিনার ও কনফারেন্স ব্যয়",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "235-237",
    "sortOrder": 57
  },
  {
    "id": "exp-22",
    "code": "3821119",
    "nameEn": "Scholarship expenses",
    "nameBn": "বৃত্তি ব্যয়",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "238-240",
    "sortOrder": 58
  },
  {
    "id": "exp-23",
    "code": "3631120",
    "nameEn": "Research expenses & award grants",
    "nameBn": "গবেষণা ব্যয় ও অ্যাওয়ার্ড অনুদান",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "241-243",
    "sortOrder": 59
  },
  {
    "id": "exp-24",
    "code": "3257121",
    "nameEn": "Event/Festival expenses",
    "nameBn": "অনুষ্ঠান/উৎসবাদি ব্যয়",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "244-245",
    "sortOrder": 60
  },
  {
    "id": "exp-25",
    "code": "3221122",
    "nameEn": "Field work & Study Tour (Revenue)",
    "nameBn": "ফিল্ডওয়ার্ক ও শিক্ষা সফর (কেন্দ্রীয় রাজস্ব তহবিল)",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "246-248",
    "sortOrder": 61
  },
  {
    "id": "exp-26",
    "code": "3221123",
    "nameEn": "Purchases of Sports Equipment (Revenue)",
    "nameBn": "খেলাধুলা সামগ্রী ক্রয় (কেন্দ্রীয় রাজস্ব তহবিল)",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": null,
    "sortOrder": 62
  },
  {
    "id": "exp-27",
    "code": "3221124",
    "nameEn": "Software Student's Internee ship (Revenue)",
    "nameBn": "সফটওয়্যার ছাত্রদের ইন্টার্নশীপ (কেন্দ্রীয় রাজস্ব তহবিল)",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": null,
    "sortOrder": 63
  },
  {
    "id": "exp-28",
    "code": "3221125",
    "nameEn": "Management Expenses",
    "nameBn": "ব্যবস্থাপনা ব্যয়",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": null,
    "sortOrder": 64
  },
  {
    "id": "exp-29",
    "code": null,
    "nameEn": "Training Expenses",
    "nameBn": "প্রশিক্ষণ ব্যয়",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "249-251",
    "sortOrder": 65
  },
  {
    "id": "exp-30",
    "code": null,
    "nameEn": "Fuel & Lubricant",
    "nameBn": "জ্বালানি ও লুব্রিকেন্ট",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "252-254",
    "sortOrder": 66
  },
  {
    "id": "exp-31",
    "code": null,
    "nameEn": "Publication Expenses",
    "nameBn": "প্রকাশনা ব্যয়",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "255-257",
    "sortOrder": 67
  },
  {
    "id": "exp-32",
    "code": null,
    "nameEn": "Newspaper & Periodicals",
    "nameBn": "সংবাদপত্র ও সাময়িকী",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "258-260",
    "sortOrder": 68
  },
  {
    "id": "exp-33",
    "code": null,
    "nameEn": "Books & Journal",
    "nameBn": "বই ও জার্নাল",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "261-263",
    "sortOrder": 69
  },
  {
    "id": "exp-34",
    "code": null,
    "nameEn": "Overtime",
    "nameBn": "ওভারটাইম ব্যয়",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "264-266",
    "sortOrder": 70
  },
  {
    "id": "exp-35",
    "code": null,
    "nameEn": "Master Roll Payment",
    "nameBn": "মাস্টার রোল পেমেন্ট",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "267-269",
    "sortOrder": 71
  },
  {
    "id": "exp-36",
    "code": null,
    "nameEn": "Transport Hire Charges",
    "nameBn": "পরিবহন ভাড়া বাবদ ব্যয়",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "270-272",
    "sortOrder": 72
  },
  {
    "id": "exp-37",
    "code": null,
    "nameEn": "Grant & Contribution",
    "nameBn": "অনুদান ও চাঁদা",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "273-275",
    "sortOrder": 73
  },
  {
    "id": "exp-38",
    "code": null,
    "nameEn": "University Revenue expenditure",
    "nameBn": "বিশ্ববিদ্যালয়ের রাজস্ব ব্যয়",
    "type": "expense",
    "parentId": "grp-expenditure",
    "pageRange": "276-278",
    "sortOrder": 74
  },
  {
    "id": "grp-capex",
    "code": null,
    "nameEn": "Capital Expenditure",
    "nameBn": "মূলধনী ব্যয়",
    "type": "expense",
    "parentId": null,
    "pageRange": null,
    "sortOrder": 75
  },
  {
    "id": "grp-capex-fixed-assets",
    "code": null,
    "nameEn": "Fixed Assets",
    "nameBn": "স্থায়ী সম্পদ",
    "type": "expense",
    "parentId": "grp-capex",
    "pageRange": null,
    "sortOrder": 76
  },
  {
    "id": "capex-fa-1",
    "code": "4112201",
    "nameEn": "Purchase of Furniture & Fixture",
    "nameBn": "আসবাবপত্র ও ফিক্সচার ক্রয়",
    "type": "expense",
    "parentId": "grp-capex-fixed-assets",
    "pageRange": "279-281",
    "sortOrder": 77
  },
  {
    "id": "capex-fa-2",
    "code": "4112202",
    "nameEn": "Purchase of Furniture & Fixture (Revenue)",
    "nameBn": "আসবাবপত্র ও ফিক্সচার ক্রয় (কেন্দ্রীয় রাজস্ব তহবিল)",
    "type": "expense",
    "parentId": "grp-capex-fixed-assets",
    "pageRange": "282-284",
    "sortOrder": 78
  },
  {
    "id": "capex-fa-3",
    "code": "4112203",
    "nameEn": "Purchase of office equipments",
    "nameBn": "অফিস ইকুইপমেন্ট ক্রয়",
    "type": "expense",
    "parentId": "grp-capex-fixed-assets",
    "pageRange": "285-287",
    "sortOrder": 79
  },
  {
    "id": "capex-fa-4",
    "code": "4112204",
    "nameEn": "Purchase of Computer & Materials (Revenue)",
    "nameBn": "কম্পিউটার ও কম্পিউটার উপকরণ ক্রয় (কেন্দ্রীয় রাজস্ব তহবিল)",
    "type": "expense",
    "parentId": "grp-capex-fixed-assets",
    "pageRange": "288-290",
    "sortOrder": 80
  },
  {
    "id": "capex-fa-5",
    "code": "4112205",
    "nameEn": "Purchase of Computer & Materials",
    "nameBn": "কম্পিউটার ও কম্পিউটার উপকরণ ক্রয়",
    "type": "expense",
    "parentId": "grp-capex-fixed-assets",
    "pageRange": "291-293",
    "sortOrder": 81
  },
  {
    "id": "capex-fa-6",
    "code": "4112206",
    "nameEn": "Purchase of Machineries & Instrument",
    "nameBn": "মেশিনারিজ এন্ড ইনস্ট্রুমেন্ট ক্রয়",
    "type": "expense",
    "parentId": "grp-capex-fixed-assets",
    "pageRange": "294-296",
    "sortOrder": 82
  },
  {
    "id": "capex-fa-7",
    "code": "4112207",
    "nameEn": "Purchase of Laboratory equipment (Revenue)",
    "nameBn": "ল্যাবরেটরী ইকুইপমেন্ট ক্রয় (কেন্দ্রীয় রাজস্ব তহবিল)",
    "type": "expense",
    "parentId": "grp-capex-fixed-assets",
    "pageRange": "297-299",
    "sortOrder": 83
  },
  {
    "id": "capex-fa-8",
    "code": "4112208",
    "nameEn": "Purchase of Laboratory equipment",
    "nameBn": "ল্যাবরেটরী ইকুইপমেন্ট ক্রয়",
    "type": "expense",
    "parentId": "grp-capex-fixed-assets",
    "pageRange": "300-302",
    "sortOrder": 84
  },
  {
    "id": "capex-fa-9",
    "code": "4112209",
    "nameEn": "Purchase of Electrical equipment (Revenue)",
    "nameBn": "ইলেকট্রিকাল ইকুইপমেন্ট ক্রয় (কেন্দ্রীয় রাজস্ব তহবিল)",
    "type": "expense",
    "parentId": "grp-capex-fixed-assets",
    "pageRange": "303-305",
    "sortOrder": 85
  },
  {
    "id": "capex-fa-10",
    "code": "4112210",
    "nameEn": "Purchase of Electrical equipment",
    "nameBn": "ইলেকট্রিকাল ইকুইপমেন্ট ক্রয়",
    "type": "expense",
    "parentId": "grp-capex-fixed-assets",
    "pageRange": "306-308",
    "sortOrder": 86
  },
  {
    "id": "capex-fa-11",
    "code": "4112211",
    "nameEn": "Purchase of other Assets",
    "nameBn": "অন্যান্য সম্পদ ক্রয়",
    "type": "expense",
    "parentId": "grp-capex-fixed-assets",
    "pageRange": "309-311",
    "sortOrder": 87
  },
  {
    "id": "capex-fa-12",
    "code": null,
    "nameEn": "Purchase of Vehicles",
    "nameBn": "যানবাহন ক্রয়",
    "type": "expense",
    "parentId": "grp-capex-fixed-assets",
    "pageRange": "312-314",
    "sortOrder": 88
  },
  {
    "id": "grp-other-misc",
    "code": null,
    "nameEn": "Other Miscellaneous Expenditure",
    "nameBn": "অন্যান্য বিবিধ ব্যয়",
    "type": "expense",
    "parentId": null,
    "pageRange": null,
    "sortOrder": 89
  },
  {
    "id": "misc-1",
    "code": "3000301",
    "nameEn": "University 20%",
    "nameBn": "আইআইসিটি কর্তৃক আয়ের ২০% বিশ্ববিদ্যালয়ে পরিশোধ যোগ্য",
    "type": "expense",
    "parentId": "grp-other-misc",
    "pageRange": "331-333",
    "sortOrder": 90
  },
  {
    "id": "misc-2",
    "code": "3221302",
    "nameEn": "Bank Charge",
    "nameBn": "ব্যাংক চার্জ",
    "type": "expense",
    "parentId": "grp-other-misc",
    "pageRange": "334-336",
    "sortOrder": 91
  },
  {
    "id": "misc-3",
    "code": "3221303",
    "nameEn": "Contingency expenses",
    "nameBn": "কন্টিজেন্সি ব্যয়",
    "type": "expense",
    "parentId": "grp-other-misc",
    "pageRange": "337-339",
    "sortOrder": 92
  },
  {
    "id": "misc-4",
    "code": null,
    "nameEn": "Bank Charge on IICT FDR",
    "nameBn": "আইআইসিটি এফডিআর এর ব্যাংক চার্জ",
    "type": "expense",
    "parentId": "grp-other-misc",
    "pageRange": "340-342",
    "sortOrder": 93
  },
  {
    "id": "grp-current-assets",
    "code": null,
    "nameEn": "Current Assets",
    "nameBn": "চলতি সম্পদ",
    "type": "asset",
    "parentId": null,
    "pageRange": null,
    "sortOrder": 94
  },
  {
    "id": "asset-1",
    "code": null,
    "nameEn": "Temporary Advance",
    "nameBn": "সাময়িক অগ্রিম",
    "type": "asset",
    "parentId": "grp-current-assets",
    "pageRange": "352-360",
    "sortOrder": 95
  },
  {
    "id": "asset-2",
    "code": null,
    "nameEn": "Temporary Advance (Revenue)",
    "nameBn": "সাময়িক অগ্রিম (কেন্দ্রীয় রাজস্ব তহবিল)",
    "type": "asset",
    "parentId": "grp-current-assets",
    "pageRange": "361-363",
    "sortOrder": 96
  },
  {
    "id": "asset-3",
    "code": null,
    "nameEn": "Other Advance",
    "nameBn": "অন্যান্য অগ্রিম",
    "type": "asset",
    "parentId": "grp-current-assets",
    "pageRange": "364-366",
    "sortOrder": 97
  },
  {
    "id": "asset-4",
    "code": null,
    "nameEn": "Investment of FDR",
    "nameBn": "এফডিআর বিনিয়োগ",
    "type": "asset",
    "parentId": "grp-current-assets",
    "pageRange": "367-369",
    "sortOrder": 98
  },
  {
    "id": "asset-5",
    "code": null,
    "nameEn": "Bank Balance",
    "nameBn": "ব্যাংক জমা",
    "type": "asset",
    "parentId": "grp-current-assets",
    "pageRange": "370-371",
    "sortOrder": 99
  }
];
