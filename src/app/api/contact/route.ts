/**
 * @fileoverview Contact enquiry endpoint — verifies Cloudflare Turnstile.
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyTurnstile } from "@/libs/turnstile-server";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.union([z.literal(""), z.string().trim().email().max(160)]),
  phone: z.string().trim().min(6).max(40),
  course: z.string().trim().min(1).max(120),
  note: z.string().trim().max(1000).optional().default(""),
  turnstileToken: z.string().trim().min(1),
});

/**
 * Accepts a contact enquiry after Turnstile passes.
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

  const parsed = contactSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid form data" }, { status: 400 });
  }

  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    null;

  const ok = await verifyTurnstile(parsed.data.turnstileToken, ip);
  if (!ok) {
    return NextResponse.json({ error: "Captcha verification failed" }, { status: 403 });
  }

  return NextResponse.json({ ok: true });
}
