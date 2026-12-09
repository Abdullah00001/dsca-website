/**
 * @fileoverview Shared editorial blog card used on both `/` Home and `/blog`.
 * @module features/blog/components/blog-article-card
 */

import Image from "next/image";
import Link from "next/link";
import type { BlogArticle } from "../lib/blog-content";
import cardStyles from "./blog-article-card.module.css";

export type BlogArticleCardProps = {
  article: Pick<
    BlogArticle,
    "slug" | "category" | "title" | "excerpt" | "date" | "readTime" | "image" | "imageAlt"
  >;
  imageSizes?: string;
  "data-blog"?: string;
};

/**
 * Editorial blog guide card with 21:9 cover (same as article detail), gold category pill,
 * publish date + read time, uppercase title, 2-line excerpt, and Read More link footer.
 */
export function BlogArticleCard({
  article,
  imageSizes = "(max-width: 600px) 100vw, (max-width: 900px) 50vw, 33vw",
  "data-blog": dataBlog,
}: BlogArticleCardProps) {
  return (
    <Link
      href={`/blog/${article.slug}`}
      className={cardStyles.articleCard}
      data-blog={dataBlog}
      prefetch
    >
      <div className={cardStyles.articleCover}>
        <Image
          src={article.image}
          alt={article.imageAlt}
          fill
          sizes={imageSizes}
          className={cardStyles.articleImg}
          style={{ objectFit: "cover", objectPosition: "center" }}
        />
        <div className={cardStyles.articleCoverBadges}>
          <span className={cardStyles.articleCategory}>{article.category}</span>
        </div>
      </div>

      <div className={cardStyles.articleBody}>
        <p className={cardStyles.articleMeta}>
          {article.date} · {article.readTime} read
        </p>
        <h3 className={cardStyles.articleTitle}>{article.title}</h3>
        <p className={cardStyles.articleExcerpt}>{article.excerpt}</p>
        <div className={cardStyles.articleFooter}>
          <span>Read More</span>
          <span aria-hidden="true">→</span>
        </div>
      </div>
    </Link>
  );
}

