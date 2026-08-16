import { NextRequest, NextResponse } from "next/server";
import { bankAccounts, nextIdFor } from "@/lib/mock/store";
import { bankAccountSchema } from "@/lib/schemas";

export async function GET(req: NextRequest) {
  const fundControlId = req.nextUrl.searchParams.get("fundControlId");
  const items = fundControlId ? bankAccounts.filter((a) => a.fundControlId === Number(fundControlId)) : bankAccounts;
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = bankAccountSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const record = { ...parsed.data, bankAccountId: nextIdFor("bankAccount") };
  bankAccounts.push(record);
  return NextResponse.json(record, { status: 201 });
}
