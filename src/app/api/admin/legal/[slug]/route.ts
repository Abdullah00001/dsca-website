/**
 * @fileoverview Read and replace one legal MDX document.
 */

import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  hasLegalHeading,
  hasUnsafeMarkup,
  readLegal,
  stripFrontmatter,
  writeLegal,
} from "@/features/legal/lib/legal-content";
import { isLegalSlug, LEGAL_PAGES } from "@/features/legal/lib/legal-slugs";
import { adminConfigured, readSession } from "@/libs/admin-session";

const bodySchema = z.object({
  body: z.string().trim().min(1).max(20_000),
});

type RouteContext = {
  params: Promise<{ slug: string }>;
};

/**
 * Rejects missing configuration and signed-out callers before the document is touched.
 */
async function authorize(): Promise<NextResponse | null> {
  if (!adminConfigured()) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!(await readSession())) {
    return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  }
  return null;
}

/**
 * Returns the current markdown body for the editor.
 *
 * @param _request - Unused.
 * @param context - Route slug.
 */
export async function GET(_request: Request, context: RouteContext) {
  const denied = await authorize();
  if (denied) {
    return denied;
  }
  const { slug } = await context.params;
  if (!isLegalSlug(slug)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const document = await readLegal(slug);
  return NextResponse.json({
    slug,
    title: LEGAL_PAGES[slug].title,
    updated: document.updated,
    updatedLabel: document.updatedLabel,
    body: document.body,
  });
}

/**
 * Replaces the markdown body and stamps today's date.
 *
 * @param request - JSON body `{ body }`.
 * @param context - Route slug.
 */
export async function PUT(request: Request, context: RouteContext) {
  const denied = await authorize();
  if (denied) {
    return denied;
  }
  const { slug } = await context.params;
  if (!isLegalSlug(slug)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid document" }, { status: 400 });
  }

  const body = stripFrontmatter(parsed.data.body);
  if (!hasLegalHeading(body)) {
    return NextResponse.json(
      { error: "Add at least one ## heading." },
      { status: 400 },
    );
  }
  if (hasUnsafeMarkup(body)) {
    return NextResponse.json(
      { error: "HTML is not allowed in this document." },
      { status: 400 },
    );
  }

  const document = await writeLegal(slug, body);
  revalidatePath(LEGAL_PAGES[slug].href);
  return NextResponse.json({
    ok: true,
    updated: document.updated,
    updatedLabel: document.updatedLabel,
  });
}
