/**
 * @fileoverview Admin list of blog posts (separate from create/edit).
 * @module features/blog/components/admin-blog-list-view
 */

"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminConfirmDialog, AdminShell } from "@/components/admin";
import adminStyles from "@/features/legal/components/admin.module.css";
import {
  ADMIN_BLOG_CATEGORIES_PATH,
  ADMIN_BLOG_CREATE_PATH,
  adminBlogEditPath,
} from "@/libs/admin-paths";
import type { BlogPostRecord } from "@/libs/db/blog";
import styles from "@/features/blog/styles/admin-blog.module.css";

export type AdminBlogListViewProps = {
  initialItems: BlogPostRecord[];
  initialTotal: number;
};

const PAGE_LIMIT = 25;

/**
 * Posts registry with search, filters, and links to create/edit.
 */
export function AdminBlogListView({
  initialItems,
  initialTotal,
}: AdminBlogListViewProps) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [total, setTotal] = useState(initialTotal);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "draft" | "published">(
    "all",
  );
  const [loadingList, setLoadingList] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<BlogPostRecord | null>(
    null,
  );
  const [status, setStatus] = useState<{ text: string; tone?: "error" }>({
    text: "",
  });

  const loadPosts = useCallback(
    async (q: string, targetPage: number, filter: typeof statusFilter) => {
      setLoadingList(true);
      try {
        const params = new URLSearchParams({
          q: q.trim(),
          page: String(targetPage),
          limit: String(PAGE_LIMIT),
          status: filter,
        });
        const response = await fetch(`/api/admin/blog/posts?${params}`, {
          cache: "no-store",
        });
        if (!response.ok) return;
        const data = (await response.json()) as {
          items: BlogPostRecord[];
          total: number;
          page: number;
        };
        setItems(data.items);
        setTotal(data.total);
        setPage(data.page);
      } finally {
        setLoadingList(false);
      }
    },
    [],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadPosts(searchQuery, 1, statusFilter);
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery, statusFilter, loadPosts]);

  async function confirmDelete() {
    if (!pendingDelete) return;
    const record = pendingDelete;
    setDeleting(true);
    try {
      const response = await fetch(`/api/admin/blog/posts/${record.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        setStatus({ text: "Could not delete post.", tone: "error" });
        return;
      }
      setStatus({ text: `Deleted “${record.title}”.` });
      setPendingDelete(null);
      await loadPosts(searchQuery, page, statusFilter);
    } finally {
      setDeleting(false);
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  return (
    <AdminShell
      title="Blog posts"
      eyebrow="Content"
      badge={`${total} posts`}
      actions={
        <>
          <Link className={adminStyles.quiet} href={ADMIN_BLOG_CATEGORIES_PATH}>
            Manage categories
          </Link>
          <Link className={adminStyles.button} href={ADMIN_BLOG_CREATE_PATH}>
            New post
          </Link>
        </>
      }
    >
      <div className={`${adminStyles.card} ${adminStyles.cardFlush}`}>
        <div className={adminStyles.cardHeader}>
          <div>
            <h2 className={adminStyles.cardTitle}>
              All posts {loadingList ? "…" : ""}
            </h2>
            <p className={adminStyles.cardHint}>
              Published rows appear on the public <code>/blog</code> hub.
            </p>
          </div>
          <div className={styles.toolbar}>
            <input
              className={styles.searchInput}
              type="search"
              placeholder="Search title, slug, category…"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
            <select
              className={styles.selectInput}
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(
                  event.target.value as "all" | "draft" | "published",
                )
              }
            >
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        <div className={adminStyles.cardBody}>
          {status.text ? (
            <p
              className={adminStyles.status}
              data-tone={status.tone === "error" ? "error" : undefined}
              role="status"
              style={{ marginTop: 0, marginBottom: 12 }}
            >
              {status.text}
            </p>
          ) : null}

          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={5} className={styles.slugCell}>
                      No posts yet.{" "}
                      <Link href={ADMIN_BLOG_CREATE_PATH}>Create the first one</Link>
                      .
                    </td>
                  </tr>
                ) : (
                  items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.title}</strong>
                        <div className={styles.slugCell}>/blog/{item.slug}</div>
                      </td>
                      <td>{item.categoryLabel}</td>
                      <td>
                        <span
                          className={`${styles.statusPill} ${
                            item.status === "published"
                              ? styles.statusPublished
                              : styles.statusDraft
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td>{item.isoDate || "—"}</td>
                      <td>
                        <div className={styles.rowActions}>
                          {item.status === "published" ? (
                            <a
                              className={styles.miniBtn}
                              href={`/blog/${item.slug}`}
                              target="_blank"
                              rel="noreferrer"
                            >
                              View
                            </a>
                          ) : null}
                          <button
                            type="button"
                            className={styles.miniBtn}
                            onClick={() =>
                              router.push(adminBlogEditPath(item.id))
                            }
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className={`${styles.miniBtn} ${styles.miniDanger}`}
                            onClick={() => setPendingDelete(item)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className={styles.pager}>
            <p className={styles.pagerMeta}>
              Page {page} of {totalPages}
            </p>
            <div className={styles.rowActions}>
              <button
                type="button"
                className={styles.miniBtn}
                disabled={page <= 1}
                onClick={() =>
                  void loadPosts(searchQuery, page - 1, statusFilter)
                }
              >
                Previous
              </button>
              <button
                type="button"
                className={styles.miniBtn}
                disabled={page >= totalPages}
                onClick={() =>
                  void loadPosts(searchQuery, page + 1, statusFilter)
                }
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      <AdminConfirmDialog
        open={pendingDelete !== null}
        title="Delete this post?"
        description={
          pendingDelete ? (
            <>
              <strong>{pendingDelete.title}</strong> will be removed from admin
              and the public <code>/blog/{pendingDelete.slug}</code> page. This
              cannot be undone.
            </>
          ) : null
        }
        confirmLabel="Delete post"
        busy={deleting}
        onCancel={() => {
          if (!deleting) setPendingDelete(null);
        }}
        onConfirm={() => void confirmDelete()}
      />
    </AdminShell>
  );
}
