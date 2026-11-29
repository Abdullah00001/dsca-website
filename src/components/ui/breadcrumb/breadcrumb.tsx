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
 * Flat trail: `| Home > page` on a static page, `| Home > slug` on a detail page.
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
      {items.map((item, index) => {
        const current = !item.href;
        return (
          <li key={item.label} className={styles.item}>
            {index > 0 ? (
              <span className={styles.sep} aria-hidden="true">
                &gt;
              </span>
            ) : null}
            {item.href && !current ? (
              <Link className={styles.link} href={item.href}>
                {item.label}
              </Link>
            ) : (
              <span className={styles.current} aria-current="page">
                {item.label}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
