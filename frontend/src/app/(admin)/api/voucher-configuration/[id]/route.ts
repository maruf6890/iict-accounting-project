import { NextRequest, NextResponse } from "next/server";
import { voucherConfigurations } from "@/lib/mock/store";
import { voucherConfigurationSchema } from "@/lib/schemas";

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const idx = voucherConfigurations.findIndex((c) => c.voucherConfigId === Number(params.id));
  if (idx === -1) return NextResponse.json({ message: "Not found" }, { status: 404 });
  const body = await req.json();
  const parsed = voucherConfigurationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  voucherConfigurations[idx] = { ...voucherConfigurations[idx], ...parsed.data };
  return NextResponse.json(voucherConfigurations[idx]);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const idx = voucherConfigurations.findIndex((c) => c.voucherConfigId === Number(params.id));
  if (idx === -1) return NextResponse.json({ message: "Not found" }, { status: 404 });
  voucherConfigurations.splice(idx, 1);
  return new NextResponse(null, { status: 204 });
}
