/**
 * @fileoverview Legacy admin blog path → `/blogs`.
 */

import { redirect } from "next/navigation";
import { ADMIN_BLOG_PATH } from "@/libs/admin-paths";

export default function LegacyPortalBlogRedirect() {
  redirect(ADMIN_BLOG_PATH);
}
