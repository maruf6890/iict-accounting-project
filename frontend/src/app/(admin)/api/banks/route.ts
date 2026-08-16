import { NextRequest, NextResponse } from "next/server";
import { banks, nextIdFor } from "@/lib/mock/store";
import { bankSchema } from "@/lib/schemas";

export async function GET() {
  return NextResponse.json(banks);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = bankSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const record = { ...parsed.data, bankId: nextIdFor("bank") };
  banks.push(record);
  return NextResponse.json(record, { status: 201 });
}
