/**
 * @fileoverview Chooser for the two editable legal documents.
 * @module features/legal/components/admin-home
 */

import Link from "next/link";
import { AdminSignOut } from "@/features/legal/components/admin-sign-out";
import { readLegal } from "@/features/legal/lib/legal-content";
import { LEGAL_PAGES, type LegalSlug } from "@/features/legal/lib/legal-slugs";
import layout from "@/styles/layout.module.css";
import styles from "@/features/legal/components/admin.module.css";

/**
 * Lists privacy and terms for editing. Reads each file's updated date.
 *
 * @returns Admin home.
 */
export async function AdminHome() {
  const slugs = Object.keys(LEGAL_PAGES) as LegalSlug[];
  const documents = await Promise.all(slugs.map((slug) => readLegal(slug)));

  return (
    <section className={styles.page}>
      <div className={`${layout.g} ${styles.frame}`}>
        <p className={styles.kicker}>DSCA admin</p>
        <h1 className={styles.title}>Legal pages</h1>
        <p className={styles.lead}>
          Edits save straight to the privacy and terms pages.
        </p>
        <div className={styles.list}>
          {slugs.map((slug, index) => (
            <Link key={slug} className={styles.choice} href={`/admin/legal/${slug}`}>
              <strong>{LEGAL_PAGES[slug].title}</strong>
              <span>Last updated {documents[index]?.updatedLabel}</span>
            </Link>
          ))}
        </div>
        <div className={styles.actions}>
          <AdminSignOut />
        </div>
      </div>
    </section>
  );
}
