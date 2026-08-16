import { NextRequest, NextResponse } from "next/server";
import { costCentres } from "@/lib/mock/store";
import { costCentreSchema } from "@/lib/schemas";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const record = costCentres.find((c) => c.costCentreId === Number(params.id));
  if (!record) return NextResponse.json({ message: "Not found" }, { status: 404 });
  return NextResponse.json(record);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const idx = costCentres.findIndex((c) => c.costCentreId === Number(params.id));
  if (idx === -1) return NextResponse.json({ message: "Not found" }, { status: 404 });
  const body = await req.json();
  const parsed = costCentreSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  costCentres[idx] = { ...costCentres[idx], ...parsed.data };
  return NextResponse.json(costCentres[idx]);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const idx = costCentres.findIndex((c) => c.costCentreId === Number(params.id));
  if (idx === -1) return NextResponse.json({ message: "Not found" }, { status: 404 });
  costCentres.splice(idx, 1);
  return new NextResponse(null, { status: 204 });
}
