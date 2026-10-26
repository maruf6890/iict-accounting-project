import { ApiError } from "@/utils/ApiError";
import * as repo from "./period.repository";
import type { PeriodRow } from "./period.repository";
import type { CreatePeriodBody, ListPeriodsQuery, UpdatePeriodBody } from "./period.schema";

function toDto(row: PeriodRow) {
  return {
    id: row.period_id,
    yearName: row.year_name,
    periodStart: row.period_start,
    periodEnd: row.period_end,
    isClosed: row.is_closed,
    createdAt: row.created_at.toISOString(),
  };
}

export async function listPeriods(filters: ListPeriodsQuery) {
  const { rows, total } = await repo.list(filters);
  return {
    data: rows.map(toDto),
    meta: {
      page: filters.page,
      pageSize: filters.pageSize,
      total,
      totalPages: Math.max(1, Math.ceil(total / filters.pageSize)),
    },
  };
}

export async function getPeriod(id: number) {
  const row = await repo.findById(id);
  if (!row) throw ApiError.notFound("Accounting period not found");
  return toDto(row);
}

export async function getCurrentPeriod(asOfDate?: string) {
  const row = await repo.findCurrent(asOfDate);
  if (!row) throw ApiError.notFound("No accounting period covers this date");
  return toDto(row);
}

export async function createPeriod(body: CreatePeriodBody) {
  const existing = await repo.findByYearName(body.yearName);
  if (existing) {
    throw ApiError.conflict("An accounting period with this year name already exists", [
      { field: "yearName", message: "yearName already in use" },
    ]);
  }

  const created = await repo.insert({
    yearName: body.yearName,
    periodStart: body.periodStart,
    periodEnd: body.periodEnd,
  });
  return toDto(created);
}

export async function updatePeriod(id: number, body: UpdatePeriodBody) {
  const existing = await repo.findById(id);
  if (!existing) throw ApiError.notFound("Accounting period not found");

  if (existing.is_closed && (body.periodStart || body.periodEnd)) {
    throw ApiError.conflict("Cannot change the dates of a closed accounting period", [
      { field: "isClosed", message: "Reopen the period first" },
    ]);
  }

  if (body.yearName && body.yearName !== existing.year_name) {
    const conflict = await repo.findByYearName(body.yearName);
    if (conflict) {
      throw ApiError.conflict("An accounting period with this year name already exists", [
        { field: "yearName", message: "yearName already in use" },
      ]);
    }
  }

  const nextStart = body.periodStart ?? existing.period_start;
  const nextEnd = body.periodEnd ?? existing.period_end;
  if (nextEnd <= nextStart) {
    throw ApiError.badRequest("periodEnd must be after periodStart", [
      { field: "periodEnd", message: "periodEnd must be after periodStart" },
    ]);
  }

  const updated = await repo.update(id, {
    yearName: body.yearName,
    periodStart: body.periodStart,
    periodEnd: body.periodEnd,
  });
  if (!updated) throw ApiError.notFound("Accounting period not found");
  return toDto(updated);
}

export async function closePeriod(id: number) {
  const existing = await repo.findById(id);
  if (!existing) throw ApiError.notFound("Accounting period not found");
  if (existing.is_closed) {
    throw ApiError.conflict("This accounting period is already closed");
  }
  const updated = await repo.setClosed(id, true);
  return toDto(updated as PeriodRow);
}

export async function reopenPeriod(id: number) {
  const existing = await repo.findById(id);
  if (!existing) throw ApiError.notFound("Accounting period not found");
  if (!existing.is_closed) {
    throw ApiError.conflict("This accounting period is not closed");
  }
  const updated = await repo.setClosed(id, false);
  return toDto(updated as PeriodRow);
}

export async function deletePeriod(id: number): Promise<void> {
  const existing = await repo.findById(id);
  if (!existing) throw ApiError.notFound("Accounting period not found");
  if (existing.is_closed) {
    throw ApiError.conflict("Cannot delete a closed accounting period", [
      { field: "isClosed", message: "Reopen it first if this was closed by mistake" },
    ]);
  }
  await repo.remove(id);
}
