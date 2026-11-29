/**
 * @fileoverview Breadcrumb trail used on photo page heroes.
 * @module components/ui/breadcrumb
 */

import Link from "next/link";
import styles from "@/components/ui/breadcrumb/breadcrumb.module.css";

/**
 * One crumb. The current page omits `href`.
 */
export type BreadcrumbItem = {
  label: string;
  href?: string;
};

/**
 * Props for {@link Breadcrumb}.
 */
export interface BreadcrumbProps {
  /** Trail from the parent page to the current page. */
  items: readonly BreadcrumbItem[];
  /** Optional class name on the list. */
  className?: string;
}

/**
 * Uppercase slash-separated breadcrumb.
 *
 * @param props - Crumb items.
 * @returns Breadcrumb list.
 */
export function Breadcrumb({ items, className }: BreadcrumbProps) {
  return (
    <ol
      className={[styles.crumbs, className].filter(Boolean).join(" ")}
      aria-label="Breadcrumb"
    >
      {items.map((item) => (
        <li key={item.label}>
          {item.href ? <Link href={item.href}>{item.label}</Link> : item.label}
        </li>
      ))}
    </ol>
  );
}
