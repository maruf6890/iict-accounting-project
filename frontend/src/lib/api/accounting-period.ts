import { backendClient } from "./backend";
import type { AccountingPeriod, AccountingPeriodInput } from "@/lib/types";

interface BackendPeriod {
  id: number;
  yearName: string;
  periodStart: string;
  periodEnd: string;
  isClosed: boolean;
  createdAt: string;
}

const toPeriod = ({ id, ...rest }: BackendPeriod): AccountingPeriod => ({ periodId: id, ...rest });

// The backend wants plain YYYY-MM-DD dates; the date picker may hand us full ISO strings.
const toDate = (value: string) => value.slice(0, 10);

const toBody = (data: AccountingPeriodInput) => ({
  yearName: data.yearName,
  periodStart: toDate(data.periodStart),
  periodEnd: toDate(data.periodEnd),
});

// Closing/reopening is a separate endpoint, not a field the backend lets you PATCH.
async function syncClosed(period: BackendPeriod, isClosed: boolean) {
  if (period.isClosed === isClosed) return period;
  return backendClient.post<BackendPeriod>(`/accounting-periods/${period.id}/${isClosed ? "close" : "reopen"}`);
}

export const accountingPeriodApi = {
  list: async () => (await backendClient.get<BackendPeriod[]>("/accounting-periods?pageSize=100")).map(toPeriod),
  get: async (id: number) => toPeriod(await backendClient.get<BackendPeriod>(`/accounting-periods/${id}`)),
  create: async (data: AccountingPeriodInput) => {
    const created = await backendClient.post<BackendPeriod>("/accounting-periods", toBody(data));
    return toPeriod(await syncClosed(created, data.isClosed));
  },
  update: async (id: number, data: AccountingPeriodInput) => {
    // A closed period rejects edits, so reopen before patching and close again after.
    let current = await backendClient.get<BackendPeriod>(`/accounting-periods/${id}`);
    if (current.isClosed) current = await syncClosed(current, false);
    const updated = await backendClient.patch<BackendPeriod>(`/accounting-periods/${id}`, toBody(data));
    return toPeriod(await syncClosed(updated, data.isClosed));
  },
  remove: (id: number) => backendClient.delete<void>(`/accounting-periods/${id}`),
};
