/**
 * @fileoverview Gold highlight for a course discount.
 * @module components/ui/discount-badge
 */

import styles from "@/components/ui/discount-badge/discount-badge.module.css";

/**
 * Props for {@link DiscountBadge}.
 */
export type DiscountBadgeProps = {
  /** Discount label from the catalog, such as `16%`. */
  off: string;
};

/**
 * Highlighted discount pill, for example `16% discount`.
 *
 * @param props - Discount amount.
 * @returns Badge, or nothing when the course has no discount.
 */
export function DiscountBadge({ off }: DiscountBadgeProps) {
  if (!off) {
    return null;
  }

  return <span className={styles.badge}>{off} discount</span>;
}
