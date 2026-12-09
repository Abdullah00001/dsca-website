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
import type { BlogPostRecord, BlogPostStatus } from "@/libs/db/blog";
import styles from "@/features/blog/styles/admin-blog.module.css";

export type AdminBlogListViewProps = {
  initialItems: BlogPostRecord[];
  initialTotal: number;
};

const PAGE_LIMIT = 25;

type StatusFilter = "all" | BlogPostStatus;

type PendingAction =
  | { kind: "archive"; post: BlogPostRecord }
  | { kind: "restore"; post: BlogPostRecord }
  | { kind: "delete"; post: BlogPostRecord };

function statusPillClass(status: BlogPostStatus): string {
  if (status === "published") return styles.statusPublished;
  if (status === "archived") return styles.statusArchived;
  return styles.statusDraft;
}

/**
 * Posts registry with search, filters, archive, and permanent delete.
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
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [loadingList, setLoadingList] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<PendingAction | null>(null);
  const [status, setStatus] = useState<{ text: string; tone?: "error" }>({
    text: "",
  });

  const loadPosts = useCallback(
    async (q: string, targetPage: number, filter: StatusFilter) => {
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

  async function confirmPending() {
    if (!pending) return;
    const action = pending;
    setBusy(true);
    try {
      if (action.kind === "delete") {
        const response = await fetch(
          `/api/admin/blog/posts/${action.post.id}`,
          { method: "DELETE" },
        );
        if (!response.ok) {
          setStatus({ text: "Could not permanently delete post.", tone: "error" });
          return;
        }
        setStatus({ text: `Permanently deleted “${action.post.title}”.` });
      } else {
        const nextStatus: BlogPostStatus =
          action.kind === "archive" ? "archived" : "draft";
        const response = await fetch(
          `/api/admin/blog/posts/${action.post.id}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: nextStatus }),
          },
        );
        if (!response.ok) {
          setStatus({
            text:
              action.kind === "archive"
                ? "Could not archive post."
                : "Could not restore post.",
            tone: "error",
          });
          return;
        }
        setStatus({
          text:
            action.kind === "archive"
              ? `Archived “${action.post.title}” — hidden from public listing.`
              : `Restored “${action.post.title}” as draft.`,
        });
      }
      setPending(null);
      await loadPosts(searchQuery, page, statusFilter);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  const dialogTitle =
    pending?.kind === "delete"
      ? "Permanently delete this post?"
      : pending?.kind === "archive"
        ? "Archive this post?"
        : pending?.kind === "restore"
          ? "Restore this post?"
          : "";

  const dialogConfirm =
    pending?.kind === "delete"
      ? "Delete forever"
      : pending?.kind === "archive"
        ? "Archive"
        : "Restore to draft";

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
              Published = public listing. Archive = hide from site but keep in
              admin. Permanent delete removes the post entirely.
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
                setStatusFilter(event.target.value as StatusFilter)
              }
            >
              <option value="all">All statuses</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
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
                          className={`${styles.statusPill} ${statusPillClass(item.status)}`}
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
                          {item.status === "archived" ? (
                            <button
                              type="button"
                              className={styles.miniBtn}
                              onClick={() =>
                                setPending({ kind: "restore", post: item })
                              }
                            >
                              Restore
                            </button>
                          ) : (
                            <button
                              type="button"
                              className={styles.miniBtn}
                              onClick={() =>
                                setPending({ kind: "archive", post: item })
                              }
                            >
                              Archive
                            </button>
                          )}
                          <button
                            type="button"
                            className={`${styles.miniBtn} ${styles.miniDanger}`}
                            onClick={() =>
                              setPending({ kind: "delete", post: item })
                            }
                          >
                            Delete forever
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
        open={pending !== null}
        title={dialogTitle}
        description={
          pending ? (
            pending.kind === "delete" ? (
              <>
                <strong>{pending.post.title}</strong> will be removed forever
                from admin and <code>/blog/{pending.post.slug}</code>. Cover and
                inline images on Spaces are deleted too. This cannot be undone.
              </>
            ) : pending.kind === "archive" ? (
              <>
                <strong>{pending.post.title}</strong> will leave the public{" "}
                <code>/blog</code> listing and detail page, but stay in admin so
                you can restore it later.
              </>
            ) : (
              <>
                <strong>{pending.post.title}</strong> will become a{" "}
                <strong>draft</strong> again (still not public until you
                publish).
              </>
            )
          ) : null
        }
        confirmLabel={dialogConfirm}
        busy={busy}
        onCancel={() => {
          if (!busy) setPending(null);
        }}
        onConfirm={() => void confirmPending()}
      />
    </AdminShell>
  );
}
