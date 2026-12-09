/**
 * @fileoverview Admin trainers list (`/dsca-739482/trainers`).
 */

import { redirect } from "next/navigation";
import { AdminTrainersListView } from "@/features/trainers/components/admin-trainers-list-view";
import { ADMIN_BASE_PATH } from "@/libs/admin-paths";
import { readSession } from "@/libs/admin-session";
import { listTrainers } from "@/libs/db/trainers";

export const dynamic = "force-dynamic";

export default async function PortalTrainersListPage() {
  if (!(await readSession())) {
    redirect(ADMIN_BASE_PATH);
  }

  const initial = await listTrainers({ page: 1, limit: 25 });

  return (
    <AdminTrainersListView
      initialItems={initial.items}
      initialTotal={initial.total}
    />
  );
}
