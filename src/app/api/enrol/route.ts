/**
 * @fileoverview Enrolment form endpoint — verifies Turnstile, then sends the lead.
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import { sendEnquiryEmails } from "@/features/contact/lib/enquiry-mail";
import { verifyTurnstile } from "@/libs/turnstile-server";

const enrolSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.union([
    z.literal(""),
    z.string().trim().email().max(160),
  ]),
  phone: z.string().trim().min(6).max(40),
  course: z.string().trim().min(1).max(80),
  note: z.string().trim().max(1000).optional().default(""),
  turnstileToken: z.string().trim().min(1),
});

/**
 * Accepts an enrolment request after Turnstile passes.
 *
 * @param request - Incoming POST with JSON body.
 */
export async function POST(request: Request) {
  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = enrolSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    null;

  const ok = await verifyTurnstile(parsed.data.turnstileToken, ip);
  if (!ok) {
    return NextResponse.json(
      { error: "Captcha verification failed" },
      { status: 403 },
    );
  }

  const sent = await sendEnquiryEmails(parsed.data);
  if (!sent) {
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
