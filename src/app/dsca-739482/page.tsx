/**
 * @fileoverview Portal gate + dashboard at `/dsca-739482`.
 */

import { AdminHome, AdminLogin } from "@/features/legal";
import { readSession } from "@/libs/admin-session";

export default async function PortalPage() {
  if (await readSession()) {
    return <AdminHome />;
  }
  return <AdminLogin />;
}
