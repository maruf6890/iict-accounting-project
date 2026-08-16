import { NextResponse } from "next/server";
import { forgotPasswordSchema } from "@/schemas/auth.schema";
import type { AuthApiResponse } from "@/types/auth";

// STUB — replace with real logic: look up the user, generate a reset token,
// email the reset link. Always return success=true regardless of whether the
// email exists, so the response can't be used to enumerate accounts.
export async function POST(request: Request) {
  const body = await request.json();
  const parsed = forgotPasswordSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json<AuthApiResponse>(
      { success: false, message: "Invalid request." },
      { status: 400 }
    );
  }

  // TODO: generate token, store it with an expiry, send the reset email.
  return NextResponse.json<AuthApiResponse>({
    success: true,
    message: "If an account exists for that email, reset instructions have been sent.",
  });
}
