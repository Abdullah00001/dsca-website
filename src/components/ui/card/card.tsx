/**
 * @fileoverview Linked image card from the home guides band.
 * @module components/ui/card
 */

import type { ComponentProps, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "@/components/ui/card/card.module.css";

/**
 * Props for {@link Card}.
 */
export type CardProps = Omit<
  ComponentProps<typeof Link>,
  "href" | "className" | "children"
> & {
  /** Destination. Internal paths use Next `Link`. */
  href: string;
  /** Cover image source. */
  imageSrc: string;
  /** Cover image description. */
  imageAlt: string;
  /** Next/image sizes hint. */
  imageSizes?: string;
  /** Small label over the cover, such as category and read time. */
  tag?: ReactNode;
  /** Card title. */
  title: ReactNode;
  /** Supporting line under the title. */
  excerpt?: ReactNode;
  /** Optional class name on the link. */
  className?: string;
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
  tag,
  title,
  excerpt,
  className,
  ...rest
}: CardProps) {
  return (
    <Link
      href={href}
      className={[styles.card, className].filter(Boolean).join(" ")}
      {...rest}
    >
      <div className={styles.cover}>
        <Image
          className={styles.img}
          src={imageSrc}
          alt={imageAlt}
          fill
          sizes={imageSizes}
        />
        {tag ? <p className={styles.tag}>{tag}</p> : null}
      </div>
      <div className={styles.body}>
        <h3 className={styles.name}>{title}</h3>
        {excerpt ? <small className={styles.excerpt}>{excerpt}</small> : null}
      </div>
    </Link>
  );
}
