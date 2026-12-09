/**
 * @fileoverview Blog category badge colors (presets + custom hex).
 * @module features/blog/lib/badge-colors
 */

export const BADGE_COLOR_PRESETS = [
  { label: "Gold", hex: "#f2b84a" },
  { label: "Mint", hex: "#c9efd9" },
  { label: "Peach", hex: "#f5c4a8" },
  { label: "Lilac", hex: "#d4c4f0" },
  { label: "Forest", hex: "#0a7a4b" },
  { label: "Coral", hex: "#e07a5f" },
  { label: "Sky", hex: "#7eb8da" },
  { label: "Ink", hex: "#14201a" },
] as const;

const LEGACY_NAME_TO_HEX: Record<string, string> = {
  gold: "#f2b84a",
  mint: "#c9efd9",
  peach: "#f5c4a8",
  lilac: "#d4c4f0",
};

const HEX_RE = /^#([0-9a-fA-F]{6})$/;

/** Normalize stored badge_tone (legacy name or #rrggbb) to `#rrggbb`. */
export function normalizeBadgeHex(value: string | undefined | null): string {
  const raw = (value ?? "").trim();
  if (!raw) return BADGE_COLOR_PRESETS[0].hex;
  const legacy = LEGACY_NAME_TO_HEX[raw.toLowerCase()];
  if (legacy) return legacy;
  if (HEX_RE.test(raw)) return `#${raw.slice(1).toLowerCase()}`;
  return BADGE_COLOR_PRESETS[0].hex;
}

export function isValidBadgeHex(value: string): boolean {
  return HEX_RE.test(value.trim());
}
