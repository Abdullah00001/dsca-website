/**
 * @fileoverview Text field from the home enrolment form.
 * @module components/ui/input
 */

import type { ComponentProps, ReactNode } from "react";
import styles from "@/components/ui/input/input.module.css";

/**
 * Shared control class for custom controls that must match the text field
 * (the enrolment course listbox trigger).
 */
export const inputControlClass = styles.control;

/**
 * Props for {@link Field}.
 */
export interface FieldProps {
  /** Label text. */
  label: ReactNode;
  /** Associates a `<label>` with the control id. */
  htmlFor?: string;
  /**
   * Id placed on a non-label caption, for `aria-labelledby`.
   * Used when the control is not a native input.
   */
  labelId?: string;
  /** Control. */
  children: ReactNode;
  /** Optional class name on the field wrapper. */
  className?: string;
  /** Shown under the control when the field is invalid. */
  error?: string;
  /** Id of the error text, for `aria-describedby`. */
  errorId?: string;
}

/**
 * Label stacked above a control, matching the enrolment form.
 *
 * @param props - Label and control.
 * @returns Field wrapper.
 */
export function Field({
  label,
  htmlFor,
  labelId,
  children,
  className,
  error,
  errorId,
}: FieldProps) {
  return (
    <div className={[styles.field, className].filter(Boolean).join(" ")}>
      {htmlFor ? (
        <label htmlFor={htmlFor}>{label}</label>
      ) : (
        <span id={labelId}>{label}</span>
      )}
      {children}
      {error ? (
        <p id={errorId} className={styles.fieldError} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Single-line text control from the enrolment form.
 *
 * @param props - Native input props. `className` is merged onto the control.
 * @returns Styled input.
 */
export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      {...props}
      className={[styles.control, className].filter(Boolean).join(" ")}
    />
  );
}

/**
 * Multi-line control from the enrolment form.
 *
 * @param props - Native textarea props. `className` is merged onto the control.
 * @returns Styled textarea.
 */
export function Textarea({
  className,
  ...props
}: ComponentProps<"textarea">) {
  return (
    <textarea
      {...props}
      className={[styles.textarea, className].filter(Boolean).join(" ")}
    />
  );
}

/**
 * Dropdown that uses the same chrome as {@link Input}.
 *
 * @param props - Native select props. `className` is merged onto the control.
 * @returns Styled select.
 */
export function Select({
  className,
  children,
  ...props
}: ComponentProps<"select">) {
  return (
    <select
      {...props}
      className={[styles.control, className].filter(Boolean).join(" ")}
    >
      {children}
    </select>
  );
}
