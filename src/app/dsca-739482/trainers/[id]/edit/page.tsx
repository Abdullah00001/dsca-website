/**
 * @fileoverview Admin edit trainer.
 */

import { notFound, redirect } from "next/navigation";
import { AdminTrainerFormView } from "@/features/trainers/components/admin-trainer-form-view";
import { ADMIN_BASE_PATH } from "@/libs/admin-paths";
import { readSession } from "@/libs/admin-session";
import { getTrainerById } from "@/libs/db/trainers";

export const dynamic = "force-dynamic";

export default async function PortalTrainerEditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!(await readSession())) {
    redirect(ADMIN_BASE_PATH);
  }

  const { id } = await params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    notFound();
  }

  const trainer = await getTrainerById(numericId);
  if (!trainer) {
    notFound();
  }

  return <AdminTrainerFormView mode="edit" initialTrainer={trainer} />;
}
