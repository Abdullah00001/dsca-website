/**
 * @fileoverview Markdown editor for one legal document.
 * @module features/legal/components/legal-editor
 */

"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AdminShell } from "@/components/admin";
import { LEGAL_PAGES, type LegalSlug } from "@/features/legal/lib/legal-slugs";
import styles from "@/features/legal/components/admin.module.css";

/**
 * Props for {@link LegalEditor}.
 */
export type LegalEditorProps = {
  slug: LegalSlug;
  initialBody: string;
  updatedLabel: string;
};

/**
 * Edits one MDX document and saves it through the admin API.
 */
export function LegalEditor({
  slug,
  initialBody,
  updatedLabel,
}: LegalEditorProps) {
  const page = LEGAL_PAGES[slug];
  const [body, setBody] = useState(initialBody);
  const [updated, setUpdated] = useState(updatedLabel);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setError(false);
    try {
      const response = await fetch(`/api/admin/legal/${slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body }),
      });
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        updatedLabel?: string;
      } | null;
      if (!response.ok) {
        setError(true);
        setMessage(payload?.error ?? "Could not save.");
        return;
      }
      if (payload?.updatedLabel) {
        setUpdated(payload.updatedLabel);
      }
      setMessage("Saved.");
    } catch {
      setError(true);
      setMessage("Could not save. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <AdminShell
      title={page.title}
      eyebrow="Legal"
      badge={`Updated ${updated}`}
      actions={
        <Link className={styles.quiet} href={page.href} target="_blank" rel="noreferrer">
          View page
        </Link>
      }
    >
      <form className={styles.card} onSubmit={onSubmit}>
        <p className={styles.status} style={{ marginTop: 0, marginBottom: 12 }}>
          Start each section with a <code>##</code> heading. That heading shows in the
          public contents list.
        </p>
        <label className={styles.field}>
          Document body
          <textarea
            className={styles.editor}
            name="body"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            spellCheck
            required
          />
        </label>
        <div className={styles.actions}>
          <button className={styles.button} type="submit" disabled={pending}>
            {pending ? "Saving…" : "Save document"}
          </button>
        </div>
        <p
          className={styles.status}
          data-tone={error ? "error" : undefined}
          role="status"
        >
          {message}
        </p>
      </form>
    </AdminShell>
  );
}
