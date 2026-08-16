import { NextRequest, NextResponse } from "next/server";
import { voucherConfigurations, nextIdFor } from "@/lib/mock/store";
import { voucherConfigurationSchema } from "@/lib/schemas";

export async function GET(req: NextRequest) {
  const fundControlId = req.nextUrl.searchParams.get("fundControlId");
  const items = fundControlId
    ? voucherConfigurations.filter((c) => c.fundControlId === Number(fundControlId))
    : voucherConfigurations;
  return NextResponse.json(items);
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
