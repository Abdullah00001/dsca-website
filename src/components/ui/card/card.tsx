/**
 * @fileoverview Linked image card from the home guides band.
 * @module components/ui/card
 */

import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "@/components/ui/card/card.module.css";

/** Fee line under a course card excerpt. */
export const cardPriceClass = styles.price;

/**
 * Props for {@link Card}.
 */
export type CardProps = {
  /** Destination. Omitted cards render as a plain block. */
  href?: string;
  /** Cover image source. */
  imageSrc: string;
  /** Cover image description. */
  imageAlt: string;
  /** Next/image sizes hint. */
  imageSizes?: string;
  /** Cover crop. Defaults to the home guide ratio, 4 / 3. */
  aspectRatio?: CSSProperties["aspectRatio"];
  /** Cover image anchor, such as `center 18%` for portraits. */
  imagePosition?: string;
  /** Small label over the cover, such as category and read time. */
  tag?: ReactNode;
  /** Card title. */
  title?: ReactNode;
  /** Supporting line under the title. */
  excerpt?: ReactNode;
  /** Extra block under the excerpt, such as a fee or topic chips. */
  footer?: ReactNode;
  /** Stretch to the grid cell and pin the footer to the bottom. */
  fill?: boolean;
  /** Optional class name on the root. */
  className?: string;
  /** Optional id on the root. */
  id?: string;
  /** Optional inline style on the root. */
  style?: CSSProperties;
} & {
  [key: `data-${string}`]: string | undefined;
};

/**
 * Home guide card: cover, tag, uppercase title, and excerpt.
 *
 * @param props - Link target and card copy.
 * @returns Linked card.
 */
export function Card({
  href,
  imageSrc,
  imageAlt,
  imageSizes = "(max-width: 899px) 100vw, 33vw",
  aspectRatio,
  imagePosition,
  tag,
  title,
  excerpt,
  footer,
  fill = false,
  className,
  ...rest
}: CardProps) {
  const classNames = [styles.card, fill ? styles.fill : "", className].filter(Boolean).join(" ");
  const body =
    title || excerpt || footer ? (
      <div className={styles.body}>
        {title ? <h3 className={styles.name}>{title}</h3> : null}
        {excerpt ? <small className={styles.excerpt}>{excerpt}</small> : null}
        {footer ? <div className={styles.footer}>{footer}</div> : null}
      </div>
    ) : null;
  const inner = (
    <>
      <div
        className={styles.cover}
        style={aspectRatio ? { aspectRatio } : undefined}
      >
        <Image
          className={styles.img}
          src={imageSrc}
          alt={imageAlt}
          fill
          sizes={imageSizes}
          style={imagePosition ? { objectPosition: imagePosition } : undefined}
        />
        {tag ? <p className={styles.tag}>{tag}</p> : null}
      </div>
      {body}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={classNames} prefetch {...rest}>
        {inner}
      </Link>
    );
  }

  return (
    <div className={classNames} {...rest}>
      {inner}
    </div>
  );
}
