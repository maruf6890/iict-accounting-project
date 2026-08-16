import { NextResponse } from "next/server";
import { z } from "zod";
import { resetPasswordSchema } from "@/schemas/auth.schema";
import type { AuthApiResponse } from "@/types/auth";

const requestSchema = resetPasswordSchema.and(z.object({ token: z.string().min(1) }));

// STUB — replace with real logic: verify the token (exists, unexpired,
// unused), hash the new password, update the user record, invalidate the token.
export async function POST(request: Request) {
  const body = await request.json();
  const parsed = requestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json<AuthApiResponse>(
      { success: false, message: "Invalid request." },
      { status: 400 }
    );
  }

  // TODO: verify token, hash parsed.data.password, persist, invalidate token.
  return NextResponse.json<AuthApiResponse>(
    {
      success: false,
      message: "Password reset is not wired up yet — connect this route to your database.",
    },
    { status: 501 }
  );
}
