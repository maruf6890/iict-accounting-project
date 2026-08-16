export interface CostCentre {
  costCentreId: number;
  code: string;
  name: string;
  isInstitute: boolean;
  paAmount: number;
  remarks?: string;
  createdAt: string;
}

export type CostCentreInput = Omit<CostCentre, "costCentreId" | "createdAt">;
