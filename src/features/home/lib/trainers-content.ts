/**
 * @fileoverview Home trainers band copy (reference trainers home block).
 * @module features/home/lib/trainers-content
 */

/** One trainer card in the home horizontal track. */
export type HomeTrainer = {
  /** Stable id / profile slug. */
  id: string;
  /** Display name. */
  name: string;
  /** Role label under the name. */
  role: string;
  /** Portrait image path. */
  image: string;
  /** Profile path. */
  href: string;
  /** Short blurb (detail pages later). */
  bio: string;
};

/** Static content for the home trainers band. */
export const TRAINERS_CONTENT = {
  eyebrow: "Meet the trainers",
  titleBefore: "We Have The Best Barista Trainers",
  titleAccent: "in Dhaka",
  lead: "Every DSCA course is led by people who work with coffee every day, not classroom lecturers. Our trainers bring competition experience, real cafe management backgrounds, and a real love of the craft to each batch.",
  cta: { label: "Meet all our trainers", href: "/trainers" },
  trainers: [
    {
      id: "zobayer",
      name: "Zobayer Hosen",
      role: "Founder & CEO",
      image: "/assets/trainers/zobayer.jpg",
      href: "/trainers/zobayer-hosen",
      bio: "Founded DSCA to professionalise Bangladesh's coffee industry, building the country's first ISO-certified barista training institute from the ground up.",
    },
    {
      id: "mehedy",
      name: "Mehedy Hasan",
      role: "Head of Operations",
      image: "/assets/trainers/mehedy.jpg",
      href: "/trainers/mehedy-hasan",
      bio: "Leads academy operations and trains career-entry baristas and working café professionals.",
    },
    {
      id: "abdullah",
      name: "Abdullah Al Nahid",
      role: "Brewing Specialist",
      image: "/assets/trainers/abdullah.jpg",
      href: "/trainers/abdullah-al-nahid",
      bio: "Precision espresso extraction, specialty brewing methods and latte art educator.",
    },
    {
      id: "motaher",
      name: "Motaher Hossain Ebon",
      role: "Training Specialist",
      image: "/assets/trainers/motaher.jpg",
      href: "/trainers/motaher-hossain-ebon",
      bio: "Hands-on training focused on speed to competency and placement readiness.",
    },
  ] as const satisfies readonly HomeTrainer[],
} as const;
