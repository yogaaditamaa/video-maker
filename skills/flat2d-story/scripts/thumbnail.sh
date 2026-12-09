#!/usr/bin/env bash
# Render thumbnail still (1080x1920 JPG) dari komposisi Thumbnail.
# Pakai: bash <skill>/scripts/thumbnail.sh [project-dir] [output.jpg]
# Default: project-dir = folder saat ini, output = output/thumbnail.jpg.
# Syarat: node_modules ada (npm install), src/thumbnail.json sudah diisi
# (judul hook + angka terbesar + foto bukti di public/photos/).
# Hasil: thumbnail.jpg + thumbnail-small.jpg (270x480, buat cek QA keterbacaan).
set -euo pipefail

PROJECT="${1:-.}"
OUT="${2:-output/thumbnail.jpg}"
cd "$PROJECT"
[ -f src/index.ts ] || { echo "ERROR: src/index.ts tidak ada di $PROJECT — jalankan dari folder project film (atau pakai scripts/new-video.sh dulu)."; exit 2; }
[ -d node_modules ] || { echo "ERROR: node_modules tidak ada — jalankan dulu: npm install"; exit 2; }
[ -f src/thumbnail.json ] || { echo "ERROR: src/thumbnail.json tidak ada — isi dulu (judul + angka hook + foto)"; exit 2; }

mkdir -p "$(dirname "$OUT")"
npx remotion still src/index.ts Thumbnail "$OUT"
ffmpeg -v error -y -i "$OUT" -vf scale=270:480 "$(dirname "$OUT")/thumbnail-small.jpg"
echo "selesai -> $OUT (+ thumbnail-small.jpg 270x480 buat cek QA)"
ffprobe -v error -show_entries stream=width,height -of default=noprint_wrappers=1 "$OUT"
