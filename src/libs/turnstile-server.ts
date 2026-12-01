/**
 * @fileoverview Server-side Cloudflare Turnstile check.
 * @module libs/turnstile-server
 */

type TurnstileResponse = {
  success: boolean;
};

/**
 * Verifies a Turnstile token with Cloudflare.
 *
 * @param token - Token from the widget.
 * @param ip - Optional client IP for Cloudflare.
 * @returns Whether Cloudflare accepted the token.
 */
export async function verifyTurnstile(token: string, ip: string | null): Promise<boolean> {
  const secret =
    process.env.TURNSTILE_SECRET_KEY?.trim() ||
    // Cloudflare always-pass test secret for local / unset env.
    "1x0000000000000000000000000000000AA";

  const body = new URLSearchParams({
    secret,
    response: token,
  });
  if (ip) {
    body.set("remoteip", ip);
  }

  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body,
  });

  if (!res.ok) {
    return false;
  }

  const data = (await res.json()) as TurnstileResponse;
  return data.success === true;
}
