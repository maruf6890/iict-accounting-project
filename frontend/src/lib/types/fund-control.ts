export interface FundControl {
  fundControlId: number;
  code: string;
  fundControlName: string;
  remarks?: string;
  isPlanningAndDevelopment: boolean;
  costCenterMode: "ALLOCATION" | "NONE";
  isActive: boolean;
  assignedEmployeeIds: number[];
  createdAt: string;
}

export type FundControlInput = Omit<FundControl, "fundControlId" | "createdAt">;
