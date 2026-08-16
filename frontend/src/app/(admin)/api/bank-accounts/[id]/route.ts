import { NextRequest, NextResponse } from "next/server";
import { bankAccounts } from "@/lib/mock/store";
import { bankAccountSchema } from "@/lib/schemas";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const idx = bankAccounts.findIndex((a) => a.bankAccountId === Number(params.id));
  if (idx === -1) return NextResponse.json({ message: "Not found" }, { status: 404 });
  const body = await req.json();
  const parsed = bankAccountSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  bankAccounts[idx] = { ...bankAccounts[idx], ...parsed.data };
  return NextResponse.json(bankAccounts[idx]);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const idx = bankAccounts.findIndex((a) => a.bankAccountId === Number(params.id));
  if (idx === -1) return NextResponse.json({ message: "Not found" }, { status: 404 });
  bankAccounts.splice(idx, 1);
  return new NextResponse(null, { status: 204 });
}
