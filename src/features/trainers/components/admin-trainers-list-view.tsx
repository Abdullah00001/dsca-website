/**
 * @fileoverview Admin list of trainers with archive + permanent delete.
 * @module features/trainers/components/admin-trainers-list-view
 */

"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminConfirmDialog, AdminShell } from "@/components/admin";
import adminStyles from "@/features/legal/components/admin.module.css";
import styles from "@/features/blog/styles/admin-blog.module.css";
import {
  ADMIN_TRAINERS_CREATE_PATH,
  adminTrainerEditPath,
} from "@/libs/admin-paths";
import type { TrainerRecord, TrainerStatus } from "@/libs/db/trainers";

export type AdminTrainersListViewProps = {
  initialItems: TrainerRecord[];
  initialTotal: number;
};

const PAGE_LIMIT = 25;

type StatusFilter = "all" | TrainerStatus;

type PendingAction =
  | { kind: "archive"; trainer: TrainerRecord }
  | { kind: "restore"; trainer: TrainerRecord }
  | { kind: "delete"; trainer: TrainerRecord };

function statusPillClass(status: TrainerStatus): string {
  if (status === "published") return styles.statusPublished;
  if (status === "archived") return styles.statusArchived;
  return styles.statusDraft;
}

/**
 * Trainers registry with search, filters, archive, and permanent delete.
 */
export function AdminTrainersListView({
  initialItems,
  initialTotal,
}: AdminTrainersListViewProps) {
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

  const loadTrainers = useCallback(
    async (q: string, targetPage: number, filter: StatusFilter) => {
      setLoadingList(true);
      try {
        const params = new URLSearchParams({
          q: q.trim(),
          page: String(targetPage),
          limit: String(PAGE_LIMIT),
          status: filter,
        });
        const response = await fetch(`/api/admin/trainers?${params}`, {
          cache: "no-store",
        });
        if (!response.ok) return;
        const data = (await response.json()) as {
          items: TrainerRecord[];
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
      void loadTrainers(searchQuery, 1, statusFilter);
    }, 220);
    return () => clearTimeout(timer);
  }, [searchQuery, statusFilter, loadTrainers]);

  async function confirmPending() {
    if (!pending) return;
    const action = pending;
    setBusy(true);
    try {
      if (action.kind === "delete") {
        const response = await fetch(
          `/api/admin/trainers/${action.trainer.id}`,
          { method: "DELETE" },
        );
        if (!response.ok) {
          setStatus({
            text: "Could not permanently delete trainer.",
            tone: "error",
          });
          return;
        }
        setStatus({
          text: `Permanently deleted “${action.trainer.name}”.`,
        });
      } else {
        const nextStatus: TrainerStatus =
          action.kind === "archive" ? "archived" : "draft";
        const response = await fetch(
          `/api/admin/trainers/${action.trainer.id}`,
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
                ? "Could not archive trainer."
                : "Could not restore trainer.",
            tone: "error",
          });
          return;
        }
        setStatus({
          text:
            action.kind === "archive"
              ? `Archived “${action.trainer.name}” — hidden from public listing.`
              : `Restored “${action.trainer.name}” as draft.`,
        });
      }
      setPending(null);
      await loadTrainers(searchQuery, page, statusFilter);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_LIMIT));

  const dialogTitle =
    pending?.kind === "delete"
      ? "Permanently delete this trainer?"
      : pending?.kind === "archive"
        ? "Archive this trainer?"
        : pending?.kind === "restore"
          ? "Restore this trainer?"
          : "";

  const dialogConfirm =
    pending?.kind === "delete"
      ? "Delete forever"
      : pending?.kind === "archive"
        ? "Archive"
        : "Restore to draft";

  return (
    <AdminShell
      title="Trainers"
      eyebrow="Content"
      badge={`${total} trainers`}
      actions={
        <Link className={adminStyles.button} href={ADMIN_TRAINERS_CREATE_PATH}>
          New trainer
        </Link>
      }
    >
      <div className={`${adminStyles.card} ${adminStyles.cardFlush}`}>
        <div className={adminStyles.cardHeader}>
          <div>
            <h2 className={adminStyles.cardTitle}>
              All trainers {loadingList ? "…" : ""}
            </h2>
            <p className={adminStyles.cardHint}>
              Published = public listing. Archive hides from the site; permanent
              delete removes the trainer entirely.
            </p>
          </div>
          <div className={styles.toolbar}>
            <input
              className={styles.searchInput}
              type="search"
              placeholder="Search name, slug, key…"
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
                  <th>Name</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Order</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={5} className={styles.slugCell}>
                      No trainers yet.{" "}
                      <Link href={ADMIN_TRAINERS_CREATE_PATH}>
                        Create the first one
                      </Link>
                      .
                    </td>
                  </tr>
                ) : (
                  items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.name}</strong>
                        <div className={styles.slugCell}>
                          /trainers/{item.slug} · key {item.trainerKey}
                        </div>
                      </td>
                      <td>{item.role || "—"}</td>
                      <td>
                        <span
                          className={`${styles.statusPill} ${statusPillClass(item.status)}`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td>{item.sortOrder}</td>
                      <td>
                        <div className={styles.rowActions}>
                          {item.status === "published" ? (
                            <a
                              className={styles.miniBtn}
                              href={`/trainers/${item.slug}`}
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
                              router.push(adminTrainerEditPath(item.id))
                            }
                          >
                            Edit
                          </button>
                          {item.status === "archived" ? (
                            <button
                              type="button"
                              className={styles.miniBtn}
                              onClick={() =>
                                setPending({ kind: "restore", trainer: item })
                              }
                            >
                              Restore
                            </button>
                          ) : (
                            <button
                              type="button"
                              className={styles.miniBtn}
                              onClick={() =>
                                setPending({ kind: "archive", trainer: item })
                              }
                            >
                              Archive
                            </button>
                          )}
                          <button
                            type="button"
                            className={`${styles.miniBtn} ${styles.miniDanger}`}
                            onClick={() =>
                              setPending({ kind: "delete", trainer: item })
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
                  void loadTrainers(searchQuery, page - 1, statusFilter)
                }
              >
                Previous
              </button>
              <button
                type="button"
                className={styles.miniBtn}
                disabled={page >= totalPages}
                onClick={() =>
                  void loadTrainers(searchQuery, page + 1, statusFilter)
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
                <strong>{pending.trainer.name}</strong> will be removed forever
                from admin and <code>/trainers/{pending.trainer.slug}</code>.
                Owned Spaces portraits are deleted too. This cannot be undone.
              </>
            ) : pending.kind === "archive" ? (
              <>
                <strong>{pending.trainer.name}</strong> will leave the public
                trainers listing and profile page, but stay in admin so you can
                restore later.
              </>
            ) : (
              <>
                <strong>{pending.trainer.name}</strong> will become a{" "}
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
