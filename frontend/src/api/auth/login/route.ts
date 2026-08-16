import { NextResponse } from "next/server";
import { loginSchema } from "@/schemas/auth.schema";
import type { AuthApiResponse, LoginResponseData } from "@/types/auth";

// STUB — replace with real auth (DB lookup, password hash check, session/JWT issuance).
export async function POST(request: Request) {
  const body = await request.json();
  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json<AuthApiResponse>(
      { success: false, message: "Invalid request." },
      { status: 400 }
    );
  }

  // TODO: look up the user, verify the password hash, check emailVerified.
  return NextResponse.json<AuthApiResponse<LoginResponseData>>(
    {
      success: false,
      message: "Login is not wired up yet — connect this route to your database.",
    },
    { status: 501 }
  );
}
