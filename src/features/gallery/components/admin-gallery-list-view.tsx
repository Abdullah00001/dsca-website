/**
 * @fileoverview Admin list of gallery categories.
 * @module features/gallery/components/admin-gallery-list-view
 */

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminConfirmDialog, AdminShell } from "@/components/admin";
import adminStyles from "@/features/legal/components/admin.module.css";
import styles from "@/features/blog/styles/admin-blog.module.css";
import {
  ADMIN_GALLERY_CREATE_PATH,
  adminGalleryEditPath,
  adminGalleryImagesPath,
} from "@/libs/admin-paths";
import type { GalleryCategoryRecord } from "@/libs/db/gallery";

export type AdminGalleryListViewProps = {
  initialItems: GalleryCategoryRecord[];
};

/**
 * Gallery category registry with edit, manage photos, and delete.
 */
export function AdminGalleryListView({
  initialItems,
}: AdminGalleryListViewProps) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [pendingDelete, setPendingDelete] =
    useState<GalleryCategoryRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [status, setStatus] = useState<{ text: string; tone?: "error" }>({
    text: "",
  });

  async function reload() {
    const response = await fetch("/api/admin/gallery/categories", {
      cache: "no-store",
    });
    if (!response.ok) return;
    const data = (await response.json()) as { items: GalleryCategoryRecord[] };
    setItems(data.items);
  }

  useEffect(() => {
    void reload();
  }, []);

  async function confirmDelete() {
    if (!pendingDelete) return;
    const record = pendingDelete;
    setDeleting(true);
    try {
      const response = await fetch(
        `/api/admin/gallery/categories/${record.id}`,
        { method: "DELETE" },
      );
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setStatus({
          text: data.error || "Could not delete category.",
          tone: "error",
        });
        return;
      }
      setStatus({ text: `Deleted ${record.label}.` });
      setPendingDelete(null);
      await reload();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <AdminShell
      title="Gallery"
      eyebrow="Content"
      badge={`${items.length} categories`}
      actions={
        <Link className={adminStyles.button} href={ADMIN_GALLERY_CREATE_PATH}>
          New category
        </Link>
      }
    >
      <section className={adminStyles.card}>
        <div className={adminStyles.cardHeader}>
          <div>
            <h2 className={adminStyles.cardTitle}>Categories</h2>
            <p className={adminStyles.cardHint}>
              Create a category, then open it to upload photos (max 10 per
              batch). Empty categories stay hidden on the public site.
            </p>
          </div>
        </div>

        {status.text ? (
          <p
            className={adminStyles.status}
            data-tone={status.tone === "error" ? "error" : undefined}
            role="status"
          >
            {status.text}
          </p>
        ) : null}

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Category</th>
                <th>Photos</th>
                <th>Order</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={4}>
                    No categories yet.{" "}
                    <Link href={ADMIN_GALLERY_CREATE_PATH}>Create one</Link>.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.label}</strong>
                      <div className={styles.mutedMeta}>/{item.slug}</div>
                    </td>
                    <td>{item.imageCount}</td>
                    <td>{item.sortOrder}</td>
                    <td>
                      <div className={styles.rowActions}>
                        <button
                          type="button"
                          className={styles.miniBtn}
                          onClick={() =>
                            router.push(adminGalleryImagesPath(item.id))
                          }
                        >
                          Photos
                        </button>
                        <button
                          type="button"
                          className={styles.miniBtn}
                          onClick={() =>
                            router.push(adminGalleryEditPath(item.id))
                          }
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className={styles.miniBtnDanger}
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
      </section>

      <AdminConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete category?"
        confirmLabel="Delete"
        busy={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => void confirmDelete()}
        description={
          pendingDelete ? (
            <>
              Delete <strong>{pendingDelete.label}</strong>? Categories with
              photos must be emptied first.
            </>
          ) : null
        }
      />
    </AdminShell>
  );
}
