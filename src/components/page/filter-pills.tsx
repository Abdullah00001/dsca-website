/**
 * @fileoverview Sliding gold filter pills from the home gallery.
 */

"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import styles from "./filter-pills.module.css";

/** One pill. `id` is the filter value; `label` is the visible text. */
export type FilterPillOption = {
  id: string;
  label: string;
};

/**
 * Props for {@link FilterPills}.
 */
export type FilterPillsProps = {
  /** Accessible name for the pill group. */
  label: string;
  options: readonly FilterPillOption[];
  /** Active option id. */
  value: string;
  /** Called with the clicked option id. */
  onChange: (id: string) => void;
  className?: string;
  style?: CSSProperties;
};

/**
 * Slides the gold pill behind the active option.
 *
 * @param row - Pill row.
 * @param thumb - Sliding highlight.
 * @param animate - Tween when true; snap on the first measure and on resize.
 */
function placeThumb(
  row: HTMLDivElement,
  thumb: HTMLSpanElement,
  animate: boolean,
): void {
  const active = row.querySelector<HTMLButtonElement>("[aria-pressed='true']");
  if (!active) {
    return;
  }
  const rowBox = row.getBoundingClientRect();
  const box = active.getBoundingClientRect();
  gsap.to(thumb, {
    x: box.left - rowBox.left,
    y: box.top - rowBox.top,
    width: box.width,
    height: box.height,
    duration: animate ? 0.45 : 0,
    ease: "power3.out",
    overwrite: "auto",
  });
}

/**
 * Outlined pills with a gold highlight that slides to the active one.
 *
 * @param props - Options and the active id.
 * @returns Filter controls.
 */
export function FilterPills({
  label,
  options,
  value,
  onChange,
  className,
  style,
}: FilterPillsProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const ready = useRef(false);
  const optionKey = options.map((option) => option.id).join("\0");

  useLayoutEffect(() => {
    const row = rowRef.current;
    const thumb = thumbRef.current;
    if (!row || !thumb) {
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    placeThumb(row, thumb, ready.current && !reduce);
    ready.current = true;

    const onResize = (): void => {
      placeThumb(row, thumb, false);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
    };
  }, [value, optionKey]);

  return (
    <div
      ref={rowRef}
      className={className ? `${styles.row} ${className}` : styles.row}
      role="group"
      aria-label={label}
      style={style}
    >
      <span ref={thumbRef} className={styles.thumb} aria-hidden="true" />
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          className={styles.tab}
          aria-pressed={value === option.id}
          onClick={() => {
            if (option.id !== value) {
              onChange(option.id);
            }
          }}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
