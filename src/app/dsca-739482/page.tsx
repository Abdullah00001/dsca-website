/**
 * @fileoverview Portal password gate.
 */

import { redirect } from "next/navigation";
import { AdminLogin } from "@/features/legal";
import { ADMIN_LEGAL_PATH } from "@/libs/admin-paths";
import { readSession } from "@/libs/admin-session";

export default async function PortalPage() {
  if (await readSession()) {
    redirect(ADMIN_LEGAL_PATH);
  }
  return <AdminLogin />;
}

