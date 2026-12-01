/**
 * @fileoverview Admin login and logout.
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ADMIN_COOKIE,
  adminConfigured,
  adminCookieOptions,
  createSessionToken,
  passwordMatches,
} from "@/libs/admin-session";

const loginSchema = z.object({
  password: z.string().min(1).max(200),
});

/**
 * Opens a session when the password matches.
 *
 * @param request - JSON body `{ password }`.
 */
export async function POST(request: Request) {
  if (!adminConfigured()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(json);
  if (!parsed.success || !passwordMatches(parsed.data.password)) {
    return NextResponse.json({ error: "Wrong password" }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, createSessionToken(), adminCookieOptions());
  return response;
}

/**
 * Clears the admin session.
 */
export async function DELETE() {
  if (!adminConfigured()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, "", adminCookieOptions(0));
  return response;
}
