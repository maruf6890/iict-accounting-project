import { NextRequest, NextResponse } from "next/server";
import { bankBranches } from "@/lib/mock/store";
import { bankBranchSchema } from "@/lib/schemas";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const idx = bankBranches.findIndex((b) => b.branchId === Number(params.id));
  if (idx === -1) return NextResponse.json({ message: "Not found" }, { status: 404 });
  const body = await req.json();
  const parsed = bankBranchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  bankBranches[idx] = { ...bankBranches[idx], ...parsed.data };
  return NextResponse.json(bankBranches[idx]);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const idx = bankBranches.findIndex((b) => b.branchId === Number(params.id));
  if (idx === -1) return NextResponse.json({ message: "Not found" }, { status: 404 });
  bankBranches.splice(idx, 1);
  return new NextResponse(null, { status: 204 });
}
