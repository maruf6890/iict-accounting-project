import { NextRequest, NextResponse } from "next/server";
import { fundControls, nextIdFor } from "@/lib/mock/store";
import { fundControlSchema } from "@/lib/schemas";

export async function GET() {
  return NextResponse.json(fundControls);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = fundControlSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const record = { ...parsed.data, fundControlId: nextIdFor("fundControl"), createdAt: new Date().toISOString() };
  fundControls.push(record);
  return NextResponse.json(record, { status: 201 });
}
