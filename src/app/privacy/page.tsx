/**
 * @fileoverview Privacy policy.
 */

import type { Metadata } from "next";
import { LegalView } from "@/features/legal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy policy | DSCA",
  description: "How Dhaka Specialty Coffee Academy collects and uses personal information.",
};

/**
 * Privacy policy.
 *
 * @returns Privacy page.
 */
export default function PrivacyPage() {
  return <LegalView slug="privacy" />;
}
