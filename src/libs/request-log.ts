/**
 * @fileoverview Structured request logging helpers for production (pm2 stdout).
 * @module libs/request-log
 */

export type RequestLogFields = {
  type: "request" | "request_error";
  id: string;
  method: string;
  path: string;
  ip?: string;
  ua?: string;
  status?: number;
  ms?: number;
  err?: string;
};

/**
 * One JSON line to stdout — grep-friendly for incidents (`pm2 logs dsca`).
 */
export function logRequest(fields: RequestLogFields, message?: string): void {
  const line = {
    level: fields.type === "request_error" ? "error" : "info",
    ts: new Date().toISOString(),
    ...fields,
    msg: message ?? `${fields.method} ${fields.path}`,
  };
  // Intentionally console — captured by pm2 out/error logs on the VPS.
  if (fields.type === "request_error") {
    console.error(JSON.stringify(line));
  } else {
    console.log(JSON.stringify(line));
  }
}

/**
 * Client IP behind Cloudflare / nginx.
 */
export function clientIp(headers: Headers): string {
  return (
    headers.get("cf-connecting-ip") ||
    headers.get("x-real-ip") ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    ""
  );
}
