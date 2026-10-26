import { NextRequest, NextResponse } from "next/server";
import { voucherConfigurations, nextIdFor } from "@/lib/mock/store";
import { voucherConfigurationSchema } from "@/lib/schemas";

export async function GET() {
  return NextResponse.json(voucherConfigurations);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = voucherConfigurationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const record = { ...parsed.data, voucherConfigId: nextIdFor("voucherConfig") };
  voucherConfigurations.push(record);
  return NextResponse.json(record, { status: 201 });
}
