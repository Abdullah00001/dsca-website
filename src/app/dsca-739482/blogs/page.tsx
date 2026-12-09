/**
 * @fileoverview Admin blog posts list (`/dsca-739482/blogs`).
 */

import { redirect } from "next/navigation";
import { AdminBlogListView } from "@/features/blog/components/admin-blog-list-view";
import { ADMIN_BASE_PATH } from "@/libs/admin-paths";
import { readSession } from "@/libs/admin-session";
import { listBlogPosts } from "@/libs/db/blog";

export const dynamic = "force-dynamic";

export default async function PortalBlogListPage() {
  if (!(await readSession())) {
    redirect(ADMIN_BASE_PATH);
  }

  const initial = await listBlogPosts({ page: 1, limit: 25 });

  return (
    <AdminBlogListView
      initialItems={initial.items}
      initialTotal={initial.total}
    />
  );
}
