/**
 * @fileoverview Editor for one legal document inside the unlisted portal.
 */

import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { LegalEditorView } from "@/features/legal";
import { isLegalSlug, LEGAL_PAGES } from "@/features/legal/lib/legal-slugs";
import { ADMIN_BASE_PATH } from "@/libs/admin-paths";
import { readSession } from "@/libs/admin-session";

type EditorPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: EditorPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!isLegalSlug(slug)) {
    return { title: "Portal", robots: { index: false, follow: false } };
  }
  return {
    title: `${LEGAL_PAGES[slug].title} | Portal`,
    robots: { index: false, follow: false },
  };
}

export default async function PortalLegalEditorPage({ params }: EditorPageProps) {
  if (!(await readSession())) {
    redirect(ADMIN_BASE_PATH);
  }
  const { slug } = await params;
  if (!isLegalSlug(slug)) {
    notFound();
  }
  return <LegalEditorView slug={slug} />;
}

