/**
 * @fileoverview Home training-video band (reference post-map video block).
 * @module features/home/lib/video-content
 */

const VIDEO_ID = "EuSVOvQBmjY";

/**
 * “See DSCA’s Barista Training in Action” — 16:9 YouTube embed (`autoplay=0`).
 * `playlist` matches `VIDEO_ID` so `loop` repeats if played through.
 */
export const VIDEO_CONTENT = {
  titleLine1: "See DSCA's Barista",
  titleLine2: "Training in Action —",
  titleAccent: "Dhaka",
  lead: "Watch DSCA students learn espresso preparation, milk steaming, latte art and café workflow in a real café setup in Farmgate, Dhaka.",
  embedSrc: `https://www.youtube.com/embed/${VIDEO_ID}?autoplay=0&loop=1&playlist=${VIDEO_ID}&playsinline=1&rel=0&modestbranding=1`,
  embedTitle: "DSCA barista training in Farmgate, Dhaka",
} as const;
