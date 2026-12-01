/**
 * @fileoverview Admin password gate.
 */

import { redirect } from "next/navigation";
import { AdminLogin } from "@/features/legal";
import { readSession } from "@/libs/admin-session";

/**
 * Password form. An open session goes straight to the documents.
 *
 * @returns Login screen.
 */
export default async function AdminPage() {
  if (await readSession()) {
    redirect("/admin/legal");
  }
  return <AdminLogin />;
}
