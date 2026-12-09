/**
 * @fileoverview Legacy admin categories path → `/blogs/categories`.
 */

import { redirect } from "next/navigation";
import { ADMIN_BLOG_CATEGORIES_PATH } from "@/libs/admin-paths";

export default function LegacyPortalBlogCategoriesRedirect() {
  redirect(ADMIN_BLOG_CATEGORIES_PATH);
}
