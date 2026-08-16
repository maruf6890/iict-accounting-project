import { NextRequest, NextResponse } from "next/server";
import { bankBranches, nextIdFor } from "@/lib/mock/store";
import { bankBranchSchema } from "@/lib/schemas";

export async function GET(req: NextRequest) {
  const bankId = req.nextUrl.searchParams.get("bankId");
  const items = bankId ? bankBranches.filter((b) => b.bankId === Number(bankId)) : bankBranches;
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = bankBranchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const record = { ...parsed.data, branchId: nextIdFor("branch") };
  bankBranches.push(record);
  return NextResponse.json(record, { status: 201 });
}
