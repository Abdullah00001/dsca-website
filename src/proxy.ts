/**
 * @fileoverview Next.js 16 Proxy — request IDs + structured access lines for pm2.
 * @module proxy
 */

import { NextResponse, type NextRequest } from "next/server";
import { clientIp, logRequest } from "@/libs/request-log";

const REQUEST_ID_HEADER = "x-request-id";

/**
 * Runs before matched requests. Emits a JSON access line and echoes `x-request-id`.
 * Final HTTP status lives in nginx access logs (see `docs/deploy.md`).
 */
export function proxy(request: NextRequest) {
  const existing = request.headers.get(REQUEST_ID_HEADER)?.trim();
  const id =
    existing && existing.length <= 128
      ? existing
      : crypto.randomUUID().replace(/-/g, "").slice(0, 16);

  const path = request.nextUrl.pathname;
  const method = request.method;
  const ip = clientIp(request.headers);
  const ua = request.headers.get("user-agent") ?? "";

  logRequest({
    type: "request",
    id,
    method,
    path,
    ip: ip || undefined,
    ua: ua ? ua.slice(0, 180) : undefined,
  });

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(REQUEST_ID_HEADER, id);

  const response = NextResponse.next({
    request: { headers: requestHeaders },
  });
  response.headers.set(REQUEST_ID_HEADER, id);
  return response;
}

export const config = {
  // Skip static/image/font noise — nginx still logs every HTTP hit.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?|mp4|webm|txt|xml)$).*)",
  ],
};
