/**
 * @fileoverview Admin create/edit form for one gallery category.
 * @module features/gallery/components/admin-gallery-category-form-view
 */

"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminShell } from "@/components/admin";
import { slugifyBlogValue } from "@/features/blog/lib/blog-body";
import adminStyles from "@/features/legal/components/admin.module.css";
import styles from "@/features/blog/styles/admin-blog.module.css";
import {
  ADMIN_GALLERY_PATH,
  adminGalleryImagesPath,
} from "@/libs/admin-paths";
import type { GalleryCategoryRecord } from "@/libs/db/gallery";

type FormState = {
  label: string;
  slug: string;
  description: string;
  sortOrder: string;
};

export type AdminGalleryCategoryFormViewProps = {
  mode: "create" | "edit";
  initialCategory?: GalleryCategoryRecord | null;
};

/**
 * Category editor: label, slug, chapter description, sort order.
 */
export function AdminGalleryCategoryFormView({
  mode,
  initialCategory = null,
}: AdminGalleryCategoryFormViewProps) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(() =>
    initialCategory
      ? {
          label: initialCategory.label,
          slug: initialCategory.slug,
          description: initialCategory.description,
          sortOrder: String(initialCategory.sortOrder),
        }
      : {
          label: "",
          slug: "",
          description: "",
          sortOrder: "0",
        },
  );
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ text: string; tone?: "error" }>({
    text: "",
  });

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setStatus({ text: "" });

    const label = form.label.trim();
    const slug =
      slugifyBlogValue(form.slug || label) || slugifyBlogValue(label);
    if (!label || !slug) {
      setStatus({ text: "Label and slug are required.", tone: "error" });
      setSaving(false);
      return;
    }

    const payload = {
      label,
      slug,
      description: form.description.trim(),
      sortOrder: Number(form.sortOrder) || 0,
    };

    try {
      const response = await fetch(
        mode === "create"
          ? "/api/admin/gallery/categories"
          : `/api/admin/gallery/categories/${initialCategory!.id}`,
        {
          method: mode === "create" ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        category?: GalleryCategoryRecord;
      };
      if (!response.ok || !data.category) {
        setStatus({
          text: data.error || "Could not save category.",
          tone: "error",
        });
        return;
      }
      router.push(adminGalleryImagesPath(data.category.id));
      router.refresh();
    } catch {
      setStatus({ text: "Network error while saving.", tone: "error" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell
      title={mode === "create" ? "New gallery category" : form.label || "Edit"}
      crumbs={
        mode === "create"
          ? [
              { label: "Gallery", href: ADMIN_GALLERY_PATH },
              { label: "New category" },
            ]
          : [
              { label: "Gallery", href: ADMIN_GALLERY_PATH },
              {
                label: form.label || "Category",
                href: initialCategory
                  ? adminGalleryImagesPath(initialCategory.id)
                  : undefined,
              },
              { label: "Edit" },
            ]
      }
      badge={mode === "create" ? "Create" : "Edit"}
      actions={
        <>
          <Link className={adminStyles.quiet} href={ADMIN_GALLERY_PATH}>
            ← Back to gallery
          </Link>
          {mode === "edit" && initialCategory ? (
            <Link
              className={adminStyles.quiet}
              href={adminGalleryImagesPath(initialCategory.id)}
            >
              Manage photos
            </Link>
          ) : null}
        </>
      }
    >
      <form className={adminStyles.card} onSubmit={(e) => void onSubmit(e)}>
        <div className={adminStyles.cardHeader}>
          <div>
            <h2 className={adminStyles.cardTitle}>Category</h2>
            <p className={adminStyles.cardHint}>
              Label becomes a public filter pill. Description shows as the
              chapter intro when browsing All.
            </p>
          </div>
          <button
            type="submit"
            className={adminStyles.button}
            disabled={saving}
          >
            {saving ? "Saving…" : mode === "create" ? "Create" : "Save"}
          </button>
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

        <div className={styles.formGrid}>
          <label className={adminStyles.field}>
            Label *
            <input
              className={adminStyles.control}
              required
              value={form.label}
              onChange={(event) => {
                const label = event.target.value;
                setForm((prev) => ({
                  ...prev,
                  label,
                  slug: slugTouched ? prev.slug : slugifyBlogValue(label),
                }));
              }}
            />
          </label>

          <label className={adminStyles.field}>
            Slug *
            <input
              className={adminStyles.control}
              required
              value={form.slug}
              onChange={(event) => {
                setSlugTouched(true);
                setForm((prev) => ({ ...prev, slug: event.target.value }));
              }}
            />
          </label>

          <label className={adminStyles.field}>
            Sort order
            <input
              className={adminStyles.control}
              type="number"
              min={0}
              value={form.sortOrder}
              onChange={(event) =>
                setForm((prev) => ({ ...prev, sortOrder: event.target.value }))
              }
            />
          </label>

          <label className={`${adminStyles.field} ${styles.fullSpan}`}>
            Description (chapter intro)
            <textarea
              className={adminStyles.control}
              rows={3}
              value={form.description}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  description: event.target.value,
                }))
              }
            />
          </label>
        </div>
      </form>
    </AdminShell>
  );
}
