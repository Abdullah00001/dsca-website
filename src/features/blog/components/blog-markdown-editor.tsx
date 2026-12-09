/**
 * @fileoverview Rich Markdown editor (MDXEditor) for admin blog descriptions.
 * @module features/blog/components/blog-markdown-editor
 */

"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import styles from "@/features/blog/styles/blog-markdown-editor.module.css";

const InitializedMdxEditor = dynamic(
  () => import("@/features/blog/components/initialized-mdx-editor"),
  {
    ssr: false,
    loading: () => (
      <div className={styles.loading} aria-busy="true">
        Loading editor…
      </div>
    ),
  },
);

export type BlogMarkdownEditorProps = {
  id?: string;
  /** Remount key when switching create ↔ edit so the editor starts clean. */
  editorKey?: string | number;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
};

/**
 * WYSIWYG Markdown editor with toolbar, source toggle, and Spaces image upload.
 */
export function BlogMarkdownEditor({
  id = "blog-body-editor",
  editorKey = "new",
  value,
  onChange,
  disabled = false,
}: BlogMarkdownEditorProps) {
  const [overlayEl, setOverlayEl] = useState<HTMLDivElement | null>(null);

  return (
    <div className={styles.root} id={id} data-disabled={disabled || undefined}>
      {/*
        Chrome on `.shell` only. MDX portals popups into `overlayHost` (not
        document.body) so Cover file-dialog never shows a blank white slab.
      */}
      <div className={styles.shell}>
        <div
          ref={setOverlayEl}
          className={styles.overlayHost}
          aria-hidden="true"
        />
        {overlayEl ? (
          <InitializedMdxEditor
            key={editorKey}
            editorRef={null}
            markdown={value}
            readOnly={disabled}
            placeholder="Start writing… Use the toolbar for headings, lists, links, and images."
            onChange={onChange}
            className={styles.bridge}
            overlayContainer={overlayEl}
          />
        ) : (
          <div className={styles.loading} aria-busy="true">
            Loading editor…
          </div>
        )}
      </div>
      <p className={styles.hint}>
        Rich text saves as Markdown. Insert, paste, or drop images to upload to Spaces.
        Use the right-side toggle for <strong>Source</strong> (raw Markdown).
      </p>
    </div>
  );
}
