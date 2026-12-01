/**
 * @fileoverview Contact map copy. The embed is the live Farmgate map.
 * @module features/contact/lib/map-content
 */

import { MAP_CONTENT } from "@/features/home/lib/map-content";

/** Find-us band. Address wording is the landing brief. */
export const CONTACT_MAP_CONTENT = {
  eyebrow: MAP_CONTENT.panel.eyebrow,
  title: "Find Us in Farmgate",
  address:
    "Dhaka Specialty Coffee Academy, House 34/A, Indira Road, Farmgate (Kazi & Chitra Square, Lift-5 | Next to Kutubbag Darbar Sharif), Dhaka-1215, Bangladesh",
  hours: "Saturday to Friday, 9:00 am to 9:00 pm",
  embedSrc: MAP_CONTENT.embedSrc,
  embedTitle: MAP_CONTENT.embedTitle,
  directions: { label: "Get Directions", href: MAP_CONTENT.directionsHref },
} as const;
