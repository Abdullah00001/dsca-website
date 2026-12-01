/**
 * @fileoverview Sticky contents rail and the legal article.
 * @module features/legal/components/document-section
 */

import { isValidElement, type ReactNode } from "react";
import Markdown from "react-markdown";
import { LegalToc } from "@/features/legal/components/legal-toc";
import { legalHeadingId, type LegalSection } from "@/features/legal/lib/legal-slugs";
import layout from "@/styles/layout.module.css";
import styles from "@/features/legal/components/document-section.module.css";

/**
 * Props for {@link DocumentSection}.
 */
export type DocumentSectionProps = {
  body: string;
  sections: readonly LegalSection[];
};

/**
 * Flattens a markdown heading into the text used for its anchor.
 *
 * @param node - React children from the markdown renderer.
 */
function nodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map((child) => nodeText(child)).join("");
  }
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return nodeText(node.props.children);
  }
  return "";
}

/**
 * Allows http(s), mail, telephone, and same-site paths. Drops every other URL.
 *
 * @param url - Href from the markdown source.
 */
function safeHref(url: string): string | null {
  if (url.startsWith("/") && !url.startsWith("//")) {
    return url;
  }
  if (url.startsWith("mailto:") || url.startsWith("tel:")) {
    return url;
  }
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return url;
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Contents list beside the markdown article.
 *
 * @param props - Body and headings from the MDX file.
 * @returns Document section.
 */
export function DocumentSection({ body, sections }: DocumentSectionProps) {
  const seen = new Map<string, number>();

  return (
    <section className={styles.section}>
      <div className={layout.g}>
        <div className={`${layout.in} ${styles.layout}`}>
          <div className={styles.rail}>
            <LegalToc sections={sections} />
          </div>
          <article className={styles.article}>
            <Markdown
              urlTransform={(url) => safeHref(url) ?? ""}
              components={{
                h1: ({ children }) => <p className={styles.heading}>{children}</p>,
                h2: ({ children }) => (
                  <h2 id={legalHeadingId(nodeText(children), seen)} className={styles.heading}>
                    {children}
                  </h2>
                ),
                h3: ({ children }) => <h3 className={styles.subhead}>{children}</h3>,
                p: ({ children }) => <p className={styles.paragraph}>{children}</p>,
                ul: ({ children }) => <ul className={styles.list}>{children}</ul>,
                ol: ({ children }) => <ol className={styles.list}>{children}</ol>,
                a: ({ href, children }) => {
                  const safe = href ? safeHref(href) : null;
                  if (!safe) {
                    return <span>{children}</span>;
                  }
                  const external = safe.startsWith("http://") || safe.startsWith("https://");
                  return (
                    <a
                      className={styles.link}
                      href={safe}
                      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    >
                      {children}
                    </a>
                  );
                },
                img: () => null,
              }}
            >
              {body}
            </Markdown>
          </article>
        </div>
      </div>
    </section>
  );
}
