/**
 * @fileoverview Editor for one legal document.
 */

import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { LegalEditorView } from "@/features/legal";
import { isLegalSlug, LEGAL_PAGES } from "@/features/legal/lib/legal-slugs";
import { readSession } from "@/libs/admin-session";

type EditorPageProps = {
  params: Promise<{ slug: string }>;
};

/**
 * Title for the open document. Unknown slugs stay untitled.
 *
 * @param props - Route params.
 */
export async function generateMetadata({ params }: EditorPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!isLegalSlug(slug)) {
    return { title: "Admin", robots: { index: false, follow: false } };
  }
  return {
    title: `${LEGAL_PAGES[slug].title} | Admin`,
    robots: { index: false, follow: false },
  };
}

/**
 * Markdown editor for privacy or terms.
 *
 * @param props - Route params.
 * @returns Editor screen.
 */
export default async function AdminLegalEditorPage({ params }: EditorPageProps) {
  if (!(await readSession())) {
    redirect("/admin");
  }
  const { slug } = await params;
  if (!isLegalSlug(slug)) {
    notFound();
  }
  return <LegalEditorView slug={slug} />;
}
