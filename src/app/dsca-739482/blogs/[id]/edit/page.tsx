/**
 * @fileoverview Admin edit blog post (`/dsca-739482/blogs/[id]/edit`).
 */

import { notFound, redirect } from "next/navigation";
import { AdminBlogFormView } from "@/features/blog/components/admin-blog-form-view";
import { ADMIN_BASE_PATH } from "@/libs/admin-paths";
import { readSession } from "@/libs/admin-session";
import { getBlogPostById, listBlogCategories } from "@/libs/db/blog";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function PortalBlogEditPage({ params }: PageProps) {
  if (!(await readSession())) {
    redirect(ADMIN_BASE_PATH);
  }

  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isFinite(id) || id <= 0) notFound();

  const [post, categories] = await Promise.all([
    getBlogPostById(id),
    listBlogCategories(),
  ]);
  if (!post) notFound();

  return (
    <AdminBlogFormView
      mode="edit"
      categories={categories}
      initialPost={post}
    />
  );
}
