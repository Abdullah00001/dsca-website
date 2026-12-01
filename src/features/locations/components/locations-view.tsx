/**
 * @fileoverview Locations hub and area page (reference `pages.locations` / `pages.location`).
 */

import { PageHero } from "@/components/page/page-hero";
import { PagesShell } from "@/components/page/pages-shell";
import styles from "@/components/page/pages.module.css";
import { PageCta } from "@/components/ui/page-cta";
import { PAGE_CTA_DIRECTIONS } from "@/libs/page-cta";
import layout from "@/styles/layout.module.css";
import { PHOTO, type AreaPage } from "../lib";
import { AreaBlocks } from "./area-blocks";
import { AreaDetailView } from "./area-detail-view";

/**
 * Props for {@link LocationsView}.
 */
export type LocationsViewProps = {
  page: AreaPage;
  /** Neighbourhood name, when this is an area page rather than the hub. */
  name?: string;
  /** Area slug, shown in the breadcrumb on a detail page. */
  slug?: string;
};

/**
 * Areas hub, or one neighbourhood page.
 *
 * @param props - Page copy and optional area name.
 * @returns Locations page.
 */
export function LocationsView({ page, name, slug }: LocationsViewProps) {
  if (name && slug) {
    return <AreaDetailView page={page} name={name} slug={slug} />;
  }

  return (
    <PagesShell>
      <PageHero
        photo={PHOTO.lounge}
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Areas we serve" },
        ]}
        title={
          <>
            Barista Course in Dhaka: <em className="it">Areas We Serve</em>
          </>
        }
        sub={String(page.blocks[0]?.[1] ?? "")}
      />
      <section className={`${styles.section} ${layout.g}`}>
        <div className={layout.in}>
          <AreaBlocks blocks={page.blocks.slice(1)} hub />
        </div>
      </section>
      <PageCta content={PAGE_CTA_DIRECTIONS} />
    </PagesShell>
  );
}
