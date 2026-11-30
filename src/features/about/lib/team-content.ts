/**
 * @fileoverview About team band copy and roles.
 * @module features/about/lib/team-content
 */

/** Roles shown on the about team, matching the landing copy. */
export const ABOUT_TEAM_CONTENT = {
  eyebrow: "Our team",
  titleLead: "Meet the people who teach and",
  titleAccent: "run DSCA",
  lead: "DSCA is led by coffee professionals who still work in the craft. Here are the people behind the academy.",
  cta: { label: "Meet the full team", href: "/trainers" },
  roles: {
    zobayer: "Founder and CEO",
    mehedy: "Head of Operations",
    abdullah: "Coffee Brewing Specialist",
    motaher: "Head Barista Training Specialist",
  },
} as const;
