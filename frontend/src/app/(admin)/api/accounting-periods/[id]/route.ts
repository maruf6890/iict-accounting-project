import { NextRequest, NextResponse } from "next/server";
import { accountingPeriods } from "@/lib/mock/store";
import { accountingPeriodSchema } from "@/lib/schemas";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const record = accountingPeriods.find((p) => p.periodId === Number(params.id));
  if (!record) return NextResponse.json({ message: "Not found" }, { status: 404 });
  return NextResponse.json(record);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const idx = accountingPeriods.findIndex((p) => p.periodId === Number(params.id));
  if (idx === -1) return NextResponse.json({ message: "Not found" }, { status: 404 });
  const body = await req.json();
  const parsed = accountingPeriodSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  accountingPeriods[idx] = { ...accountingPeriods[idx], ...parsed.data };
  return NextResponse.json(accountingPeriods[idx]);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const idx = accountingPeriods.findIndex((p) => p.periodId === Number(params.id));
  if (idx === -1) return NextResponse.json({ message: "Not found" }, { status: 404 });
  accountingPeriods.splice(idx, 1);
  return new NextResponse(null, { status: 204 });
}
