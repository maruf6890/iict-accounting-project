import { NextRequest, NextResponse } from "next/server";
import { banks } from "@/lib/mock/store";
import { bankSchema } from "@/lib/schemas";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const idx = banks.findIndex((b) => b.bankId === Number(params.id));
  if (idx === -1) return NextResponse.json({ message: "Not found" }, { status: 404 });
  const body = await req.json();
  const parsed = bankSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  banks[idx] = { ...banks[idx], ...parsed.data };
  return NextResponse.json(banks[idx]);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const idx = banks.findIndex((b) => b.bankId === Number(params.id));
  if (idx === -1) return NextResponse.json({ message: "Not found" }, { status: 404 });
  banks.splice(idx, 1);
  return new NextResponse(null, { status: 204 });
}
