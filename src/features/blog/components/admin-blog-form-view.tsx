/**
 * @fileoverview Admin create/edit form for a single blog post.
 * @module features/blog/components/admin-blog-form-view
 */

"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminFileField, AdminShell } from "@/components/admin";
import { BlogMarkdownEditor } from "@/features/blog/components/blog-markdown-editor";
import adminStyles from "@/features/legal/components/admin.module.css";
import { slugifyBlogValue } from "@/features/blog/lib/blog-body";
import {
  BADGE_COLOR_PRESETS,
  normalizeBadgeHex,
} from "@/features/blog/lib/badge-colors";
import { listBlogAuthorOptions } from "@/features/blog/lib/blog-author";
import {
  ADMIN_BLOG_PATH,
  ADMIN_BLOG_CATEGORIES_PATH,
} from "@/libs/admin-paths";
import type { BlogCategoryRecord, BlogPostRecord } from "@/libs/db/blog";
import styles from "@/features/blog/styles/admin-blog.module.css";

const AUTHOR_OPTIONS = listBlogAuthorOptions();
const DEFAULT_AUTHOR_ID =
  AUTHOR_OPTIONS.find((author) => author.id === "abdullah")?.id ||
  AUTHOR_OPTIONS[0]?.id ||
  "abdullah";

type FormState = {
  slug: string;
  categoryId: string;
  title: string;
  excerpt: string;
  body: string;
  isoDate: string;
  readTime: string;
  image: string;
  imageAlt: string;
  keywords: string;
  status: "draft" | "published" | "archived";
  featured: boolean;
  authorTrainerId: string;
};

const EMPTY_FORM: FormState = {
  slug: "",
  categoryId: "",
  title: "",
  excerpt: "",
  body: "",
  isoDate: new Date().toISOString().slice(0, 10),
  readTime: "5 min",
  image: "",
  imageAlt: "",
  keywords: "",
  status: "draft",
  featured: false,
  authorTrainerId: DEFAULT_AUTHOR_ID,
};

/** Hub card blurb: prefer explicit excerpt, else first plain lines of body. */
function summaryFromBody(body: string, max = 180): string {
  const plain = body
    .replace(/!\[[^\]]*]\([^)]*\)/g, "")
    .replace(/\[[^\]]*]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_`>~]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (plain.length <= max) return plain;
  return `${plain.slice(0, max - 1).trimEnd()}…`;
}

export type AdminBlogFormViewProps = {
  mode: "create" | "edit";
  categories: BlogCategoryRecord[];
  initialPost?: BlogPostRecord | null;
};

/**
 * Dedicated create/edit screen (not stacked under the list).
 */
export function AdminBlogFormView({
  mode,
  categories: initialCategories,
  initialPost = null,
}: AdminBlogFormViewProps) {
  const router = useRouter();
  const editingId = mode === "edit" && initialPost ? initialPost.id : null;
  const [categories, setCategories] = useState(initialCategories);
  const [form, setForm] = useState<FormState>(() => {
    if (initialPost) {
      return {
        slug: initialPost.slug,
        categoryId: String(initialPost.categoryId),
        title: initialPost.title,
        excerpt: initialPost.excerpt,
        body: initialPost.body,
        isoDate: initialPost.isoDate.slice(0, 10),
        readTime: initialPost.readTime,
        image: initialPost.image,
        imageAlt: initialPost.imageAlt,
        keywords: initialPost.keywords,
        status: initialPost.status,
        featured: initialPost.featured,
        authorTrainerId: initialPost.authorTrainerId || DEFAULT_AUTHOR_ID,
      };
    }
    return {
      ...EMPTY_FORM,
      categoryId: initialCategories[0] ? String(initialCategories[0].id) : "",
      authorTrainerId: DEFAULT_AUTHOR_ID,
    };
  });
  const [saving, setSaving] = useState(false);
  const [coverUploading, setCoverUploading] = useState(false);
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryLabel, setNewCategoryLabel] = useState("");
  const [newCategoryHex, setNewCategoryHex] = useState<string>(
    BADGE_COLOR_PRESETS[0].hex,
  );
  const [savingCategory, setSavingCategory] = useState(false);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{ text: string; tone?: "error" }>({
    text: "",
  });

  async function createCategoryInline() {
    const label = newCategoryLabel.trim();
    if (!label) {
      setStatus({ text: "Category label is required.", tone: "error" });
      return;
    }
    setSavingCategory(true);
    setStatus({ text: "" });
    try {
      const response = await fetch("/api/admin/blog/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label,
          slug: slugifyBlogValue(label),
          badgeTone: normalizeBadgeHex(newCategoryHex),
          sortOrder: (categories.length + 1) * 10,
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        category?: BlogCategoryRecord;
      };
      if (!response.ok || !data.category) {
        setStatus({
          text: data.error || "Could not add category.",
          tone: "error",
        });
        return;
      }
      setCategories((prev) =>
        [...prev, data.category!].sort((a, b) => a.sortOrder - b.sortOrder),
      );
      setForm((prev) => ({
        ...prev,
        categoryId: String(data.category!.id),
      }));
      setNewCategoryLabel("");
      setNewCategoryHex(BADGE_COLOR_PRESETS[0].hex);
      setAddingCategory(false);
      setStatus({ text: `Added category “${data.category.label}”.` });
    } catch {
      setStatus({ text: "Network error while adding category.", tone: "error" });
    } finally {
      setSavingCategory(false);
    }
  }

  useEffect(() => {
    void (async () => {
      const response = await fetch("/api/admin/blog/categories", {
        cache: "no-store",
      });
      if (!response.ok) return;
      const data = (await response.json()) as { items: BlogCategoryRecord[] };
      setCategories(data.items);
      setForm((prev) =>
        prev.categoryId
          ? prev
          : {
              ...prev,
              categoryId: data.items[0] ? String(data.items[0].id) : "",
            },
      );
    })();
  }, []);

  async function uploadCover(file: File) {
    setCoverUploading(true);
    setStatus({ text: "" });
    try {
      const payload = new FormData();
      payload.set("kind", "cover");
      payload.set("file", file);
      const response = await fetch("/api/admin/blog/media", {
        method: "POST",
        body: payload,
      });
      const data = (await response.json()) as {
        ok?: boolean;
        url?: string;
        error?: string;
      };
      if (!response.ok || !data.url) {
        setStatus({
          text: data.error || "Could not upload cover image.",
          tone: "error",
        });
        return;
      }
      setForm((prev) => ({
        ...prev,
        image: data.url!,
        imageAlt: prev.imageAlt || file.name.replace(/\.[^.]+$/, ""),
      }));
      setStatus({ text: "Cover image uploaded to Spaces." });
    } catch {
      setStatus({ text: "Network error while uploading cover.", tone: "error" });
    } finally {
      setCoverUploading(false);
      if (coverInputRef.current) coverInputRef.current.value = "";
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setStatus({ text: "" });

    const excerpt =
      form.excerpt.trim() || summaryFromBody(form.body) || form.title.trim();

    const payload = {
      slug: form.slug.trim() || slugifyBlogValue(form.title),
      categoryId: Number(form.categoryId),
      title: form.title.trim(),
      excerpt,
      body: form.body,
      isoDate: form.isoDate.trim(),
      readTime: form.readTime.trim() || "5 min",
      image: form.image.trim(),
      imageAlt: form.imageAlt.trim() || form.title.trim(),
      keywords: form.keywords.trim(),
      status: form.status,
      featured: form.featured,
      authorTrainerId: form.authorTrainerId,
    };

    try {
      const url =
        editingId !== null
          ? `/api/admin/blog/posts/${editingId}`
          : "/api/admin/blog/posts";
      const response = await fetch(url, {
        method: editingId !== null ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        post?: BlogPostRecord;
      };
      if (!response.ok || !data.post) {
        setStatus({
          text: data.error || "Could not save post.",
          tone: "error",
        });
        return;
      }
      router.push(ADMIN_BLOG_PATH);
      router.refresh();
    } catch {
      setStatus({ text: "Network error while saving.", tone: "error" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell
      title={mode === "edit" ? "Edit post" : "New post"}
      eyebrow="Content"
      actions={
        <>
          <Link className={adminStyles.quiet} href={ADMIN_BLOG_PATH}>
            All posts
          </Link>
          <Link className={adminStyles.quiet} href={ADMIN_BLOG_CATEGORIES_PATH}>
            Categories
          </Link>
        </>
      }
    >
      <form className={styles.formStack} onSubmit={handleSubmit}>
        <div
          className={`${adminStyles.card} ${adminStyles.cardFlush} ${styles.formHeaderCard}`}
        >
          <div className={adminStyles.cardHeader}>
            <div>
              <h2 className={adminStyles.cardTitle}>
                {mode === "edit" ? "Edit post" : "Create post"}
              </h2>
              <p className={adminStyles.cardHint}>
                Published = public listing. Archive hides from the site; draft stays
                admin-only.
              </p>
            </div>
            <div className={adminStyles.actions}>
              <button
                className={adminStyles.button}
                type="submit"
                disabled={saving || coverUploading || categories.length === 0}
              >
                {saving
                  ? "Saving…"
                  : mode === "edit"
                    ? "Update post"
                    : "Create post"}
              </button>
              <Link className={adminStyles.quiet} href={ADMIN_BLOG_PATH}>
                Cancel
              </Link>
            </div>
          </div>
          {status.text ? (
            <div className={adminStyles.cardBody}>
              <p
                className={adminStyles.status}
                data-tone={status.tone === "error" ? "error" : undefined}
                role="status"
                style={{ marginTop: 0 }}
              >
                {status.text}
              </p>
            </div>
          ) : null}
        </div>

        <section className={`${adminStyles.card} ${adminStyles.cardFlush}`}>
          <div className={adminStyles.cardHeader}>
            <div>
              <h3 className={adminStyles.cardTitle}>Basics</h3>
              <p className={adminStyles.cardHint}>
                Title, slug, category, and publishing metadata.
              </p>
            </div>
          </div>
          <div className={adminStyles.cardBody}>
            <div className={styles.formGrid}>
              <label className={`${adminStyles.field} ${styles.fullSpan}`}>
                Title *
                <input
                  className={adminStyles.control}
                  required
                  value={form.title}
                  onChange={(event) => {
                    const title = event.target.value;
                    setForm((prev) => ({
                      ...prev,
                      title,
                      slug:
                        mode === "create"
                          ? slugifyBlogValue(title)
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

              <div className={`${styles.categoryInline} ${styles.fullSpan}`}>
                <label className={adminStyles.field}>
                  Category *
                  <select
                    className={adminStyles.control}
                    required
                    value={form.categoryId}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        categoryId: event.target.value,
                      }))
                    }
                  >
                    {categories.length === 0 ? (
                      <option value="">Add a category below</option>
                    ) : null}
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  className={styles.inlineAddBtn}
                  onClick={() => setAddingCategory((open) => !open)}
                >
                  {addingCategory ? "Close" : "+ New category"}
                </button>
              </div>

              {addingCategory ? (
                <div className={styles.inlinePanel}>
                  <label className={adminStyles.field}>
                    New category label *
                    <input
                      className={adminStyles.control}
                      value={newCategoryLabel}
                      placeholder="e.g. Cold Brew"
                      onChange={(event) =>
                        setNewCategoryLabel(event.target.value)
                      }
                    />
                  </label>
                  <div className={adminStyles.field}>
                    <span>Badge color</span>
                    <div className={styles.badgeSwatches}>
                      {BADGE_COLOR_PRESETS.map((preset) => {
                        const active =
                          normalizeBadgeHex(newCategoryHex) === preset.hex;
                        return (
                          <button
                            key={preset.hex}
                            type="button"
                            title={preset.label}
                            className={`${styles.badgeSwatch} ${
                              active ? styles.badgeSwatchActive : ""
                            }`.trim()}
                            style={{ background: preset.hex }}
                            onClick={() => setNewCategoryHex(preset.hex)}
                          />
                        );
                      })}
                    </div>
                    <div className={styles.badgeHexRow}>
                      <input
                        className={styles.badgeNativeColor}
                        type="color"
                        value={normalizeBadgeHex(newCategoryHex)}
                        onChange={(event) =>
                          setNewCategoryHex(
                            normalizeBadgeHex(event.target.value),
                          )
                        }
                      />
                      <input
                        className={styles.badgeHexInput}
                        value={newCategoryHex}
                        onChange={(event) =>
                          setNewCategoryHex(event.target.value)
                        }
                        onBlur={() =>
                          setNewCategoryHex(normalizeBadgeHex(newCategoryHex))
                        }
                      />
                    </div>
                  </div>
                  <div className={styles.inlinePanelActions}>
                    <button
                      type="button"
                      className={adminStyles.button}
                      disabled={savingCategory}
                      onClick={() => void createCategoryInline()}
                    >
                      {savingCategory ? "Adding…" : "Add category"}
                    </button>
                    <button
                      type="button"
                      className={adminStyles.quiet}
                      onClick={() => setAddingCategory(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : null}

              <label className={adminStyles.field}>
                Written by *
                <select
                  className={adminStyles.control}
                  required
                  value={form.authorTrainerId}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      authorTrainerId: event.target.value,
                    }))
                  }
                >
                  {AUTHOR_OPTIONS.map((author) => (
                    <option key={author.id} value={author.id}>
                      {author.name} — {author.role}
                    </option>
                  ))}
                </select>
              </label>

              <label className={adminStyles.field}>
                Status
                <select
                  className={adminStyles.control}
                  value={form.status}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      status: event.target.value as FormState["status"],
                    }))
                  }
                >
                  <option value="draft">Draft (admin only)</option>
                  <option value="published">Published (public listing)</option>
                  <option value="archived">Archived (hidden from site)</option>
                </select>
              </label>

              <label className={adminStyles.field}>
                Publish date
                <input
                  className={adminStyles.control}
                  type="date"
                  value={form.isoDate}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      isoDate: event.target.value,
                    }))
                  }
                />
              </label>

              <label className={adminStyles.field}>
                Read time
                <input
                  className={adminStyles.control}
                  value={form.readTime}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      readTime: event.target.value,
                    }))
                  }
                />
              </label>

              <label className={`${adminStyles.field} ${styles.fullSpan}`}>
                Hub summary
                <textarea
                  className={adminStyles.textarea}
                  rows={3}
                  value={form.excerpt}
                  placeholder="Optional. Short blurb on /blog cards — leave blank to auto-use the start of the body."
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      excerpt: event.target.value,
                    }))
                  }
                />
                <span className={styles.hint} style={{ marginBottom: 0 }}>
                  Shown under the title on the public blog hub / featured card.
                  Not the full article.
                </span>
              </label>
            </div>
          </div>
        </section>

        <section className={`${adminStyles.card} ${adminStyles.cardFlush}`}>
          <div className={adminStyles.cardHeader}>
            <div>
              <h3 className={adminStyles.cardTitle}>Cover</h3>
              <p className={adminStyles.cardHint}>
                Hero image for the public article page.
              </p>
            </div>
          </div>
          <div className={adminStyles.cardBody}>
            <div className={styles.formGrid}>
              <div className={`${adminStyles.field} ${styles.fullSpan}`}>
                <span>Cover image (Spaces upload)</span>
                <AdminFileField
                  inputRef={coverInputRef}
                  accept="image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif"
                  disabled={coverUploading || saving}
                  chooseLabel="Choose image"
                  hint={
                    coverUploading
                      ? "Uploading cover…"
                      : "JPG/PNG/WEBP/GIF up to 8 MB. Same Spaces bucket as certificates."
                  }
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) void uploadCover(file);
                  }}
                />
                {form.image ? (
                  <div className={styles.coverPreviewRow}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={form.image}
                      alt={form.imageAlt || "Cover preview"}
                      className={styles.coverPreview}
                    />
                    <div className={styles.rowActions}>
                      <a
                        className={styles.miniBtn}
                        href={form.image}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Open ↗
                      </a>
                      <button
                        type="button"
                        className={`${styles.miniBtn} ${styles.miniDanger}`}
                        onClick={() =>
                          setForm((prev) => ({ ...prev, image: "" }))
                        }
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>

              <label className={`${adminStyles.field} ${styles.fullSpan}`}>
                Cover alt text
                <input
                  className={adminStyles.control}
                  value={form.imageAlt}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      imageAlt: event.target.value,
                    }))
                  }
                />
              </label>
            </div>
          </div>
        </section>

        <section className={`${adminStyles.card} ${adminStyles.cardFlush}`}>
          <div className={adminStyles.cardHeader}>
            <div>
              <h3 className={adminStyles.cardTitle}>Body</h3>
              <p className={adminStyles.cardHint}>
                Full article (Markdown). Headings include H1–H4.
              </p>
            </div>
          </div>
          <div className={adminStyles.cardBody}>
            <div className={styles.formGrid}>
              <div className={`${adminStyles.field} ${styles.fullSpan}`}>
                <span>Description (Markdown)</span>
                <BlogMarkdownEditor
                  editorKey={editingId ?? "new"}
                  value={form.body}
                  disabled={saving}
                  onChange={(body) => setForm((prev) => ({ ...prev, body }))}
                />
              </div>

              <label className={`${adminStyles.field} ${styles.fullSpan}`}>
                Keywords (comma separated)
                <input
                  className={adminStyles.control}
                  value={form.keywords}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      keywords: event.target.value,
                    }))
                  }
                />
              </label>

              <label className={`${styles.checkRow} ${styles.fullSpan}`}>
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      featured: event.target.checked,
                    }))
                  }
                />
                Featured on blog hub
              </label>
            </div>
          </div>
        </section>
      </form>
    </AdminShell>
  );
}
