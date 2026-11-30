/**
 * @fileoverview Courses index.
 */

import type { Metadata } from "next";
import { CoursesView } from "@/features/courses";

export const metadata: Metadata = {
  title: "Barista Course in Dhaka | ISO-Certified Training | DSCA",
  description:
    "Compare DSCA's ISO 9001:2015-certified barista courses in Dhaka, including espresso, latte art & café ops on real equipment. Small batches, job support. See fees.",
};

/**
 * Courses listing.
 *
 * @returns Courses page.
 */
export default function CoursesPage() {
  return <CoursesView />;
}
