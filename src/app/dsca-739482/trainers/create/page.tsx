/**
 * @fileoverview Admin create trainer.
 */

import { redirect } from "next/navigation";
import { AdminTrainerFormView } from "@/features/trainers/components/admin-trainer-form-view";
import { ADMIN_BASE_PATH } from "@/libs/admin-paths";
import { readSession } from "@/libs/admin-session";

export const dynamic = "force-dynamic";

export default async function PortalTrainerCreatePage() {
  if (!(await readSession())) {
    redirect(ADMIN_BASE_PATH);
  }

  return <AdminTrainerFormView mode="create" />;
}
