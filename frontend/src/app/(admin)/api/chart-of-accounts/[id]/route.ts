import { NextRequest, NextResponse } from "next/server";
import { chartOfAccounts } from "@/lib/mock/store";
import { chartOfAccountSchema } from "@/lib/schemas";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const record = chartOfAccounts.find((a) => a.accountId === Number(params.id));
  if (!record) return NextResponse.json({ message: "Not found" }, { status: 404 });
  return NextResponse.json(record);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const idx = chartOfAccounts.findIndex((a) => a.accountId === Number(params.id));
  if (idx === -1) return NextResponse.json({ message: "Not found" }, { status: 404 });
  const body = await req.json();
  const parsed = chartOfAccountSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  chartOfAccounts[idx] = { ...chartOfAccounts[idx], ...parsed.data };
  return NextResponse.json(chartOfAccounts[idx]);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const idx = chartOfAccounts.findIndex((a) => a.accountId === Number(params.id));
  if (idx === -1) return NextResponse.json({ message: "Not found" }, { status: 404 });
  chartOfAccounts.splice(idx, 1);
  return new NextResponse(null, { status: 204 });
}
