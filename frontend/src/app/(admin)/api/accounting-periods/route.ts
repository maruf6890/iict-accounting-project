import { NextRequest, NextResponse } from "next/server";
import { accountingPeriods, nextIdFor } from "@/lib/mock/store";
import { accountingPeriodSchema } from "@/lib/schemas";

export async function GET() {
  return NextResponse.json(accountingPeriods);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = accountingPeriodSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const record = { ...parsed.data, periodId: nextIdFor("period"), createdAt: new Date().toISOString() };
  accountingPeriods.push(record);
  return NextResponse.json(record, { status: 201 });
}
