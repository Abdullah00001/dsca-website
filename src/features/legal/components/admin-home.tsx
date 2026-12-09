/**
 * @fileoverview Admin dashboard with module cards and live counts.
 * @module features/legal/components/admin-home
 */

import Link from "next/link";
import { AdminShell } from "@/components/admin";
import {
  ADMIN_ANNOUNCEMENT_PATH,
  ADMIN_BLOG_CATEGORIES_PATH,
  ADMIN_BLOG_PATH,
  ADMIN_CERTIFICATES_PATH,
  ADMIN_GALLERY_PATH,
  ADMIN_LEGAL_PATH,
  ADMIN_OFFER_PATH,
  ADMIN_TRAINERS_PATH,
} from "@/libs/admin-paths";
import { readLegal } from "@/features/legal/lib/legal-content";
import { LEGAL_PAGES, type LegalSlug } from "@/features/legal/lib/legal-slugs";
import { getAnnouncement } from "@/libs/db/announcement";
import { getBlogPostCount, listBlogCategories } from "@/libs/db/blog";
import { getCertificateCount } from "@/libs/db/certificates";
import { listGalleryCategories } from "@/libs/db/gallery";
import { getOffer } from "@/libs/db/offer";
import { getTrainerCount } from "@/libs/db/trainers";
import styles from "@/features/legal/components/admin.module.css";

/**
 * Signed-in admin landing: stats + shortcuts into each module.
 */
export async function AdminHome() {
  const slugs = Object.keys(LEGAL_PAGES) as LegalSlug[];
  const documents = await Promise.all(slugs.map((slug) => readLegal(slug)));
  let certCount = 0;
  let blogCount = 0;
  let trainerCount = 0;
  let galleryCount = 0;
  let announcementOn = false;
  let offerOn = false;
  let categories: Awaited<ReturnType<typeof listBlogCategories>> = [];
  try {
    const [
      certs,
      blogs,
      trainers,
      blogCats,
      galleryCats,
      announcement,
      offer,
    ] = await Promise.all([
      getCertificateCount(),
      getBlogPostCount(),
      getTrainerCount(),
      listBlogCategories(),
      listGalleryCategories(),
      getAnnouncement(),
      getOffer(),
    ]);
    certCount = certs;
    blogCount = blogs;
    trainerCount = trainers;
    categories = blogCats;
    galleryCount = galleryCats.reduce((sum, cat) => sum + cat.imageCount, 0);
    announcementOn = announcement.enabled && Boolean(announcement.message.trim());
    offerOn = offer.enabled && Boolean(offer.imageUrl.trim());
  } catch (err) {
    console.error("[admin-home] dashboard stats unavailable", err);
  }
  return (
    <AdminShell
      title="Dashboard"
      eyebrow="Overview"
      badge="Signed in"
    >
      <div className={styles.stats}>
        <div className={styles.stat}>
          <p className={styles.statLabel}>Certificates</p>
          <p className={styles.statValue}>{certCount}</p>
        </div>
        <div className={styles.stat}>
          <p className={styles.statLabel}>Blog posts</p>
          <p className={styles.statValue}>{blogCount}</p>
        </div>
        <div className={styles.stat}>
          <p className={styles.statLabel}>Trainers</p>
          <p className={styles.statValue}>{trainerCount}</p>
        </div>
        <div className={styles.stat}>
          <p className={styles.statLabel}>Categories</p>
          <p className={styles.statValue}>{categories.length}</p>
        </div>
        <div className={styles.stat}>
          <p className={styles.statLabel}>Gallery photos</p>
          <p className={styles.statValue}>{galleryCount}</p>
        </div>
        <div className={styles.stat}>
          <p className={styles.statLabel}>Announcement</p>
          <p className={styles.statValue}>{announcementOn ? "On" : "Off"}</p>
        </div>
        <div className={styles.stat}>
          <p className={styles.statLabel}>Offer popup</p>
          <p className={styles.statValue}>{offerOn ? "On" : "Off"}</p>
        </div>
      </div>

      <p className={styles.sectionLabel}>Modules</p>
      <div className={styles.list}>
        <Link className={styles.choice} href={ADMIN_ANNOUNCEMENT_PATH}>
          <span className={styles.choiceMeta}>Overview</span>
          <strong>Announcement bar</strong>
          <span>
            On/off strip above the public navbar — message and optional CTA.
          </span>
        </Link>
        <Link className={styles.choice} href={ADMIN_OFFER_PATH}>
          <span className={styles.choiceMeta}>Overview</span>
          <strong>Offer popup</strong>
          <span>Image-only promo modal above the site — on/off from admin.</span>
        </Link>
        <Link className={styles.choice} href={ADMIN_CERTIFICATES_PATH}>
          <span className={styles.choiceMeta}>Records</span>
          <strong>Certificates</strong>
          <span>Search rolls, upload PDFs, add or edit verified students.</span>
        </Link>
        <Link className={styles.choice} href={ADMIN_BLOG_PATH}>
          <span className={styles.choiceMeta}>Content</span>
          <strong>Blog posts</strong>
          <span>Draft or publish guides that appear on the public /blog hub.</span>
        </Link>
        <Link className={styles.choice} href={ADMIN_TRAINERS_PATH}>
          <span className={styles.choiceMeta}>Content</span>
          <strong>Trainers</strong>
          <span>Roster, portraits, and profile pages for /trainers.</span>
        </Link>
        <Link className={styles.choice} href={ADMIN_GALLERY_PATH}>
          <span className={styles.choiceMeta}>Content</span>
          <strong>Gallery</strong>
          <span>Categories and photos for /gallery and the home band.</span>
        </Link>
        <Link className={styles.choice} href={ADMIN_BLOG_CATEGORIES_PATH}>
          <span className={styles.choiceMeta}>Content</span>
          <strong>Blog categories</strong>
          <span>Topic filters used by the blog listing and post form.</span>
        </Link>
        {slugs.map((slug, index) => (
          <Link
            key={slug}
            className={styles.choice}
            href={`${ADMIN_LEGAL_PATH}/${slug}`}
          >
            <span className={styles.choiceMeta}>Legal</span>
            <strong>{LEGAL_PAGES[slug].title}</strong>
            <span>Last updated {documents[index]?.updatedLabel}</span>
          </Link>
        ))}
      </div>
    </AdminShell>
  );
}
