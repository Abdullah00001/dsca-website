/**
 * @fileoverview Blog pillar hub (`/blog`) and native guide article (`/blog/[slug]`).
 * @module features/blog/components/blog-view
 */

"use client";

import { useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { PageCta } from "@/components/ui/page-cta";
import { PAGE_CTA_ENROLL } from "@/libs/page-cta";
import btn from "@/components/ui/button/button.module.css";
import { PageHero } from "@/components/page/page-hero";
import { PagesShell } from "@/components/page/pages-shell";
import styles from "@/components/page/pages.module.css";
import layout from "@/styles/layout.module.css";
import {
  ALL_PILLAR_ARTICLES,
  BLOG_ARTICLES,
  BLOG_HERO,
  BLOG_PAGE_CTA,
  BLOG_TOPICS,
  FEATURED_ARTICLE,
  PHOTO,
  TRAINER_IMAGE,
  type BlogArticle,
  type BlogTopicId,
} from "../lib";
import { BlogArticleCard } from "./blog-article-card";
import blogStyles from "../styles/blog-view.module.css";

const INITIAL_PAGE_SIZE = 6;

const CATEGORY_FILTER_OPTIONS: readonly { id: BlogTopicId; label: string }[] = [
  { id: "all", label: "All Categories" },
  ...BLOG_TOPICS.map((topic) => ({ id: topic.id, label: topic.label })),
];

/**
 * Blog Knowledge Hub (`/blog`) implementing SEO layer, topic chips, featured 1200x630 guide,
 * category-wise filterable & searchable article cards with pagination.
 */
export function BlogView() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTopic, setActiveTopic] = useState<BlogTopicId>("all");
  const [visibleCount, setVisibleCount] = useState(INITIAL_PAGE_SIZE);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredArticles = useMemo(() => {
    return BLOG_ARTICLES.filter((article) => {
      if (activeTopic !== "all" && article.topicId !== activeTopic) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      const haystack = [
        article.title,
        article.category,
        article.excerpt,
        ...article.keywords,
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(normalizedQuery);
    });
  }, [activeTopic, normalizedQuery]);

  const visibleArticles = filteredArticles.slice(0, visibleCount);
  const remainingCount = Math.max(0, filteredArticles.length - visibleArticles.length);
  const activeTopicObj =
    activeTopic === "all"
      ? undefined
      : BLOG_TOPICS.find((topic) => topic.id === activeTopic);

  const hasActiveFilters = activeTopic !== "all" || normalizedQuery.length > 0;

  function handleSelectCategoryPill(topicId: BlogTopicId) {
    setActiveTopic(topicId);
    setVisibleCount(INITIAL_PAGE_SIZE);
  }

  function handleResetFilters() {
    setSearchQuery("");
    setActiveTopic("all");
    setVisibleCount(INITIAL_PAGE_SIZE);
  }

  function handleSearchSubmit(event: FormEvent) {
    event.preventDefault();
  }

  return (
    <PagesShell>
      {/* Section 1: Header + Primary CTA */}
      <PageHero
        photo={BLOG_HERO.photo}
        photoAlt={BLOG_HERO.photoAlt}
        crumbs={[{ label: "Home", href: "/" }, { label: "Blog" }]}
        title={
          <>
            {BLOG_HERO.titleBefore}{" "}
            <em className="it">{BLOG_HERO.titleAccent}</em>
          </>
        }
        sub={BLOG_HERO.subhead}
        extra={
          <div className={styles.actions}>
            <Button href={BLOG_HERO.primaryCta.href}>
              {BLOG_HERO.primaryCta.label}
            </Button>
          </div>
        }
      />

      {/* Featured Article (1200 x 630 ratio media + authentic forest card) */}
      <section
        className={`${styles.section} ${blogStyles.featuredSection} ${layout.g}`}
        aria-label="Featured guide"
      >
        <div className={layout.in}>
          <article className={blogStyles.featuredBanner}>
            <div className={blogStyles.featuredMedia}>
              <Image
                src={FEATURED_ARTICLE.image}
                alt={FEATURED_ARTICLE.imageAlt}
                fill
                sizes="(max-width: 1080px) 100vw, 55vw"
                className={blogStyles.featuredImg}
                style={{ objectFit: "cover", objectPosition: "center" }}
              />
              <div className={blogStyles.featuredBadgeRow}>
                <span className={blogStyles.featuredPill}>Featured guide</span>
                <span className={blogStyles.featuredReadBadge}>
                  {FEATURED_ARTICLE.readTime} read
                </span>
              </div>
            </div>

            <div className={blogStyles.featuredContent}>
              <p className={blogStyles.featuredMeta}>
                Featured guide · {FEATURED_ARTICLE.date}
              </p>
              <h2 className={blogStyles.featuredTitle}>{FEATURED_ARTICLE.title}</h2>
              <p className={blogStyles.featuredExcerpt}>{FEATURED_ARTICLE.excerpt}</p>
              <div className={blogStyles.featuredActions}>
                <Button href={`/blog/${FEATURED_ARTICLE.slug}`}>
                  Read full blog
                </Button>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* Section 4: Latest Guides + Category Filters + Search + Cards Grid + Pagination */}
      <section
        id="latest-guides"
        className={`${styles.section} ${blogStyles.articlesSection} ${layout.g}`}
        aria-labelledby="latest-guides-heading"
      >
        <div className={layout.in}>
          <div className={blogStyles.controlsBar}>
            <div>
              <p className={styles.eyebrow}>Editorial Archive</p>
              <h2 id="latest-guides-heading" className={styles.display}>
                Latest <em className="it">Guides</em>
              </h2>
            </div>

            <div className={blogStyles.controlsRight}>
              <form
                className={blogStyles.searchForm}
                role="search"
                onSubmit={handleSearchSubmit}
              >
                <label htmlFor="blog-hub-search" className="sr-only">
                  Search coffee guides
                </label>
                <span className={blogStyles.searchIcon} aria-hidden="true">
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                </span>
                <input
                  id="blog-hub-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => {
                    setSearchQuery(event.target.value);
                    setVisibleCount(INITIAL_PAGE_SIZE);
                  }}
                  placeholder={BLOG_HERO.searchPlaceholder}
                  className={blogStyles.searchInput}
                />
                {searchQuery ? (
                  <button
                    type="button"
                    className={blogStyles.searchClear}
                    aria-label="Clear search"
                    onClick={() => setSearchQuery("")}
                  >
                    ×
                  </button>
                ) : null}
              </form>
            </div>
          </div>

          <div
            className={blogStyles.categoryBar}
            role="group"
            aria-label="Filter guides by category"
          >
            {CATEGORY_FILTER_OPTIONS.map((option) => {
              const isSelected = activeTopic === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelectCategoryPill(option.id)}
                  className={`${blogStyles.categoryPill} ${
                    isSelected ? blogStyles.categoryPillActive : ""
                  }`.trim()}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          {hasActiveFilters ? (
            <div className={blogStyles.activeFiltersRow}>
              <span className={blogStyles.sectionCount}>
                {filteredArticles.length}{" "}
                {filteredArticles.length === 1 ? "guide" : "guides"} shown
              </span>
              {activeTopicObj ? (
                <span className={blogStyles.activeChip}>
                  Topic: {activeTopicObj.label}
                </span>
              ) : null}
              {normalizedQuery ? (
                <span className={blogStyles.activeChip}>
                  Search: &ldquo;{searchQuery.trim()}&rdquo;
                </span>
              ) : null}
              <button
                type="button"
                className={blogStyles.topicResetBtn}
                onClick={handleResetFilters}
              >
                Reset filters
              </button>
            </div>
          ) : null}

          {visibleArticles.length > 0 ? (
            <>
              <div className={blogStyles.articlesGrid}>
                {visibleArticles.map((article) => (
                  <BlogArticleCard key={article.slug} article={article} />
                ))}
              </div>

              {remainingCount > 0 ? (
                <div className={blogStyles.loadMoreWrap}>
                  <button
                    type="button"
                    className={`${btn.btn} ${btn.line}`.trim()}
                    onClick={() => setVisibleCount(filteredArticles.length)}
                  >
                    <span>Load More ({remainingCount} more)</span>
                    <i className={btn.icon}>→</i>
                  </button>
                </div>
              ) : null}
            </>
          ) : (
            <div className={blogStyles.emptyState}>
              <p className={blogStyles.emptyText}>
                No guides match your search yet. Try another word, or browse by topic above.
              </p>
              <button
                type="button"
                className={blogStyles.topicResetBtn}
                onClick={handleResetFilters}
              >
                Show all guides
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Signature Closing CTA */}
      <PageCta content={BLOG_PAGE_CTA} />
    </PagesShell>
  );
}

/**
 * Props for {@link PostView}.
 */
export type PostViewProps = { article: BlogArticle };

/**
 * Native article detail view linked from `/blog` cards.
 */
export function PostView({ article }: PostViewProps) {
  const more = ALL_PILLAR_ARTICLES.filter((item) => item.slug !== article.slug).slice(
    0,
    3,
  );

  return (
    <PagesShell>
      <PageHero
        photo={PHOTO.staff}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Blog", href: "/blog" },
          { label: article.title },
        ]}
        title={article.title}
        extra={
          <div className={styles.actions}>
            <span className={`${styles.tag} ${styles.tagGold}`}>
              {article.category} · {article.readTime} read
            </span>
            <span className={styles.author}>
              <span className={`${styles.avatar} ${styles.avatarSm}`}>
                <Image src={TRAINER_IMAGE.abdullah} alt="" width={44} height={44} />
              </span>
              Abdullah Al Nahid, Brewing Specialist · {article.date}
            </span>
          </div>
        }
      />

      <section className={`${styles.section} ${layout.g}`} style={{ paddingTop: 56 }}>
        <div className={layout.in}>
          <div className={`${styles.photo} ${styles.photoCover}`}>
            <Image
              src={article.image}
              alt={article.imageAlt}
              fill
              sizes="100vw"
              style={{ objectFit: "cover", objectPosition: "center" }}
            />
            <span>Cover · {article.title}</span>
          </div>

          <div className={`${styles.split} ${styles.splitNarrow}`} style={{ marginTop: 56 }}>
            <article className={styles.prose}>
              <p>{article.excerpt}</p>

              {article.sections && article.sections.length > 0 ? (
                <>
                  {article.sections.map((section) => (
                    <section key={section.heading}>
                      <h2>{section.heading}</h2>
                      {section.paragraphs.map((paragraph, idx) => (
                        <p key={idx}>{paragraph}</p>
                      ))}
                    </section>
                  ))}
                  <blockquote className={styles.quote}>
                    &ldquo;Good coffee is not luck. It is a series of small decisions made carefully.&rdquo;
                    <footer>Abdullah Al Nahid, DSCA</footer>
                  </blockquote>
                </>
              ) : (
                <>
                  <h2>Start with what you already like</h2>
                  <p>
                    Think about the drinks you enjoy. If you love sweet, creamy drinks, begin with milk-based coffee such as a latte or flat white. If you prefer a strong short drink, try an espresso or an americano. Your taste in familiar drinks is the best map you have.
                  </p>
                  <blockquote className={styles.quote}>
                    &ldquo;Good coffee is not luck. It is a series of small decisions made carefully.&rdquo;
                    <footer>Abdullah Al Nahid</footer>
                  </blockquote>
                  <h2>Understand roast level in a minute</h2>
                  <div className={`${styles.grid} ${styles.g3}`} style={{ gap: 14, marginBottom: 28 }}>
                    <div className={`${styles.swatch} ${styles.gold}`}>
                      <b>Light</b>
                      <p>Bright, fruity, tea-like.</p>
                    </div>
                    <div className={`${styles.swatch} ${styles.mint}`}>
                      <b>Medium</b>
                      <p>Balanced and sweet. The safest start.</p>
                    </div>
                    <div className={`${styles.swatch} ${styles.ink}`}>
                      <b>Dark</b>
                      <p>Bold and smoky. Great with milk.</p>
                    </div>
                  </div>
                  <h2>Taste, note, adjust</h2>
                  <p>
                    Sip slowly and ask three questions: is it sweet, sour or bitter? Sour usually means under-extracted, bitter means over-extracted. Changing the grind a little finer or coarser fixes most problems. This habit of tasting and adjusting is exactly what we teach in class.
                  </p>
                </>
              )}
            </article>

            <aside className={styles.aside}>
              <div className={styles.panel}>
                <div className={styles.author}>
                  <span className={styles.avatar}>
                    <Image src={TRAINER_IMAGE.abdullah} alt="" width={72} height={72} />
                  </span>
                  <div>
                    <b style={{ font: "800 20px var(--font-display)", textTransform: "uppercase" }}>
                      Abdullah Al Nahid
                    </b>
                    <div className={styles.muted}>Brewing Specialist</div>
                  </div>
                </div>
              </div>
              <div className={`${styles.panel} ${styles.forest}`}>
                <div style={{ font: "800 26px/1.1 var(--font-display)", textTransform: "uppercase" }}>
                  Taste the difference yourself
                </div>
                <p style={{ color: "#eefaf3", margin: "12px 0 20px", lineHeight: 1.6 }}>
                  Our 3‑day Barista Intermediate course takes you from curious to confident.
                </p>
                <Button href="/courses/barista-intermediate">See the course</Button>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className={`${styles.section} ${styles.band} ${layout.g}`}>
        <div className={layout.in}>
          <h2 className={styles.display} style={{ marginBottom: 40 }}>
            Keep <em className="it">reading</em>
          </h2>
          <div className={blogStyles.articlesGrid}>
            {more.map((item) => (
              <BlogArticleCard key={item.slug} article={item} />
            ))}
          </div>
        </div>
      </section>

      <PageCta content={PAGE_CTA_ENROLL} />
    </PagesShell>
  );
}
