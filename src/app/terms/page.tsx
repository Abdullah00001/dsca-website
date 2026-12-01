/**
 * @fileoverview Terms and conditions.
 */

import type { Metadata } from "next";
import { LegalView } from "@/features/legal";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms and conditions | DSCA",
  description: "Enrollment, fees, attendance, and certificates at Dhaka Specialty Coffee Academy.",
};

/**
 * Terms and conditions.
 *
 * @returns Terms page.
 */
export default function TermsPage() {
  return <LegalView slug="terms" />;
}
