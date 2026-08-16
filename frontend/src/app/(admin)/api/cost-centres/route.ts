import { NextRequest, NextResponse } from "next/server";
import { costCentres, nextIdFor } from "@/lib/mock/store";
import { costCentreSchema } from "@/lib/schemas";

export async function GET() {
  return NextResponse.json(costCentres);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = costCentreSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const record = { ...parsed.data, costCentreId: nextIdFor("costCentre"), createdAt: new Date().toISOString() };
  costCentres.push(record);
  return NextResponse.json(record, { status: 201 });
}
