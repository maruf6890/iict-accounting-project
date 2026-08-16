import { NextRequest, NextResponse } from "next/server";
import { vouchers } from "@/lib/mock/store";
import { voucherSchema } from "@/lib/schemas";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const record = vouchers.find((v) => v.voucherId === Number(params.id));
  if (!record) return NextResponse.json({ message: "Not found" }, { status: 404 });
  return NextResponse.json(record);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const idx = vouchers.findIndex((v) => v.voucherId === Number(params.id));
  if (idx === -1) return NextResponse.json({ message: "Not found" }, { status: 404 });
  const body = await req.json();
  const parsed = voucherSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const totalDebit = parsed.data.details.reduce((s, d) => s + (d.debitAmount || 0), 0);
  const totalCredit = parsed.data.details.reduce((s, d) => s + (d.creditAmount || 0), 0);
  vouchers[idx] = { ...vouchers[idx], ...parsed.data, totalDebit, totalCredit };
  return NextResponse.json(vouchers[idx]);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const idx = vouchers.findIndex((v) => v.voucherId === Number(params.id));
  if (idx === -1) return NextResponse.json({ message: "Not found" }, { status: 404 });
  vouchers.splice(idx, 1);
  return new NextResponse(null, { status: 204 });
}
