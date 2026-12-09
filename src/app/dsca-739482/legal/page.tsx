/**
 * @fileoverview Legacy `/legal` dashboard URL → portal home.
 */

import { redirect } from "next/navigation";
import { ADMIN_BASE_PATH } from "@/libs/admin-paths";

export default function PortalLegalIndexPage() {
  redirect(ADMIN_BASE_PATH);
}
