/**
 * @fileoverview Public markdown renderer for admin-authored blog bodies.
 * @module features/blog/components/blog-markdown
 */

import Image from "next/image";
import Markdown from "react-markdown";
import styles from "@/components/page/pages.module.css";

function safeHref(url: string): string | null {
  if (url.startsWith("/") && !url.startsWith("//")) return url;
  if (url.startsWith("mailto:") || url.startsWith("tel:")) return url;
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

export type BlogMarkdownProps = {
  source: string;
};

/**
 * Renders blog markdown including remote/local images.
 */
export function BlogMarkdown({ source }: BlogMarkdownProps) {
  return (
    <Markdown
      urlTransform={(url) => safeHref(url) ?? ""}
      components={{
        h1: ({ children }) => <h2>{children}</h2>,
        h2: ({ children }) => <h2>{children}</h2>,
        h3: ({ children }) => <h3>{children}</h3>,
        p: ({ children }) => <p>{children}</p>,
        ul: ({ children }) => <ul>{children}</ul>,
        ol: ({ children }) => <ol>{children}</ol>,
        blockquote: ({ children }) => (
          <blockquote className={styles.quote}>{children}</blockquote>
        ),
        a: ({ href, children }) => {
          const safe = href ? safeHref(href) : null;
          if (!safe) return <span>{children}</span>;
          const external = /^https?:\/\//i.test(safe);
          return (
            <a
              href={safe}
              target={external ? "_blank" : undefined}
              rel={external ? "noreferrer" : undefined}
            >
              {children}
            </a>
          );
        },
        img: ({ src, alt }) => {
          if (!src || typeof src !== "string") return null;
          const safe = safeHref(src);
          if (!safe) return null;
          return (
            <span className={styles.photo} style={{ display: "block", margin: "24px 0" }}>
              <Image
                src={safe}
                alt={alt || ""}
                width={1200}
                height={750}
                sizes="(max-width: 900px) 100vw, 720px"
                style={{ width: "100%", height: "auto", borderRadius: 16 }}
                unoptimized={/^https?:\/\//i.test(safe)}
              />
            </span>
          );
        },
      }}
    >
      {source}
    </Markdown>
  );
}
