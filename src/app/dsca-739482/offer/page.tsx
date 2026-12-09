/**
 * @fileoverview Admin offer popup editor (`/dsca-739482/offer`).
 */

import { redirect } from "next/navigation";
import { AdminOfferView } from "@/features/offer/components/admin-offer-view";
import { ADMIN_BASE_PATH } from "@/libs/admin-paths";
import { readSession } from "@/libs/admin-session";
import { getOffer } from "@/libs/db/offer";

export const dynamic = "force-dynamic";

export default async function PortalOfferPage() {
  if (!(await readSession())) {
    redirect(ADMIN_BASE_PATH);
  }

  const initial = await getOffer();
  return <AdminOfferView initial={initial} />;
}
