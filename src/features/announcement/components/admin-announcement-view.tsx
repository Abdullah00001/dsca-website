/**
 * @fileoverview Admin editor for the site announcement bar.
 * @module features/announcement/components/admin-announcement-view
 */

"use client";

import { useState, type FormEvent } from "react";
import { AdminShell } from "@/components/admin";
import adminStyles from "@/features/legal/components/admin.module.css";
import styles from "@/features/blog/styles/admin-blog.module.css";
import type { AnnouncementRecord } from "@/libs/db/announcement";

export type AdminAnnouncementViewProps = {
  initial: AnnouncementRecord;
};

/**
 * Toggle + copy form for the fixed announcement strip above the public navbar.
 */
export function AdminAnnouncementView({
  initial,
}: AdminAnnouncementViewProps) {
  const [enabled, setEnabled] = useState(initial.enabled);
  const [message, setMessage] = useState(initial.message);
  const [linkHref, setLinkHref] = useState(initial.linkHref);
  const [linkLabel, setLinkLabel] = useState(initial.linkLabel);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ text: string; tone?: "error" }>({
    text: "",
  });

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = message.trim();
    if (enabled && !trimmed) {
      setStatus({
        text: "Add a message before turning the bar on.",
        tone: "error",
      });
      return;
    }

    setSaving(true);
    setStatus({ text: "" });
    try {
      const response = await fetch("/api/admin/announcement", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled,
          message: trimmed,
          linkHref: linkHref.trim(),
          linkLabel: linkLabel.trim(),
          dismissible: false,
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        announcement?: AnnouncementRecord;
      };
      if (!response.ok || !data.announcement) {
        setStatus({
          text: data.error || "Could not save announcement.",
          tone: "error",
        });
        return;
      }
      setEnabled(data.announcement.enabled);
      setMessage(data.announcement.message);
      setLinkHref(data.announcement.linkHref);
      setLinkLabel(data.announcement.linkLabel);
      setStatus({
        text: data.announcement.enabled
          ? "Announcement is live on the site."
          : "Saved. Announcement bar is off.",
      });
    } catch {
      setStatus({ text: "Network error while saving.", tone: "error" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell
      title="Announcement bar"
      crumbs={[{ label: "Announcement" }]}
      badge={enabled ? "On" : "Off"}
    >
      <form
        className={`${adminStyles.card} ${adminStyles.cardFlush}`}
        onSubmit={(event) => void onSubmit(event)}
      >
        <div className={adminStyles.cardHeader}>
          <div>
            <h2 className={adminStyles.cardTitle}>Site announcement</h2>
            <p className={adminStyles.cardHint}>
              Thin strip above the public navbar. Keep it to one short line.
            </p>
          </div>
          <button
            type="submit"
            className={adminStyles.button}
            disabled={saving}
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
            >
              {status.text}
            </p>
          ) : null}

          <div className={styles.formGrid}>
            <label className={`${adminStyles.field} ${styles.fullSpan}`}>
              <span className={styles.toggleRow}>
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(event) => setEnabled(event.target.checked)}
                />
                Show announcement bar on the public site
              </span>
            </label>

            <label className={`${adminStyles.field} ${styles.fullSpan}`}>
              Message *
              <input
                className={adminStyles.control}
                value={message}
                maxLength={180}
                placeholder="e.g. New barista batch starts 15 April — seats limited"
                onChange={(event) => setMessage(event.target.value)}
              />
              <span className={styles.hint} style={{ marginBottom: 0 }}>
                {message.trim().length}/180 · shown as one line on desktop.
              </span>
            </label>

            <label className={adminStyles.field}>
              CTA label (optional)
              <input
                className={adminStyles.control}
                value={linkLabel}
                maxLength={40}
                placeholder="Enrol now"
                onChange={(event) => setLinkLabel(event.target.value)}
              />
            </label>

            <label className={adminStyles.field}>
              CTA link (optional)
              <input
                className={adminStyles.control}
                value={linkHref}
                maxLength={240}
                placeholder="/#enrol or https://…"
                onChange={(event) => setLinkHref(event.target.value)}
              />
            </label>
          </div>

          <div className={styles.announcePreview} aria-hidden="true">
            <p className={styles.announcePreviewLabel}>Preview</p>
            <div className={styles.announcePreviewBar}>
              <span>
                {message.trim() || "Your announcement message goes here"}
              </span>
              {linkLabel.trim() && linkHref.trim() ? (
                <span className={styles.announcePreviewCta}>
                  {linkLabel.trim()} →
                </span>
              ) : null}
            </div>
          </div>
        </div>
      </form>
    </AdminShell>
  );
}
