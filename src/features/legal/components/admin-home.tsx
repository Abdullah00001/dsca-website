/**
 * @fileoverview Admin home linking Certificates registry and editable legal documents.
 * @module features/legal/components/admin-home
 */

import Link from "next/link";
import { ADMIN_CERTIFICATES_PATH, ADMIN_LEGAL_PATH } from "@/libs/admin-paths";
import { AdminSignOut } from "@/features/legal/components/admin-sign-out";
import { readLegal } from "@/features/legal/lib/legal-content";
import { LEGAL_PAGES, type LegalSlug } from "@/features/legal/lib/legal-slugs";
import { getCertificateCount } from "@/libs/db/certificates";
import layout from "@/styles/layout.module.css";
import styles from "@/features/legal/components/admin.module.css";

/**
 * Lists certificates management plus privacy and terms editors.
 *
 * @returns Admin home.
 */
export async function AdminHome() {
  const slugs = Object.keys(LEGAL_PAGES) as LegalSlug[];
  const documents = await Promise.all(slugs.map((slug) => readLegal(slug)));
  const certCount = await getCertificateCount();

  return (
    <section className={styles.page}>
      <div className={`${layout.g} ${styles.frame}`}>
        <p className={styles.kicker}>DSCA portal</p>
        <h1 className={styles.title}>Management portal</h1>
        <p className={styles.lead}>
          Manage verified student certificates or update the legal pages.
        </p>
        <div className={styles.list}>
          <Link className={styles.choice} href={ADMIN_CERTIFICATES_PATH}>
            <strong>Certificates</strong>
            <span>{certCount} verified records · Add, search, or edit rolls</span>
          </Link>
          {slugs.map((slug, index) => (
            <Link key={slug} className={styles.choice} href={`${ADMIN_LEGAL_PATH}/${slug}`}>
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
