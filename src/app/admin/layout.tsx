/**
 * @fileoverview Unlisted admin. Not linked from the public site.
 */

import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { adminConfigured } from "@/libs/admin-session";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

/**
 * Hides every admin route until both secrets are configured.
 *
 * @param props - Nested admin screens.
 * @returns The child route, or a 404.
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
  if (!adminConfigured()) {
    notFound();
  }
  return children;
}
