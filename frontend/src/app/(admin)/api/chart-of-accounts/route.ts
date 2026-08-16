import { NextRequest, NextResponse } from "next/server";
import { chartOfAccounts, nextIdFor } from "@/lib/mock/store";
import { chartOfAccountSchema } from "@/lib/schemas";

export async function GET(req: NextRequest) {
  const fundControlId = req.nextUrl.searchParams.get("fundControlId");
  const items = fundControlId ? chartOfAccounts.filter((a) => a.fundControlId === Number(fundControlId)) : chartOfAccounts;
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = chartOfAccountSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const record = { ...parsed.data, accountId: nextIdFor("chartOfAccount"), createdAt: new Date().toISOString() };
  chartOfAccounts.push(record);
  return NextResponse.json(record, { status: 201 });
}
