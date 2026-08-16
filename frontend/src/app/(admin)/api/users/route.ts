import { NextResponse } from "next/server";
import { users } from "@/lib/mock/store";

export async function GET() {
  return NextResponse.json(users);
}
