/**
 * @fileoverview Unlisted portal screen to manage DSCA student certificates.
 */

import { redirect } from "next/navigation";
import { AdminCertificatesView } from "@/features/certificate";
import { ADMIN_BASE_PATH } from "@/libs/admin-paths";
import { readSession } from "@/libs/admin-session";
import { listCertificates } from "@/libs/db/certificates";

export const dynamic = "force-dynamic";

export default async function PortalCertificatesPage() {
  if (!(await readSession())) {
    redirect(ADMIN_BASE_PATH);
  }

  const initial = await listCertificates({ page: 1, limit: 25 });
  return (
    <AdminCertificatesView
      initialItems={initial.items}
      initialTotal={initial.total}
    />
  );
}

