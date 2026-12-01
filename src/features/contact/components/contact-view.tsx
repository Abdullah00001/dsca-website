/**
 * @fileoverview Contact view coordinator — composes contact feature sections.
 * @module features/contact/components/contact-view
 */

import { PageCta } from "@/components/ui/page-cta";
import { PagesShell } from "@/components/page/pages-shell";
import { FaqSection } from "@/features/contact/components/faq-section";
import { FormSection } from "@/features/contact/components/form-section";
import { HeroSection } from "@/features/contact/components/hero-section";
import { MapSection } from "@/features/home/components/map-section";
import { CONTACT_CTA_CONTENT } from "@/features/contact/lib/cta-content";

/**
 * Contact page in the previous enrol layout, filled with the contact copy.
 *
 * @returns Contact page view.
 */
export function ContactView() {
  return (
    <PagesShell>
      <HeroSection />
      <FormSection />
      <MapSection />
      <FaqSection />
      <PageCta content={CONTACT_CTA_CONTENT} />
    </PagesShell>
  );
}
