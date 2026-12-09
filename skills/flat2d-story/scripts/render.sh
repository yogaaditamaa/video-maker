#!/usr/bin/env bash
# Render 1 film Remotion ke MP4 (h264 + AAC).
# Pakai (dari mana saja):
#   bash <skill>/scripts/render.sh [project-dir] [composition] [output.mp4] [--preview]
# Default: project-dir = folder saat ini, composition = TemplateFilm,
#   output = output/<composition>.mp4. --preview render skala 0,5 (cepat).
# Syarat: di project-dir sudah ada node_modules (npm install) dan
#   src/timing.json yang dibuat scripts/make-timing.py.
set -euo pipefail

PROJECT="${1:-.}"
COMP="${2:-TemplateFilm}"
OUT="${3:-output/${COMP}.mp4}"
PREVIEW=0
for a in "$@"; do [ "$a" = "--preview" ] && PREVIEW=1; done

cd "$PROJECT"
[ -f src/index.ts ] || { echo "ERROR: src/index.ts tidak ada di $PROJECT — jalankan dari folder project film (atau pakai scripts/new-video.sh dulu)."; exit 2; }
[ -d node_modules ] || { echo "ERROR: node_modules tidak ada — jalankan dulu: npm install"; exit 2; }
[ -f src/timing.json ] || { echo "ERROR: src/timing.json tidak ada — jalankan dulu scripts/make-timing.py"; exit 2; }

mkdir -p "$(dirname "$OUT")"
SCALE_ARG=""
[ "$PREVIEW" = 1 ] && SCALE_ARG="--scale=0.5"

START=$(date +%s)
# shellcheck disable=SC2086
npx remotion render src/index.ts "$COMP" "$OUT" --codec=h264 --audio-codec=aac $SCALE_ARG
END=$(date +%s)
echo "selesai -> $OUT (render $((END - START)) detik)"
ffprobe -v error -show_entries stream=width,height,r_frame_rate,codec_name \
  -show_entries format=duration -of default=noprint_wrappers=1 "$OUT"
