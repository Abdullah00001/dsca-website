/**
 * @fileoverview Signed cookie for the unlisted legal admin.
 * @module libs/admin-session
 */

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "dsca_admin";

const MAX_AGE_SECONDS = 60 * 60 * 12;

/**
 * True when both secrets required to open the admin are set.
 */
export function adminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD && process.env.ADMIN_SECRET);
}

/**
 * Compares a submitted password with `ADMIN_PASSWORD`.
 *
 * @param password - Value from the login form.
 */
export function passwordMatches(password: string): boolean {
  const expected = process.env.ADMIN_PASSWORD ?? "";
  const actualHash = createHash("sha256").update(password).digest();
  const expectedHash = createHash("sha256").update(expected).digest();
  return timingSafeEqual(actualHash, expectedHash);
}

/**
 * Signs a 12-hour session token.
 */
export function createSessionToken(): string {
  const secret = process.env.ADMIN_SECRET ?? "";
  const body = Buffer.from(
    JSON.stringify({ exp: Date.now() + MAX_AGE_SECONDS * 1000 }),
  ).toString("base64url");
  const signature = createHmac("sha256", secret).update(body).digest("base64url");
  return `${body}.${signature}`;
}

/**
 * True when the token signature matches and it has not expired.
 *
 * @param token - Cookie value.
 */
export function sessionValid(token: string | undefined): boolean {
  if (!token || !adminConfigured()) {
    return false;
  }
  const secret = process.env.ADMIN_SECRET ?? "";
  const [body, signature] = token.split(".");
  if (!body || !signature) {
    return false;
  }
  const expected = createHmac("sha256", secret).update(body).digest("base64url");
  const actualBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (
    actualBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(actualBuffer, expectedBuffer)
  ) {
    return false;
  }
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as { exp?: unknown };
    return typeof payload.exp === "number" && payload.exp > Date.now();
  } catch {
    return false;
  }
}

/**
 * Reads the admin cookie on the current request.
 */
export async function readSession(): Promise<boolean> {
  if (!adminConfigured()) {
    return false;
  }
  const jar = await cookies();
  return sessionValid(jar.get(ADMIN_COOKIE)?.value);
}

/**
 * Cookie attributes for the admin session.
 *
 * @param maxAge - Lifetime in seconds. `0` clears the cookie.
 */
export function adminCookieOptions(maxAge = MAX_AGE_SECONDS) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}
