/**
 * @fileoverview Home next-batch countdown (after the ISO / certificate band).
 * @module features/home/lib/countdown-content
 */

/** One countdown tile. */
export type CountdownUnit = {
  /** Stable key: days, hours, minutes, seconds. */
  id: "d" | "h" | "m" | "s";
  /** Tile caption. */
  label: string;
};

/**
 * Next-batch countdown copy.
 * `target` is the batch start (Dhaka, +06:00). Update it when the date changes.
 */
export const COUNTDOWN_CONTENT = {
  eyebrow: "Live timer · Time left",
  urgent: "Starting soon",
  endedEyebrow: "This batch has started",
  titleBefore: "Next Barista Course Batch in Dhaka:",
  titleAccent: "Limited Seats",
  lead: "Our next professional barista batch in Dhaka starts soon. We keep classes small, a maximum of 12 students per batch, so every trainee gets real instructor time and enough hours on the machine to improve. Reserve your seat before the batch fills.",
  cta: { label: "Reserve Your Seat", href: "#enrol" },
  endedCta: "Join the Next Batch",
  target: "2026-12-02T10:00:00+06:00",
  units: [
    { id: "d", label: "Days" },
    { id: "h", label: "Hours" },
    { id: "m", label: "Minutes" },
    { id: "s", label: "Seconds" },
  ] satisfies readonly CountdownUnit[],
} as const;
