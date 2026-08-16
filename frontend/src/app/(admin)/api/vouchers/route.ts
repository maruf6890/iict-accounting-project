import { NextRequest, NextResponse } from "next/server";
import { vouchers, nextIdFor } from "@/lib/mock/store";
import { voucherSchema } from "@/lib/schemas";

export async function GET(req: NextRequest) {
  const fundControlId = req.nextUrl.searchParams.get("fundControlId");
  const transactionType = req.nextUrl.searchParams.get("transactionType");
  let items = vouchers;
  if (fundControlId) items = items.filter((v) => v.fundControlId === Number(fundControlId));
  if (transactionType) items = items.filter((v) => v.transactionType === transactionType);
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = voucherSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const totalDebit = parsed.data.details.reduce((s, d) => s + (d.debitAmount || 0), 0);
  const totalCredit = parsed.data.details.reduce((s, d) => s + (d.creditAmount || 0), 0);
  const record = {
    ...parsed.data,
    voucherId: nextIdFor("voucher"),
    createdAt: new Date().toISOString(),
    totalDebit,
    totalCredit,
  };
  vouchers.push(record);
  return NextResponse.json(record, { status: 201 });
}
