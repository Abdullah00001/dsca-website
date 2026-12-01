/**
 * @fileoverview Cloudflare Turnstile site key shared by captcha forms.
 * @module libs/turnstile
 */

/** Site key. Blank or unset env uses Cloudflare's always-pass test key. */
export const TURNSTILE_SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ||
  "1x00000000000000000000AA";
