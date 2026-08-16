export interface AccountingPeriod {
  periodId: number;
  yearName: string;
  periodStart: string; // ISO date
  periodEnd: string;   // ISO date
  isClosed: boolean;
  createdAt: string;
}

export type AccountingPeriodInput = Omit<AccountingPeriod, "periodId" | "createdAt">;
