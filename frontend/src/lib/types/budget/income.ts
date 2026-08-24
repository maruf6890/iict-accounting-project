// src/types/budget/income.ts
import type { HeadConfig } from "./common";

export type IncomeHeadCode =
  | "101-200"
  | "201-300"
  | "301-400"
  | "401-500"
  | "501-600";

export type IncomeSubheadCode =
  | "101"
  | "102"
  | "103"
  | "104"
  | "105"
  | "106"
  | "107"
  | "201"
  | "202"
  | "203"
  | "301"
  | "302"
  | "401"
  | "402"
  | "403"
  | "404"
  | "501";

export type IncomeHeadConfig = HeadConfig & { code: IncomeHeadCode };
