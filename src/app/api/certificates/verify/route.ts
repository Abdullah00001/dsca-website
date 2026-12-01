/**
 * @fileoverview Public GET certificate verification lookup backed by SQLite (`data/dsca.db`).
 */

import { NextResponse } from "next/server";
import { verifyCertificateByCode } from "@/libs/db/certificates";

export const dynamic = "force-dynamic";

/**
 * Verifies a DSCA certificate roll / serial code.
 * Query: `?code=<roll>` (or `?roll=<roll>`).
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawCode = searchParams.get("code") ?? searchParams.get("roll") ?? "";
  const code = rawCode.trim();

  if (!code || code.length > 64) {
    return NextResponse.json(
      { found: false, error: "Please enter a valid certificate number." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const certificate = await verifyCertificateByCode(code);
  if (!certificate) {
    return NextResponse.json(
      { found: false },
      { status: 404, headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(
    { found: true, certificate },
    { status: 200, headers: { "Cache-Control": "no-store" } },
  );
}

