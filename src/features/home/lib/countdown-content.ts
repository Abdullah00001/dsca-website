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

/** Batch midnights inside a month. After the last one, the timer rolls to the 5th. */
const BATCH_DAYS = [5, 10, 15, 20, 25, 30] as const;

/**
 * Last calendar day for a zero-based month.
 *
 * @param year - Full year.
 * @param month - Month index, 0–11.
 */
function lastDayOfMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/**
 * Next batch midnight: the next 5, 10, 15, 20, 25, or 30 that still exists
 * this month. Otherwise midnight on the 5th of the following month.
 *
 * @param now - Clock to measure from. Defaults to the current time.
 */
export function getNextBatchDate(now: Date = new Date()): Date {
  let year = now.getFullYear();
  let month = now.getMonth();
  const today = now.getDate();
  const lastDay = lastDayOfMonth(year, month);

  for (const day of BATCH_DAYS) {
    if (day > today && day <= lastDay) {
      return new Date(year, month, day, 0, 0, 0);
    }
  }

  month += 1;
  if (month > 11) {
    month = 0;
    year += 1;
  }

  return new Date(year, month, 5, 0, 0, 0);
}

/**
 * Next-batch countdown copy. The target date comes from {@link getNextBatchDate}.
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
  units: [
    { id: "d", label: "Days" },
    { id: "h", label: "Hours" },
    { id: "m", label: "Minutes" },
    { id: "s", label: "Seconds" },
  ] satisfies readonly CountdownUnit[],
} as const;
