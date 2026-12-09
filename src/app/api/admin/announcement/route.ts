/**
 * @fileoverview Admin GET/PUT for the site announcement bar.
 */

import { NextResponse } from "next/server";
import { z } from "zod";
import { adminConfigured, readSession } from "@/libs/admin-session";
import {
  getAnnouncement,
  upsertAnnouncement,
} from "@/libs/db/announcement";

export const dynamic = "force-dynamic";

const announcementSchema = z.object({
  enabled: z.boolean(),
  message: z.string().trim().max(180),
  linkHref: z.string().trim().max(240).optional().default(""),
  linkLabel: z.string().trim().max(40).optional().default(""),
  dismissible: z.boolean().optional().default(false),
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

  const announcement = await getAnnouncement();
  return NextResponse.json(
    { announcement },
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

  const parsed = announcementSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid payload" },
      { status: 400 },
    );
  }

  if (parsed.data.enabled && !parsed.data.message) {
    return NextResponse.json(
      { error: "Message is required when the bar is enabled." },
      { status: 400 },
    );
  }

  const href = parsed.data.linkHref;
  const label = parsed.data.linkLabel;
  if ((href && !label) || (!href && label)) {
    return NextResponse.json(
      { error: "CTA label and link must both be set, or both left blank." },
      { status: 400 },
    );
  }

  if (href) {
    const ok =
      href.startsWith("/") ||
      href.startsWith("#") ||
      href.startsWith("https://") ||
      href.startsWith("http://");
    if (!ok) {
      return NextResponse.json(
        { error: "CTA link must be a site path or http(s) URL." },
        { status: 400 },
      );
    }
  }

  const announcement = await upsertAnnouncement(parsed.data);
  return NextResponse.json({ ok: true, announcement });
}
