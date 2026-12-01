/**
 * @fileoverview Privacy policy route (/privacy-policy).
 */

import type { Metadata } from "next";
import { LegalView } from "@/features/legal";
import { SITE_URL, constructMetadata } from "@/libs/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = constructMetadata({
  title: "Privacy policy | DSCA",
  description:
    "How Dhaka Specialty Coffee Academy collects and uses personal information.",
  canonicalUrl: `${SITE_URL}/privacy-policy`,
});

/**
 * Privacy policy.
 *
 * @returns Privacy page.
 */
export default function PrivacyPage() {
  return <LegalView slug="privacy" />;
}

