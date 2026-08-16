import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyEmailSchema } from "@/schemas/auth.schema";
import type { AuthApiResponse, VerifyEmailResponseData } from "@/types/auth";

const requestSchema = verifyEmailSchema.and(z.object({ email: z.string().email() }));

// STUB — replace with real logic: look up the pending code for this email,
// check it matches and hasn't expired, mark the user emailVerified.
export async function POST(request: Request) {
  const body = await request.json();
  const parsed = requestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json<AuthApiResponse>(
      { success: false, message: "Invalid request." },
      { status: 400 }
    );
  }

  // TODO: verify parsed.data.code against the stored code for parsed.data.email.
  return NextResponse.json<AuthApiResponse<VerifyEmailResponseData>>(
    {
      success: false,
      message: "Email verification is not wired up yet — connect this route to your database.",
    },
    { status: 501 }
  );
}
