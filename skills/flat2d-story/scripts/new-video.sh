#!/usr/bin/env bash
# Buat folder film baru gaya flat2d-story dari template.
# Pakai: bash <skill>/scripts/new-video.sh <nama-film> [dest-dir]
#   dest-dir default: ~/workspace/animasi/remotion-video
# Hasil: <dest>/<nama-film>/app/ (project Remotion) +
#        <dest>/<nama-film>/SCRIPT.md + NOTES.md (dari templates/film-2d).
# Setelah itu: cd ke app, npm install, isi public/audio, jalankan make-timing.py.
set -euo pipefail

SKILL="$(cd "$(dirname "$0")/.." && pwd)"
NAME="${1:-}"
DEST="${2:-$HOME/workspace/animasi/remotion-video}"
[ -n "$NAME" ] || { echo "pakai: bash new-video.sh <nama-film> [dest-dir]"; exit 2; }

TARGET="$DEST/$NAME"
[ -e "$TARGET" ] && { echo "ERROR: sudah ada: $TARGET"; exit 2; }
mkdir -p "$TARGET/app"
cp -r "$SKILL/templates/project/"* "$TARGET/app/"
cp -r "$SKILL/templates/hamdadi/"* "$TARGET/app/src/"
rm -f "$TARGET/app/src/README.md"  # panduan adaptasi, bukan file source
# Font thumbnail (Montserrat + Poppins, OFL) pindah ke public/fonts —
# staticFile() di Thumbnail.tsx membacanya dari sana, bukan dari src/.
rm -rf "$TARGET/app/src/fonts"
mkdir -p "$TARGET/app/public/fonts"
cp "$SKILL/templates/hamdadi/fonts/"*.ttf "$TARGET/app/public/fonts/"
cp "$SKILL/templates/film-2d/SCRIPT.md" "$TARGET/SCRIPT.md"
cp "$SKILL/templates/film-2d/NOTES.md" "$TARGET/NOTES.md"

echo "film baru -> $TARGET"
echo "langkah berikutnya:"
echo "  cd $TARGET/app && npm install"
echo "  # 1. isi SCRIPT.md (naskah 10 baris + angka kunci + visual beat) dan ACC Tamayo"
echo "  # 2. isi public/audio/L01.mp3 dst. (ElevenLabs Saos Cocol, per baris)"
echo "  # 3. ganti src/scenes.tsx dengan scene topik baru (lihat templates/hamdadi/README.md)"
echo "  python3 $SKILL/scripts/make-timing.py --input src/timing-input.json --audio-dir public/audio --out src/timing.json"
echo "  python3 $SKILL/scripts/align_words.py --app-dir ."
echo "  npx tsc --noEmit"
echo "  bash $SKILL/scripts/render.sh . TemplateFilmFinalV2 output/$NAME.mp4 --preview   # QA stills dulu"
echo "  bash $SKILL/scripts/render.sh . TemplateFilmFinalV2 output/$NAME.mp4              # final, SEKALI"
echo "  bash $SKILL/scripts/thumbnail.sh . output/thumbnail.jpg                           # thumbnail 1080x1920"
echo "  python3 $SKILL/scripts/make-caption.py --title \"<judul posting>\" --hashtags \"<5-8 hashtag>\" --out output/caption.txt  # caption posting"
