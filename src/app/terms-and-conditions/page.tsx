/**
 * @fileoverview Terms and conditions route (/terms-and-conditions).
 */

import type { Metadata } from "next";
import { LegalView } from "@/features/legal";
import { SITE_URL, constructMetadata } from "@/libs/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = constructMetadata({
  title: "Terms and conditions | DSCA",
  description:
    "Enrollment, fees, attendance, and certificates at Dhaka Specialty Coffee Academy.",
  canonicalUrl: `${SITE_URL}/terms-and-conditions`,
});

/**
 * Terms and conditions.
 *
 * @returns Terms page.
 */
export default function TermsPage() {
  return <LegalView slug="terms" />;
}

