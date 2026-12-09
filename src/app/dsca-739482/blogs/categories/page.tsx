/**
 * @fileoverview Admin blog categories (`/dsca-739482/blogs/categories`).
 */

import { redirect } from "next/navigation";
import { AdminBlogCategoriesView } from "@/features/blog";
import { ADMIN_BASE_PATH } from "@/libs/admin-paths";
import { readSession } from "@/libs/admin-session";
import { listBlogCategories } from "@/libs/db/blog";

export const dynamic = "force-dynamic";

export default async function PortalBlogCategoriesPage() {
  if (!(await readSession())) {
    redirect(ADMIN_BASE_PATH);
  }

  const items = await listBlogCategories();
  return <AdminBlogCategoriesView initialItems={items} />;
}
