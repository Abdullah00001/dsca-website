/**
 * @fileoverview Shared admin dashed-box file picker (icon + pointer cursor).
 * @module components/admin/admin-file-field
 */

"use client";

import { useId, useState, type ChangeEvent, type Ref } from "react";
import styles from "./admin-file-field.module.css";

export type AdminFileFieldProps = {
  id?: string;
  accept?: string;
  disabled?: boolean;
  /** Allow selecting more than one file (gallery bulk upload). */
  multiple?: boolean;
  /** Shown when no file is selected. */
  emptyLabel?: string;
  /** Chip label on the choose control. */
  chooseLabel?: string;
  hint?: React.ReactNode;
  /** Optional controlled selected name (e.g. after parent clears the input). */
  fileName?: string | null;
  inputRef?: Ref<HTMLInputElement>;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
};

function FileIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-6Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M14 2v6h6"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M9 13h6M9 17h4"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function labelForFiles(files: FileList | null): string | null {
  if (!files || files.length === 0) return null;
  if (files.length === 1) return files[0]?.name ?? null;
  return `${files.length} files selected`;
}

/**
 * Accessible file upload control for admin Spaces / bucket uploads.
 */
export function AdminFileField({
  id,
  accept,
  disabled = false,
  multiple = false,
  emptyLabel = "No file chosen",
  chooseLabel = "Choose file",
  hint,
  fileName,
  inputRef,
  onChange,
}: AdminFileFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [localName, setLocalName] = useState<string | null>(null);
  const displayName = fileName === undefined ? localName : fileName;

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    setLocalName(labelForFiles(event.target.files));
    onChange?.(event);
  }

  return (
    <div className={styles.wrap}>
      <label
        htmlFor={inputId}
        className={`${styles.zone} ${disabled ? styles.zoneDisabled : ""}`}
      >
        <span className={styles.icon}>
          <FileIcon />
        </span>
        <span className={styles.meta}>
          <span className={styles.choose}>{chooseLabel}</span>
          <span
            className={`${styles.fileName} ${
              displayName ? "" : styles.fileNameEmpty
            }`}
          >
            {displayName || emptyLabel}
          </span>
        </span>
        <input
          id={inputId}
          ref={inputRef}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          className={styles.input}
          onChange={handleChange}
        />
      </label>
      {hint ? <div className={styles.hint}>{hint}</div> : null}
    </div>
  );
}
