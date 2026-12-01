/**
 * @fileoverview Sticky contents rail for a legal document.
 * @module features/legal/components/legal-toc
 */

"use client";

import { useEffect, useState } from "react";
import type { LegalSection } from "@/features/legal/lib/legal-slugs";
import styles from "@/features/legal/components/document-section.module.css";

/**
 * Props for {@link LegalToc}.
 */
export type LegalTocProps = {
  sections: readonly LegalSection[];
};

/**
 * Left-hand section list. The link for the section in view is marked.
 * The list itself sticks under the header from the column styles.
 *
 * @param props - Headings parsed from the MDX file.
 * @returns Contents navigation.
 */
export function LegalToc({ sections }: LegalTocProps) {
  const [active, setActive] = useState(sections[0]?.id ?? "");

  useEffect(() => {
    const nodes = sections
      .map((section) => document.getElementById(section.id))
      .filter((node): node is HTMLElement => node instanceof HTMLElement);
    if (nodes.length === 0) {
      return;
    }

    const visible = new Set<string>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visible.add(entry.target.id);
          } else {
            visible.delete(entry.target.id);
          }
        }
        const current = sections.find((section) => visible.has(section.id));
        if (current) {
          setActive(current.id);
        }
      },
      { rootMargin: "-112px 0px -55% 0px", threshold: 0 },
    );

    for (const node of nodes) {
      observer.observe(node);
    }
    return () => {
      observer.disconnect();
    };
  }, [sections]);

  if (sections.length === 0) {
    return null;
  }

  return (
    <nav className={styles.toc} aria-label="On this page">
      <p className={styles.tocLabel}>On this page</p>
      <ol className={styles.tocList}>
        {sections.map((section) => {
          const current = section.id === active;
          return (
            <li key={section.id}>
              <a
                className={styles.item}
                href={`#${section.id}`}
                data-active={current ? "true" : "false"}
                aria-current={current ? "true" : undefined}
              >
                {section.heading}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
