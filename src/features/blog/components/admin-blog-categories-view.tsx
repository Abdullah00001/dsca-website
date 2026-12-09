/**
 * @fileoverview Admin CRUD UI for blog categories.
 * @module features/blog/components/admin-blog-categories-view
 */

"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { AdminConfirmDialog, AdminShell } from "@/components/admin";
import adminStyles from "@/features/legal/components/admin.module.css";
import { ADMIN_BLOG_PATH } from "@/libs/admin-paths";
import type { BlogCategoryRecord } from "@/libs/db/blog";
import {
  BADGE_COLOR_PRESETS,
  normalizeBadgeHex,
} from "@/features/blog/lib/badge-colors";
import { slugifyBlogValue } from "@/features/blog/lib/blog-body";
import styles from "@/features/blog/styles/admin-blog.module.css";

type FormState = {
  slug: string;
  label: string;
  description: string;
  badgeTone: string;
  sortOrder: string;
};

const EMPTY_FORM: FormState = {
  slug: "",
  label: "",
  description: "",
  badgeTone: BADGE_COLOR_PRESETS[0].hex,
  sortOrder: "100",
};

export type AdminBlogCategoriesViewProps = {
  initialItems: BlogCategoryRecord[];
};

export function AdminBlogCategoriesView({
  initialItems,
}: AdminBlogCategoriesViewProps) {
  const [items, setItems] = useState(initialItems);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [pendingDelete, setPendingDelete] =
    useState<BlogCategoryRecord | null>(null);
  const [status, setStatus] = useState<{ text: string; tone?: "error" }>({
    text: "",
  });

  async function reload() {
    const response = await fetch("/api/admin/blog/categories", {
      cache: "no-store",
    });
    if (!response.ok) return;
    const data = (await response.json()) as { items: BlogCategoryRecord[] };
    setItems(data.items);
  }

  useEffect(() => {
    void reload();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setStatus({ text: "" });

    const payload = {
      slug: form.slug.trim() || slugifyBlogValue(form.label),
      label: form.label.trim(),
      description: form.description.trim(),
      badgeTone: form.badgeTone,
      sortOrder: Number(form.sortOrder) || 0,
    };

    try {
      const url =
        editingId !== null
          ? `/api/admin/blog/categories/${editingId}`
          : "/api/admin/blog/categories";
      const response = await fetch(url, {
        method: editingId !== null ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        category?: BlogCategoryRecord;
      };
      if (!response.ok || !data.category) {
        setStatus({
          text: data.error || "Could not save category.",
          tone: "error",
        });
        return;
      }
      setStatus({
        text:
          editingId !== null
            ? `Updated category ${data.category.label}.`
            : `Added category ${data.category.label}.`,
      });
      setForm(EMPTY_FORM);
      setEditingId(null);
      await reload();
    } catch {
      setStatus({ text: "Network error while saving.", tone: "error" });
    } finally {
      setSaving(false);
    }
  }

  function startEdit(record: BlogCategoryRecord) {
    setEditingId(record.id);
    setForm({
      slug: record.slug,
      label: record.label,
      description: record.description,
      badgeTone: normalizeBadgeHex(record.badgeTone),
      sortOrder: String(record.sortOrder),
    });
    setStatus({ text: `Editing ${record.label}` });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    const record = pendingDelete;
    setDeleting(true);
    try {
      const response = await fetch(`/api/admin/blog/categories/${record.id}`, {
        method: "DELETE",
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setStatus({
          text: data.error || "Could not delete category.",
          tone: "error",
        });
        return;
      }
      if (editingId === record.id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      setStatus({ text: `Deleted category ${record.label}.` });
      setPendingDelete(null);
      await reload();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <AdminShell
      title="Blog categories"
      eyebrow="Content"
      badge={`${items.length} categories`}
      actions={
        <Link className={adminStyles.quiet} href={ADMIN_BLOG_PATH}>
          Posts
        </Link>
      }
    >
        <form className={adminStyles.card} onSubmit={handleSubmit}>
          <h2 className={styles.sectionTitle}>
            {editingId !== null ? "Edit category" : "Add category"}
          </h2>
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
                    slug:
                      editingId === null
                        ? slugifyBlogValue(label)
                        : prev.slug,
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
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    slug: slugifyBlogValue(event.target.value),
                  }))
                }
              />
            </label>
            <label className={`${adminStyles.field} ${styles.fullSpan}`}>
              Description
              <input
                className={adminStyles.control}
                value={form.description}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    description: event.target.value,
                  }))
                }
              />
            </label>
            <div className={`${adminStyles.field} ${styles.fullSpan}`}>
              <span>Badge color</span>
              <div className={styles.badgePicker}>
                <div className={styles.badgeSwatches} role="listbox" aria-label="Preset colors">
                  {BADGE_COLOR_PRESETS.map((preset) => {
                    const active =
                      normalizeBadgeHex(form.badgeTone) === preset.hex;
                    return (
                      <button
                        key={preset.hex}
                        type="button"
                        title={preset.label}
                        aria-label={preset.label}
                        aria-selected={active}
                        className={`${styles.badgeSwatch} ${
                          active ? styles.badgeSwatchActive : ""
                        }`.trim()}
                        style={{ background: preset.hex }}
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            badgeTone: preset.hex,
                          }))
                        }
                      />
                    );
                  })}
                </div>
                <div className={styles.badgeHexRow}>
                  <input
                    className={styles.badgeNativeColor}
                    type="color"
                    value={normalizeBadgeHex(form.badgeTone)}
                    aria-label="Custom badge color"
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        badgeTone: normalizeBadgeHex(event.target.value),
                      }))
                    }
                  />
                  <input
                    className={styles.badgeHexInput}
                    value={form.badgeTone}
                    spellCheck={false}
                    placeholder="#f2b84a"
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        badgeTone: event.target.value,
                      }))
                    }
                    onBlur={() =>
                      setForm((prev) => ({
                        ...prev,
                        badgeTone: normalizeBadgeHex(prev.badgeTone),
                      }))
                    }
                  />
                  <span className={styles.tonePreview}>
                    <span
                      className={styles.toneDot}
                      style={{
                        background: normalizeBadgeHex(form.badgeTone),
                      }}
                    />
                    Hub chip accent
                  </span>
                </div>
              </div>
            </div>
            <label className={adminStyles.field}>
              Sort order
              <input
                className={adminStyles.control}
                type="number"
                min={0}
                value={form.sortOrder}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    sortOrder: event.target.value,
                  }))
                }
              />
              <span className={styles.hint} style={{ marginBottom: 0 }}>
                Lower number shows first in /blog topic filters.
              </span>
            </label>
          </div>

          {status.text ? (
            <p
              className={adminStyles.lead}
              style={status.tone === "error" ? { color: "#d03c28" } : undefined}
            >
              {status.text}
            </p>
          ) : null}

          <div className={adminStyles.actions}>
            <button className={adminStyles.button} type="submit" disabled={saving}>
              {saving
                ? "Saving…"
                : editingId !== null
                  ? "Update category"
                  : "Add category"}
            </button>
            {editingId !== null ? (
              <button
                type="button"
                className={adminStyles.quiet}
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                  setStatus({ text: "" });
                }}
              >
                Cancel edit
              </button>
            ) : null}
          </div>
        </form>

        <div className={adminStyles.card} style={{ marginTop: 24 }}>
          <h2 className={styles.sectionTitle}>All categories</h2>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Label</th>
                  <th>Slug</th>
                  <th>Color</th>
                  <th>Order</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.label}</strong>
                      {item.description ? (
                        <div className={styles.slugCell}>{item.description}</div>
                      ) : null}
                    </td>
                    <td className={styles.slugCell}>{item.slug}</td>
                    <td>
                      <span className={styles.tonePreview}>
                        <span
                          className={styles.toneDot}
                          style={{
                            background: normalizeBadgeHex(item.badgeTone),
                          }}
                        />
                        {normalizeBadgeHex(item.badgeTone)}
                      </span>
                    </td>
                    <td>{item.sortOrder}</td>
                    <td>
                      <div className={styles.rowActions}>
                        <button
                          type="button"
                          className={styles.miniBtn}
                          onClick={() => startEdit(item)}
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
                ))}
              </tbody>
            </table>
          </div>
        </div>

      <AdminConfirmDialog
        open={pendingDelete !== null}
        title="Delete this category?"
        description={
          pendingDelete ? (
            <>
              <strong>{pendingDelete.label}</strong> can only be removed if no
              posts still use it. Move those posts first.
            </>
          ) : null
        }
        confirmLabel="Delete category"
        busy={deleting}
        onCancel={() => {
          if (!deleting) setPendingDelete(null);
        }}
        onConfirm={() => void confirmDelete()}
      />
    </AdminShell>
  );
}
