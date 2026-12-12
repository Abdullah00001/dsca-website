/**
 * @fileoverview Admin GET/PUT for the image-only offer popup.
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import { adminConfigured, readSession } from "@/libs/admin-session";
import { getOffer, upsertOffer } from "@/libs/db/offer";

export const dynamic = "force-dynamic";

const offerSchema = z.object({
  enabled: z.boolean(),
  eyebrow: z.string().trim().max(60).optional().default(""),
  title: z.string().trim().max(90).optional().default(""),
  message: z.string().trim().max(320).optional().default(""),
  linkHref: z.string().trim().max(240).optional().default(""),
  linkLabel: z.string().trim().max(40).optional().default(""),
  imageUrl: z.string().trim().max(500).optional().default(""),
  delayMs: z.coerce.number().int().min(0).max(15000).optional().default(5000),
});

async function authorize(): Promise<NextResponse | null> {
  if (!adminConfigured()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!(await readSession())) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }
  return null;
}

export async function GET() {
  const denied = await authorize();
  if (denied) return denied;

  const offer = await getOffer();
  return NextResponse.json(
    { offer },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function PUT(request: Request) {
  const denied = await authorize();
  if (denied) return denied;

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = offerSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid payload" },
      { status: 400 },
    );
  }

  if (parsed.data.enabled && !parsed.data.imageUrl) {
    return NextResponse.json(
      { error: "Image is required when the popup is enabled." },
      { status: 400 },
    );
  }

  const href = parsed.data.linkHref;
  if (href) {
    const ok =
      href.startsWith("/") ||
      href.startsWith("#") ||
      href.startsWith("https://") ||
      href.startsWith("http://");
    if (!ok) {
      return NextResponse.json(
        { error: "Click link must be a site path or http(s) URL." },
        { status: 400 },
      );
    }
  }

  if (parsed.data.imageUrl) {
    try {
      // eslint-disable-next-line no-new -- URL validation
      new URL(parsed.data.imageUrl);
    } catch {
      return NextResponse.json(
        { error: "Image URL must be a valid absolute URL." },
        { status: 400 },
      );
    }
  }

  const offer = await upsertOffer({
    ...parsed.data,
    title: "",
    message: "",
    eyebrow: "",
    linkLabel: "",
  });
  return NextResponse.json({ ok: true, offer });
}
