/**
 * @fileoverview Admin create blog post (`/dsca-739482/blogs/create`).
 */

import { redirect } from "next/navigation";
import { AdminBlogFormView } from "@/features/blog/components/admin-blog-form-view";
import { ADMIN_BASE_PATH } from "@/libs/admin-paths";
import { readSession } from "@/libs/admin-session";
import { listBlogCategories } from "@/libs/db/blog";

export const dynamic = "force-dynamic";

export default async function PortalBlogCreatePage() {
  if (!(await readSession())) {
    redirect(ADMIN_BASE_PATH);
  }

  const categories = await listBlogCategories();

  return <AdminBlogFormView mode="create" categories={categories} />;
}
