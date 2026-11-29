/**
 * @fileoverview Home page ticker — shared {@link Marquee} with the home word list.
 * @module features/home/components/home-marquee
 */

import { Marquee } from "@/components/ui/marquee";
import { HOME_MARQUEE_ITEMS } from "@/features/home/lib/marquee-content";

/**
 * Full-bleed home ticker. Same gold strip as before; the loop lives in `Marquee`.
 *
 * @returns Home marquee strip.
 */
export function HomeMarquee() {
  return <Marquee items={HOME_MARQUEE_ITEMS} />;
}
