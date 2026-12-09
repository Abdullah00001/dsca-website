/**
 * @fileoverview Admin create blog post (`/dsca-739482/blogs/create`).
 */

import { redirect } from "next/navigation";
import { AdminBlogFormView } from "@/features/blog/components/admin-blog-form-view";
import { listBlogAuthorOptions } from "@/features/blog/lib/blog-author";
import { ADMIN_BASE_PATH } from "@/libs/admin-paths";
import { readSession } from "@/libs/admin-session";
import { listBlogCategories } from "@/libs/db/blog";

export const dynamic = "force-dynamic";

export default async function PortalBlogCreatePage() {
  if (!(await readSession())) {
    redirect(ADMIN_BASE_PATH);
  }

  const [categories, authors] = await Promise.all([
    listBlogCategories(),
    listBlogAuthorOptions(),
  ]);

  return (
    <AdminBlogFormView
      mode="create"
      categories={categories}
      authors={authors}
    />
  );
}
