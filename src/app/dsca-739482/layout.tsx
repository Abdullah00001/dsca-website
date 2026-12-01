/**
 * @fileoverview Unlisted portal layout. Enforces noindex/nofollow and secret gating.
 */

import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { adminConfigured } from "@/libs/admin-session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Portal",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

/**
 * Hides the unlisted portal until both secrets are configured.
 */
export default function PortalLayout({ children }: { children: ReactNode }) {
  if (!adminConfigured()) {
    notFound();
  }
  return children;
}

