/**
 * @fileoverview Portal dashboard listing certificates and legal documents.
 */

import { redirect } from "next/navigation";
import { AdminHome } from "@/features/legal";
import { ADMIN_BASE_PATH } from "@/libs/admin-paths";
import { readSession } from "@/libs/admin-session";

export default async function PortalDashboardPage() {
  if (!(await readSession())) {
    redirect(ADMIN_BASE_PATH);
  }
  return <AdminHome />;
}

