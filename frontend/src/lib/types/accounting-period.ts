export interface AccountingPeriod {
  periodId: number;
  yearName: string;
  periodStart: string; 
  periodEnd: string;  
  isClosed: boolean;
  createdAt: string;
}

export type AccountingPeriodInput = Omit<AccountingPeriod, "periodId" | "createdAt">;
