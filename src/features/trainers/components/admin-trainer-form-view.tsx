/**
 * @fileoverview Simple admin create/edit form for one trainer.
 * @module features/trainers/components/admin-trainer-form-view
 */

"use client";

import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminFileField, AdminShell } from "@/components/admin";
import { BlogMarkdownEditor } from "@/features/blog/components/blog-markdown-editor";
import { slugifyBlogValue } from "@/features/blog/lib/blog-body";
import adminStyles from "@/features/legal/components/admin.module.css";
import styles from "@/features/blog/styles/admin-blog.module.css";
import {
  buildTrainerProfileFromSimple,
  trainerBodyMarkdown,
} from "@/features/trainers/lib/default-trainer-profile";
import { ADMIN_TRAINERS_PATH } from "@/libs/admin-paths";
import type { TrainerRecord } from "@/libs/db/trainers";

const MAX_FOCUS_CHIPS = 3;
/** Keeps roster pills readable on phone widths with uppercase tracking. */
const MAX_FOCUS_CHIP_CHARS = 22;

type FaqItem = { id: string; question: string; answer: string };

type FormState = {
  name: string;
  image: string;
  role: string;
  pageTitle: string;
  titleHighlight: string;
  shortDescription: string;
  fullDescription: string;
  focus: string[];
  sortOrder: string;
  slug: string;
  status: "draft" | "published" | "archived";
  faq: FaqItem[];
};

function renderTitlePreview(title: string, highlight: string) {
  const cleanTitle = title.trim();
  const cleanHighlight = highlight.trim();
  if (!cleanTitle) {
    return <span style={{ opacity: 0.65 }}>Page title preview…</span>;
  }
  if (!cleanHighlight) return cleanTitle;
  const idx = cleanTitle.indexOf(cleanHighlight);
  if (idx < 0) return cleanTitle;
  return (
    <>
      {cleanTitle.slice(0, idx)}
      <em>{cleanHighlight}</em>
      {cleanTitle.slice(idx + cleanHighlight.length)}
    </>
  );
}

function newFaqId() {
  return `faq-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function recordToForm(trainer: TrainerRecord): FormState {
  const profile = trainer.profile;
  const faqItems = (profile?.faq.items ?? []).map(([question, answer]) => ({
    id: newFaqId(),
    question,
    answer,
  }));

  return {
    name: trainer.name,
    image: trainer.image,
    role: trainer.role,
    // Page title = public hero H1 (not the SEO meta title).
    pageTitle: profile?.hero.title ?? profile?.meta.title ?? "",
    titleHighlight: profile?.hero.accent ?? "",
    shortDescription: trainer.bio,
    fullDescription: trainerBodyMarkdown(profile) || trainer.bio,
    focus: trainer.focus
      .map((item) => item.trim().slice(0, MAX_FOCUS_CHIP_CHARS))
      .filter(Boolean)
      .slice(0, MAX_FOCUS_CHIPS),
    sortOrder: String(trainer.sortOrder),
    slug: trainer.slug,
    status: trainer.status,
    faq: faqItems.length > 0 ? faqItems : [{ id: newFaqId(), question: "", answer: "" }],
  };
}

const EMPTY_FORM: FormState = {
  name: "",
  image: "",
  role: "",
  pageTitle: "",
  titleHighlight: "",
  shortDescription: "",
  fullDescription: "",
  focus: [],
  sortOrder: "0",
  slug: "",
  status: "draft",
  faq: [{ id: newFaqId(), question: "", answer: "" }],
};

export type AdminTrainerFormViewProps = {
  mode: "create" | "edit";
  initialTrainer?: TrainerRecord | null;
};

/**
 * Simple trainer editor: name, image, designation, page title, descriptions,
 * order, slug, status, and a modern FAQ list.
 */
export function AdminTrainerFormView({
  mode,
  initialTrainer = null,
}: AdminTrainerFormViewProps) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(() =>
    initialTrainer ? recordToForm(initialTrainer) : EMPTY_FORM,
  );
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<{ text: string; tone?: "error" }>({
    text: "",
  });
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [focusDraft, setFocusDraft] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  function addFocusChip(raw: string) {
    const value = raw.trim().replace(/\s+/g, " ").slice(0, MAX_FOCUS_CHIP_CHARS);
    if (!value) return;
    setForm((prev) => {
      if (prev.focus.length >= MAX_FOCUS_CHIPS) return prev;
      const exists = prev.focus.some(
        (item) => item.toLowerCase() === value.toLowerCase(),
      );
      if (exists) return prev;
      return { ...prev, focus: [...prev.focus, value].slice(0, MAX_FOCUS_CHIPS) };
    });
    setFocusDraft("");
  }

  function removeFocusChip(value: string) {
    setForm((prev) => ({
      ...prev,
      focus: prev.focus.filter((item) => item !== value),
    }));
  }

  function onFocusKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      addFocusChip(focusDraft);
      return;
    }
    if (event.key === "Backspace" && !focusDraft && form.focus.length > 0) {
      removeFocusChip(form.focus[form.focus.length - 1]!);
    }
  }

  async function uploadPortrait(file: File) {
    setUploading(true);
    setStatus({ text: "" });
    try {
      const payload = new FormData();
      payload.set("file", file);
      const response = await fetch("/api/admin/trainers/media", {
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
          text: data.error || "Could not upload image.",
          tone: "error",
        });
        return;
      }
      setForm((prev) => ({ ...prev, image: data.url! }));
      setStatus({ text: "Image uploaded." });
    } catch {
      setStatus({ text: "Network error while uploading.", tone: "error" });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function updateFaq(id: string, patch: Partial<FaqItem>) {
    setForm((prev) => ({
      ...prev,
      faq: prev.faq.map((item) =>
        item.id === id ? { ...item, ...patch } : item,
      ),
    }));
  }

  function addFaq() {
    setForm((prev) => ({
      ...prev,
      faq: [...prev.faq, { id: newFaqId(), question: "", answer: "" }],
    }));
  }

  function removeFaq(id: string) {
    setForm((prev) => {
      const next = prev.faq.filter((item) => item.id !== id);
      return {
        ...prev,
        faq:
          next.length > 0
            ? next
            : [{ id: newFaqId(), question: "", answer: "" }],
      };
    });
  }

  function moveFaq(id: string, direction: -1 | 1) {
    setForm((prev) => {
      const index = prev.faq.findIndex((item) => item.id === id);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= prev.faq.length) return prev;
      const next = [...prev.faq];
      const [row] = next.splice(index, 1);
      next.splice(target, 0, row);
      return { ...prev, faq: next };
    });
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setStatus({ text: "" });

    const name = form.name.trim();
    const role = form.role.trim();
    const slug =
      slugifyBlogValue(form.slug || name) || slugifyBlogValue(name);
    const trainerKey =
      slugifyBlogValue(slug).replace(/-/g, "") ||
      slug.replace(/-/g, "") ||
      "trainer";
    const shortDescription = form.shortDescription.trim();
    const fullDescription = form.fullDescription.trim();
    const pageTitle = form.pageTitle.trim();
    const titleHighlight = form.titleHighlight.trim();

    if (!name || !slug) {
      setStatus({ text: "Full name and slug are required.", tone: "error" });
      setSaving(false);
      return;
    }

    if (
      titleHighlight &&
      pageTitle &&
      !pageTitle.replace(/\s*\|\s*DSCA\s*$/i, "").includes(titleHighlight)
    ) {
      setStatus({
        text: "Title highlight must be copied exactly from the page title.",
        tone: "error",
      });
      setSaving(false);
      return;
    }

    const profile = buildTrainerProfileFromSimple(
      {
        slug,
        name,
        role,
        pageTitle,
        titleHighlight,
        shortDescription,
        fullDescription,
        faq: form.faq.map(({ question, answer }) => ({ question, answer })),
      },
      initialTrainer?.profile,
    );

    const body = {
      trainerKey: initialTrainer?.trainerKey || trainerKey,
      slug,
      name,
      role,
      bio: shortDescription,
      focus: form.focus
        .map((item) => item.trim().slice(0, MAX_FOCUS_CHIP_CHARS))
        .filter(Boolean)
        .slice(0, MAX_FOCUS_CHIPS),
      tone: initialTrainer?.tone || "c1",
      image: form.image.trim(),
      imageAlt: `${name}${role ? `, ${role}` : ""}`,
      sortOrder: Number(form.sortOrder) || 0,
      status: form.status,
      profile,
    };

    try {
      const response = await fetch(
        mode === "create"
          ? "/api/admin/trainers"
          : `/api/admin/trainers/${initialTrainer!.id}`,
        {
          method: mode === "create" ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        },
      );
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
      };
      if (!response.ok) {
        setStatus({
          text: data.error || "Could not save trainer.",
          tone: "error",
        });
        return;
      }
      router.push(ADMIN_TRAINERS_PATH);
      router.refresh();
    } catch {
      setStatus({ text: "Network error while saving.", tone: "error" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell
      title={mode === "create" ? "New trainer" : form.name || "Edit trainer"}
      eyebrow="Content"
      badge={mode === "create" ? "Create" : "Edit"}
      actions={
        <Link className={adminStyles.quiet} href={ADMIN_TRAINERS_PATH}>
          Back to list
        </Link>
      }
    >
      <form
        className={`${adminStyles.card} ${adminStyles.cardFlush}`}
        onSubmit={(event) => void onSubmit(event)}
      >
        <div className={adminStyles.cardHeader}>
          <div>
            <h2 className={adminStyles.cardTitle}>Trainer</h2>
            <p className={adminStyles.cardHint}>
              Keep it simple — fill these fields and publish when ready.
            </p>
          </div>
          <button
            className={adminStyles.button}
            type="submit"
            disabled={saving || uploading}
          >
            {saving ? "Saving…" : "Save"}
          </button>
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

          <div className={styles.formGrid}>
            <label className={adminStyles.field}>
              Full name
              <input
                className={adminStyles.control}
                value={form.name}
                onChange={(event) => {
                  const name = event.target.value;
                  setForm((prev) => ({
                    ...prev,
                    name,
                    slug: slugTouched ? prev.slug : slugifyBlogValue(name),
                  }));
                }}
                required
              />
            </label>

            <label className={adminStyles.field}>
              Designation
              <input
                className={adminStyles.control}
                value={form.role}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, role: event.target.value }))
                }
                placeholder="e.g. Brewing Specialist"
              />
            </label>

            <label className={adminStyles.field}>
              Slug
              <input
                className={adminStyles.control}
                value={form.slug}
                onChange={(event) => {
                  setSlugTouched(true);
                  setForm((prev) => ({
                    ...prev,
                    slug: slugifyBlogValue(event.target.value),
                  }));
                }}
                required
              />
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
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </label>

            <label className={adminStyles.field}>
              Order
              <input
                className={adminStyles.control}
                type="number"
                value={form.sortOrder}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    sortOrder: event.target.value,
                  }))
                }
              />
            </label>

            <label className={`${adminStyles.field} ${styles.fullSpan}`}>
              Page title (hero headline)
              <input
                className={adminStyles.control}
                value={form.pageTitle}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    pageTitle: event.target.value,
                  }))
                }
                placeholder="Mehedy Hasan, Head of Operations and Barista Trainer at DSCA"
              />
            </label>

            <label className={`${adminStyles.field} ${styles.fullSpan}`}>
              Title highlight
              <input
                className={adminStyles.control}
                value={form.titleHighlight}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    titleHighlight: event.target.value,
                  }))
                }
                placeholder="Head of Operations"
              />
            </label>
            <div className={styles.fullSpan}>
              <p className={styles.hint}>
                Copy the exact words from the page title that should show in gold
                italic on the public page.
              </p>
              <div className={styles.titlePreview} aria-live="polite">
                {renderTitlePreview(form.pageTitle, form.titleHighlight)}
              </div>
              {form.titleHighlight.trim() &&
              form.pageTitle.trim() &&
              !form.pageTitle
                .trim()
                .replace(/\s*\|\s*DSCA\s*$/i, "")
                .includes(form.titleHighlight.trim()) ? (
                <p className={styles.titlePreviewWarn}>
                  Highlight text was not found in the page title.
                </p>
              ) : null}
            </div>

            <label className={`${adminStyles.field} ${styles.fullSpan}`}>
              Short description
              <textarea
                className={adminStyles.control}
                rows={2}
                value={form.shortDescription}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    shortDescription: event.target.value,
                  }))
                }
              />
            </label>

            <div className={`${adminStyles.field} ${styles.fullSpan}`}>
              <span>
                Focus chips (max {MAX_FOCUS_CHIPS}, {MAX_FOCUS_CHIP_CHARS} chars
                each)
              </span>
              <div className={styles.chipField}>
                <div className={styles.chipList}>
                  {form.focus.map((chip) => (
                    <span key={chip} className={styles.chip} title={chip}>
                      {chip}
                      <button
                        type="button"
                        className={styles.chipRemove}
                        aria-label={`Remove ${chip}`}
                        onClick={() => removeFocusChip(chip)}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <input
                  className={styles.chipInput}
                  value={focusDraft}
                  maxLength={MAX_FOCUS_CHIP_CHARS}
                  onChange={(event) =>
                    setFocusDraft(
                      event.target.value.slice(0, MAX_FOCUS_CHIP_CHARS),
                    )
                  }
                  onKeyDown={onFocusKeyDown}
                  onBlur={() => addFocusChip(focusDraft)}
                  disabled={form.focus.length >= MAX_FOCUS_CHIPS || saving}
                  placeholder={
                    form.focus.length >= MAX_FOCUS_CHIPS
                      ? "Maximum 3 chips"
                      : "Type a chip and press Enter"
                  }
                />
              </div>
              <div className={styles.chipMeta}>
                <p className={styles.hint} style={{ margin: 0 }}>
                  Keep chips short so cards stay clean on phone. Example:
                  Espresso technique
                </p>
                <span className={styles.hint} style={{ margin: 0 }}>
                  {form.focus.length}/{MAX_FOCUS_CHIPS} · {focusDraft.length}/
                  {MAX_FOCUS_CHIP_CHARS}
                </span>
              </div>
            </div>

            <div className={`${adminStyles.field} ${styles.fullSpan}`}>
              <span>Full description (Markdown)</span>
              <BlogMarkdownEditor
                id="trainer-body-editor"
                editorKey={initialTrainer?.id ?? "new"}
                value={form.fullDescription}
                disabled={saving}
                onChange={(fullDescription) =>
                  setForm((prev) => ({ ...prev, fullDescription }))
                }
              />
            </div>
          </div>

          <p className={styles.sectionLabel}>Image</p>
          <AdminFileField
            inputRef={fileRef}
            accept="image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif"
            disabled={uploading || saving}
            chooseLabel="Choose image"
            emptyLabel={uploading ? "Uploading…" : "No file chosen"}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void uploadPortrait(file);
            }}
          />
          {form.image ? (
            <div className={styles.coverPreviewRow}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={form.image}
                alt={form.name || "Portrait"}
                className={styles.coverPreview}
              />
              <button
                type="button"
                className={styles.miniBtn}
                onClick={() => setForm((prev) => ({ ...prev, image: "" }))}
              >
                Clear
              </button>
            </div>
          ) : null}

          <div className={styles.faqBlock}>
            <div className={styles.faqHead}>
              <div>
                <p className={styles.sectionLabel} style={{ margin: 0 }}>
                  FAQ
                </p>
                <p className={styles.faqHint}>
                  Add questions visitors ask. Reorder with the arrows.
                </p>
              </div>
              <button
                type="button"
                className={styles.miniBtn}
                onClick={addFaq}
              >
                + Add question
              </button>
            </div>

            <ul className={styles.faqList}>
              {form.faq.map((item, index) => (
                <li key={item.id} className={styles.faqCard}>
                  <div className={styles.faqCardTop}>
                    <span className={styles.faqIndex}>Q{index + 1}</span>
                    <div className={styles.faqCardActions}>
                      <button
                        type="button"
                        className={styles.miniBtn}
                        disabled={index === 0}
                        onClick={() => moveFaq(item.id, -1)}
                        aria-label="Move up"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className={styles.miniBtn}
                        disabled={index === form.faq.length - 1}
                        onClick={() => moveFaq(item.id, 1)}
                        aria-label="Move down"
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        className={`${styles.miniBtn} ${styles.miniDanger}`}
                        onClick={() => removeFaq(item.id)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <label className={adminStyles.field}>
                    Question
                    <input
                      className={adminStyles.control}
                      value={item.question}
                      onChange={(event) =>
                        updateFaq(item.id, { question: event.target.value })
                      }
                      placeholder="What do people ask?"
                    />
                  </label>
                  <label className={adminStyles.field}>
                    Answer
                    <textarea
                      className={adminStyles.control}
                      rows={3}
                      value={item.answer}
                      onChange={(event) =>
                        updateFaq(item.id, { answer: event.target.value })
                      }
                      placeholder="Short clear answer"
                    />
                  </label>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </form>
    </AdminShell>
  );
}
