#!/usr/bin/env bash
# Packs Next.js `output: "standalone"` for VPS rsync (CI or local).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/.deploy/app"

if [[ ! -f "$ROOT/.next/standalone/server.js" ]]; then
  echo "Missing .next/standalone/server.js — run pnpm build first (output: standalone)." >&2
  exit 1
fi

rm -rf "$OUT"
mkdir -p "$OUT"

rsync -a "$ROOT/.next/standalone/" "$OUT/"
mkdir -p "$OUT/.next"
rsync -a "$ROOT/.next/static/" "$OUT/.next/static/"
rsync -a "$ROOT/public/" "$OUT/public/"

# Never ship local env or sqlite into the release tarball.
rm -f "$OUT/.env" "$OUT/.env".*
rm -rf "$OUT/data"
find "$OUT" -type f \( -name '*.db' -o -name '*.db-*' \) -delete 2>/dev/null || true

echo "Packaged standalone → $OUT"
du -sh "$OUT"
