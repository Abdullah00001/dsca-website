/**
 * @fileoverview Admin bulk upload + manage images for one gallery category.
 * @module features/gallery/components/admin-gallery-images-view
 */

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AdminConfirmDialog,
  AdminFileField,
  AdminShell,
} from "@/components/admin";
import adminStyles from "@/features/legal/components/admin.module.css";
import styles from "@/features/blog/styles/admin-blog.module.css";
import {
  ADMIN_GALLERY_PATH,
  adminGalleryEditPath,
} from "@/libs/admin-paths";
import type {
  GalleryCategoryRecord,
  GalleryImageRecord,
} from "@/libs/db/gallery";

const MAX_BULK_UPLOAD = 10;
const ACCEPT =
  "image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif";

type PendingPick = {
  file: File;
  previewUrl: string;
};

export type AdminGalleryImagesViewProps = {
  category: GalleryCategoryRecord;
  initialImages: GalleryImageRecord[];
};

/**
 * Category photo manager: Spaces bulk upload + image grid with optional caption edit.
 */
export function AdminGalleryImagesView({
  category,
  initialImages,
}: AdminGalleryImagesViewProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const pendingRef = useRef<PendingPick[]>([]);
  const [items, setItems] = useState(initialImages);
  const [pending, setPending] = useState<PendingPick[]>([]);
  const [fileLabel, setFileLabel] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editCaption, setEditCaption] = useState("");
  const [editAlt, setEditAlt] = useState("");
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] =
    useState<GalleryImageRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [status, setStatus] = useState<{ text: string; tone?: "error" }>({
    text: "",
  });

  function replacePending(next: PendingPick[]) {
    for (const item of pendingRef.current) {
      URL.revokeObjectURL(item.previewUrl);
    }
    pendingRef.current = next;
    setPending(next);
  }

  function clearPending() {
    replacePending([]);
    setFileLabel(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function reload() {
    const response = await fetch(
      `/api/admin/gallery/images?categoryId=${category.id}`,
      { cache: "no-store" },
    );
    if (!response.ok) return;
    const data = (await response.json()) as { items: GalleryImageRecord[] };
    setItems(data.items);
  }

  useEffect(() => {
    void reload();
    return () => {
      for (const item of pendingRef.current) {
        URL.revokeObjectURL(item.previewUrl);
      }
      pendingRef.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once for category
  }, [category.id]);

  function onPick(files: FileList | null) {
    if (!files || files.length === 0) return;
    const list = Array.from(files).slice(0, MAX_BULK_UPLOAD);
    if (files.length > MAX_BULK_UPLOAD) {
      setStatus({
        text: `Only the first ${MAX_BULK_UPLOAD} files can upload at once.`,
      });
    } else {
      setStatus({ text: "" });
    }

    replacePending(
      list.map((file) => ({
        file,
        previewUrl: URL.createObjectURL(file),
      })),
    );
    setFileLabel(
      list.length === 1
        ? (list[0]?.name ?? null)
        : `${list.length} files selected`,
    );
  }

  async function onUpload() {
    if (pending.length === 0) {
      setStatus({ text: "Choose images first.", tone: "error" });
      return;
    }

    setUploading(true);
    setStatus({ text: "" });
    try {
      const payload = new FormData();
      payload.set("categoryId", String(category.id));
      for (const item of pending) {
        payload.append("files", item.file);
      }
      const response = await fetch("/api/admin/gallery/images", {
        method: "POST",
        body: payload,
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        items?: GalleryImageRecord[];
        errors?: string[];
      };
      if (!response.ok || !data.items?.length) {
        setStatus({
          text: data.error || "Could not upload images.",
          tone: "error",
        });
        return;
      }
      const extra =
        data.errors && data.errors.length > 0
          ? ` (${data.errors.length} failed)`
          : "";
      setStatus({
        text: `Uploaded ${data.items.length} photo${data.items.length === 1 ? "" : "s"}${extra}.`,
      });
      clearPending();
      await reload();
    } catch {
      setStatus({ text: "Network error while uploading.", tone: "error" });
    } finally {
      setUploading(false);
    }
  }

  function startEdit(item: GalleryImageRecord) {
    setEditingId(item.id);
    setEditCaption(item.caption);
    setEditAlt(item.alt);
    setStatus({ text: "" });
  }

  function cancelEdit() {
    setEditingId(null);
    setEditCaption("");
    setEditAlt("");
  }

  async function saveEdit() {
    if (editingId == null) return;
    setSaving(true);
    setStatus({ text: "" });
    try {
      const response = await fetch(`/api/admin/gallery/images/${editingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caption: editCaption.trim(),
          alt: editAlt.trim() || category.label,
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setStatus({
          text: data.error || "Could not save photo details.",
          tone: "error",
        });
        return;
      }
      setStatus({ text: "Photo details saved." });
      cancelEdit();
      await reload();
    } catch {
      setStatus({ text: "Network error while saving.", tone: "error" });
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    const record = pendingDelete;
    setDeleting(true);
    try {
      const response = await fetch(`/api/admin/gallery/images/${record.id}`, {
        method: "DELETE",
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setStatus({
          text: data.error || "Could not delete photo.",
          tone: "error",
        });
        return;
      }
      setStatus({ text: "Photo deleted." });
      if (editingId === record.id) cancelEdit();
      setPendingDelete(null);
      await reload();
    } finally {
      setDeleting(false);
    }
  }

  const editingItem =
    editingId == null ? null : items.find((item) => item.id === editingId);

  return (
    <AdminShell
      title={category.label}
      crumbs={[
        { label: "Gallery", href: ADMIN_GALLERY_PATH },
        { label: category.label },
      ]}
      badge={`${items.length} photos`}
      actions={
        <>
          <Link className={adminStyles.quiet} href={ADMIN_GALLERY_PATH}>
            ← Back to gallery
          </Link>
          <Link
            className={adminStyles.quiet}
            href={adminGalleryEditPath(category.id)}
          >
            Edit category
          </Link>
        </>
      }
    >
      <section className={`${adminStyles.card} ${adminStyles.cardFlush}`}>
        <div className={adminStyles.cardHeader}>
          <div>
            <h2 className={adminStyles.cardTitle}>Upload photos</h2>
            <p className={adminStyles.cardHint}>
              Drop in up to {MAX_BULK_UPLOAD} images. Caption is optional — leave
              blank unless you want text under the photo on /gallery.
            </p>
          </div>
          <div className={styles.rowActions}>
            {pending.length > 0 ? (
              <button
                type="button"
                className={styles.miniBtn}
                disabled={uploading}
                onClick={clearPending}
              >
                Clear
              </button>
            ) : null}
            <button
              type="button"
              className={adminStyles.button}
              disabled={uploading || pending.length === 0}
              onClick={() => void onUpload()}
            >
              {uploading
                ? "Uploading…"
                : pending.length > 0
                  ? `Upload ${pending.length}`
                  : "Upload"}
            </button>
          </div>
        </div>

        <div className={adminStyles.cardBody}>
          <div className={`${adminStyles.field} ${styles.fullSpan}`}>
            <span>Images (Spaces upload)</span>
            <AdminFileField
              inputRef={fileRef}
              accept={ACCEPT}
              multiple
              disabled={uploading}
              chooseLabel="Choose images"
              emptyLabel="No images chosen"
              fileName={fileLabel}
              hint={
                uploading
                  ? "Uploading to Spaces…"
                  : `JPG / PNG / WEBP / GIF · max 8 MB each · up to ${MAX_BULK_UPLOAD}.`
              }
              onChange={(event) => onPick(event.target.files)}
            />
          </div>

          {pending.length > 0 ? (
            <div className={styles.galleryPendingGrid}>
              {pending.map((item) => (
                <figure
                  key={item.previewUrl}
                  className={styles.galleryPendingCard}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.previewUrl}
                    alt=""
                    className={styles.galleryAdminThumb}
                  />
                  <figcaption className={styles.galleryPendingName}>
                    {item.file.name}
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : null}

          {status.text ? (
            <p
              className={adminStyles.status}
              data-tone={status.tone === "error" ? "error" : undefined}
              role="status"
            >
              {status.text}
            </p>
          ) : null}
        </div>
      </section>

      <section className={adminStyles.card}>
        <div className={adminStyles.cardHeader}>
          <div>
            <h2 className={adminStyles.cardTitle}>Photos in this category</h2>
            <p className={adminStyles.cardHint}>
              Photos only. Use Edit if you want an optional caption under the
              public card.
            </p>
          </div>
        </div>

        {items.length === 0 ? (
          <p className={styles.hint}>
            No photos yet. Choose images above, then upload.
          </p>
        ) : (
          <div className={styles.galleryMediaGrid}>
            {items.map((item) => {
              const isEditing = editingId === item.id;
              return (
                <article
                  key={item.id}
                  className={`${styles.galleryMediaCard} ${
                    isEditing ? styles.galleryMediaCardActive : ""
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.src}
                    alt={item.alt || category.label}
                    className={styles.galleryAdminThumb}
                  />
                  {item.caption ? (
                    <p className={styles.galleryMediaCaption}>{item.caption}</p>
                  ) : (
                    <p className={styles.galleryMediaCaptionMuted}>No caption</p>
                  )}
                  <div className={styles.rowActions}>
                    <button
                      type="button"
                      className={styles.miniBtn}
                      onClick={() =>
                        isEditing ? cancelEdit() : startEdit(item)
                      }
                    >
                      {isEditing ? "Close" : "Edit"}
                    </button>
                    <button
                      type="button"
                      className={styles.miniBtnDanger}
                      onClick={() => setPendingDelete(item)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {editingItem ? (
          <div className={styles.galleryEditPanel}>
            <div className={styles.galleryEditHead}>
              <h3 className={adminStyles.cardTitle}>Edit photo details</h3>
              <p className={adminStyles.cardHint}>
                Caption is optional. Alt helps screen readers — defaults to “
                {category.label}”.
              </p>
            </div>
            <div className={styles.galleryEditBody}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={editingItem.src}
                alt={editAlt || category.label}
                className={styles.galleryEditThumb}
              />
              <div className={styles.galleryEditFields}>
                <label className={adminStyles.field}>
                  Caption (optional)
                  <input
                    className={adminStyles.control}
                    value={editCaption}
                    placeholder="Leave blank — no text under the photo"
                    onChange={(event) => setEditCaption(event.target.value)}
                  />
                </label>
                <label className={adminStyles.field}>
                  Alt text
                  <input
                    className={adminStyles.control}
                    value={editAlt}
                    placeholder={category.label}
                    onChange={(event) => setEditAlt(event.target.value)}
                  />
                </label>
                <div className={styles.rowActions}>
                  <button
                    type="button"
                    className={adminStyles.button}
                    disabled={saving}
                    onClick={() => void saveEdit()}
                  >
                    {saving ? "Saving…" : "Save"}
                  </button>
                  <button
                    type="button"
                    className={styles.miniBtn}
                    disabled={saving}
                    onClick={cancelEdit}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </section>

      <AdminConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete photo?"
        confirmLabel="Delete"
        busy={deleting}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => void confirmDelete()}
        description="This removes the photo from the site and deletes the Spaces file when possible."
      />
    </AdminShell>
  );
}
