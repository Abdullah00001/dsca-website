/**
 * @fileoverview Admin editor for the image-only offer popup.
 * @module features/offer/components/admin-offer-view
 */

"use client";

import { useRef, useState, type FormEvent } from "react";
import { AdminFileField, AdminShell } from "@/components/admin";
import adminStyles from "@/features/legal/components/admin.module.css";
import styles from "@/features/blog/styles/admin-blog.module.css";
import type { OfferRecord } from "@/libs/db/offer";

export type AdminOfferViewProps = {
  initial: OfferRecord;
};

/**
 * On/off + creative image (optional click link + delay).
 */
export function AdminOfferView({ initial }: AdminOfferViewProps) {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [enabled, setEnabled] = useState(initial.enabled);
  const [linkHref, setLinkHref] = useState(initial.linkHref);
  const [imageUrl, setImageUrl] = useState(initial.imageUrl);
  const [delayMs, setDelayMs] = useState(String(initial.delayMs));
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ text: string; tone?: "error" }>({
    text: "",
  });

  async function uploadImage(file: File) {
    setUploading(true);
    setStatus({ text: "" });
    try {
      const payload = new FormData();
      payload.set("file", file);
      const response = await fetch("/api/admin/offer/media", {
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
      setImageUrl(data.url);
      setStatus({ text: "Offer image uploaded." });
    } catch {
      setStatus({ text: "Network error while uploading.", tone: "error" });
    } finally {
      setUploading(false);
      if (imageInputRef.current) imageInputRef.current.value = "";
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    const image = imageUrl.trim();
    if (enabled && !image) {
      setStatus({
        text: "Upload an image before turning the popup on.",
        tone: "error",
      });
      return;
    }

    setSaving(true);
    setStatus({ text: "" });
    try {
      const response = await fetch("/api/admin/offer", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enabled,
          eyebrow: "",
          title: "",
          message: "",
          linkHref: linkHref.trim(),
          linkLabel: "",
          imageUrl: image,
          delayMs: Number(delayMs) || 5000,
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        offer?: OfferRecord;
      };
      if (!response.ok || !data.offer) {
        setStatus({
          text: data.error || "Could not save offer.",
          tone: "error",
        });
        return;
      }
      setEnabled(data.offer.enabled);
      setLinkHref(data.offer.linkHref);
      setImageUrl(data.offer.imageUrl);
      setDelayMs(String(data.offer.delayMs));
      setStatus({
        text: data.offer.enabled
          ? "Offer popup is live on the site."
          : "Saved. Offer popup is off.",
      });
    } catch {
      setStatus({ text: "Network error while saving.", tone: "error" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminShell
      title="Offer popup"
      crumbs={[{ label: "Offer popup" }]}
      badge={enabled ? "On" : "Off"}
    >
      <form
        className={`${adminStyles.card} ${adminStyles.cardFlush}`}
        onSubmit={(event) => void onSubmit(event)}
      >
        <div className={adminStyles.cardHeader}>
          <div>
            <h2 className={adminStyles.cardTitle}>Promo image</h2>
            <p className={adminStyles.cardHint}>
              Just one creative — shown once per session. Close button only; put
              all copy inside the image.
            </p>
          </div>
          <button
            type="submit"
            className={adminStyles.button}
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
                Show offer popup on the public site
              </span>
            </label>

            <label className={adminStyles.field}>
              Delay (ms)
              <input
                className={adminStyles.control}
                type="number"
                min={0}
                max={15000}
                step={500}
                value={delayMs}
                onChange={(event) => setDelayMs(event.target.value)}
              />
            </label>

            <label className={adminStyles.field}>
              Click link (optional)
              <input
                className={adminStyles.control}
                value={linkHref}
                maxLength={240}
                placeholder="/#enrol"
                onChange={(event) => setLinkHref(event.target.value)}
              />
            </label>

            <div className={`${adminStyles.field} ${styles.fullSpan}`}>
              <span>Offer image *</span>
              <AdminFileField
                inputRef={imageInputRef}
                accept="image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif"
                disabled={uploading || saving}
                chooseLabel="Choose image"
                hint={
                  uploading
                    ? "Uploading…"
                    : "Full creative JPG/PNG/WEBP/GIF · max 8 MB."
                }
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void uploadImage(file);
                }}
              />
              {imageUrl ? (
                <div className={styles.coverPreviewRow}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageUrl}
                    alt="Offer preview"
                    className={styles.coverPreview}
                  />
                  <div className={styles.rowActions}>
                    <a
                      className={styles.miniBtn}
                      href={imageUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open ↗
                    </a>
                    <button
                      type="button"
                      className={`${styles.miniBtn} ${styles.miniDanger}`}
                      onClick={() => setImageUrl("")}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </form>
    </AdminShell>
  );
}
