/**
 * @fileoverview Legal view coordinator — composes legal feature sections.
 * @module features/legal/components/legal-view
 */

import { PageCta } from "@/components/ui/page-cta";
import { PagesShell } from "@/components/page/pages-shell";
import { DocumentSection } from "@/features/legal/components/document-section";
import { HeroSection } from "@/features/legal/components/hero-section";
import { readLegal } from "@/features/legal/lib/legal-content";
import type { LegalSlug } from "@/features/legal/lib/legal-slugs";
import { PAGE_CTA_ENROLL } from "@/libs/page-cta";

/**
 * Props for {@link LegalView}.
 */
export type LegalViewProps = {
  slug: LegalSlug;
};

/**
 * Privacy or terms page. The view reads the MDX file and composes the sections.
 *
 * @param props - Which document to show.
 * @returns Legal page view.
 */
export async function LegalView({ slug }: LegalViewProps) {
  const document = await readLegal(slug);

  return (
    <PagesShell>
      <HeroSection slug={slug} updatedLabel={document.updatedLabel} />
      <DocumentSection body={document.body} sections={document.sections} />
      <PageCta content={PAGE_CTA_ENROLL} />
    </PagesShell>
  );
}
