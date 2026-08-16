import { NextResponse } from "next/server";
import { z } from "zod";
import type { AuthApiResponse } from "@/types/auth";

const requestSchema = z.object({ email: z.string().email() });

// STUB — replace with real logic: generate a new code, store it with an
// expiry, email it. Consider rate-limiting this per email/IP.
export async function POST(request: Request) {
  const body = await request.json();
  const parsed = requestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json<AuthApiResponse>(
      { success: false, message: "Invalid request." },
      { status: 400 }
    );
  }

  // TODO: generate + store a new code, send it via email.
  return NextResponse.json<AuthApiResponse>({
    success: true,
    message: "A new code has been sent.",
  });
}
