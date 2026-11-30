/**
 * @fileoverview About page-end CTA.
 * @module features/about/lib/cta-content
 */

import { WHATSAPP } from "@/libs/catalog";
import { PAGE_CTA_CAREER, type PageCtaContent } from "@/libs/page-cta";

/** Career closer, with the About callback as the second action. */
export const ABOUT_PAGE_CTA: PageCtaContent = {
  ...PAGE_CTA_CAREER,
  secondary: { label: "Request a Free Callback", href: WHATSAPP },
};
