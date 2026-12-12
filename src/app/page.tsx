/**
 * @fileoverview Home page route — delegates to the home feature view.
 * @module app/page
 */

import { HomeView } from "@/features/home/components/home-view";
import { HERO_POSTER_SRC } from "@/features/home/lib/hero-content";

/**
 * Home landing route.
 *
 * @returns Home feature view with early poster preload (first paint).
 */
export default function HomePage() {
  return (
    <>
      <link
        rel="preload"
        as="image"
        href={HERO_POSTER_SRC}
        fetchPriority="high"
      />
      <HomeView />
    </>
  );
}
