/**
 * @fileoverview Chooser for the editable legal documents.
 */

import { redirect } from "next/navigation";
import { AdminHome } from "@/features/legal";
import { readSession } from "@/libs/admin-session";

/**
 * Lists privacy and terms.
 *
 * @returns Admin home.
 */
export default async function AdminLegalPage() {
  if (!(await readSession())) {
    redirect("/admin");
  }
  return <AdminHome />;
}
