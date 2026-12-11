#!/usr/bin/env bash
# Buat folder film baru gaya flat2d-story dari template.
# Pakai: bash <skill>/scripts/new-video.sh <nama-film> [dest-dir] [gaya]
#   dest-dir default: ~/workspace/animasi/remotion-video
#   gaya: hamdadi (gelap, default) | lunareaii (terang biru pucat)
# Hasil: <dest>/<nama-film>/app/ (project Remotion) +
#        <dest>/<nama-film>/SCRIPT.md + NOTES.md (dari templates/film-2d).
# Setelah itu: cd ke app, npm install, isi public/audio, jalankan make-timing.py.
set -euo pipefail

SKILL="$(cd "$(dirname "$0")/.." && pwd)"
NAME="${1:-}"
DEST="${2:-$HOME/workspace/animasi/remotion-video}"
STYLE="${3:-hamdadi}"
[ -n "$NAME" ] || { echo "pakai: bash new-video.sh <nama-film> [dest-dir] [hamdadi|lunareaii]"; exit 2; }
case "$STYLE" in
  hamdadi|lunareaii) ;;
  *) echo "ERROR: gaya harus hamdadi atau lunareaii (dapat: $STYLE)"; exit 2 ;;
esac

TARGET="$DEST/$NAME"
[ -e "$TARGET" ] && { echo "ERROR: sudah ada: $TARGET"; exit 2; }
mkdir -p "$TARGET/app"
cp -r "$SKILL/templates/project/"* "$TARGET/app/"
mkdir -p "$TARGET/app/public/fonts"

if [ "$STYLE" = "hamdadi" ]; then
  cp -r "$SKILL/templates/hamdadi/"* "$TARGET/app/src/"
  rm -f "$TARGET/app/src/README.md"  # panduan adaptasi, bukan file source
  # Font thumbnail (Montserrat + Poppins, OFL) pindah ke public/fonts —
  # staticFile() di Thumbnail.tsx membacanya dari sana, bukan dari src/.
  rm -rf "$TARGET/app/src/fonts"
  cp "$SKILL/templates/hamdadi/fonts/"*.ttf "$TARGET/app/public/fonts/"
  COMPOSITION="TemplateFilmFinalV2"
  SCENES="src/scenes.tsx"
  TEMPLATE_README="templates/hamdadi/README.md"
else
  # Gaya lunareaii: komponen + Main disalin; file contoh Disney
  # diganti nama jadi nama kerja (isinya WAJIB ditulis ulang per topik).
  cp "$SKILL/templates/lunare/lunare.tsx" "$TARGET/app/src/lunare.tsx"
  cp "$SKILL/templates/lunare/MainLunare.tsx" "$TARGET/app/src/MainLunare.tsx"
  cp "$SKILL/templates/lunare/Root.tsx" "$TARGET/app/src/Root.tsx"
  cp "$SKILL/templates/lunare/scenes-lunare.contoh-disney.tsx" "$TARGET/app/src/scenes-lunare.tsx"
  cp "$SKILL/templates/lunare/sfx.contoh-disney.ts" "$TARGET/app/src/sfx.ts"
  cp "$SKILL/templates/lunare/timing.contoh.json" "$TARGET/app/src/timing.json"
  cp "$SKILL/templates/lunare/words.contoh.json" "$TARGET/app/src/words.json"
  # Font gaya lunareaii (Plus Jakarta Sans + Playfair Display Italic, OFL)
  # dibaca useLunareFonts via staticFile('fonts/...') dari public/fonts.
  cp "$SKILL/templates/lunare/fonts/"*.ttf "$TARGET/app/public/fonts/"
  COMPOSITION="LunareFilm"
  SCENES="src/scenes-lunare.tsx"
  TEMPLATE_README="templates/lunare/README.md"
fi

cp "$SKILL/templates/film-2d/SCRIPT.md" "$TARGET/SCRIPT.md"
cp "$SKILL/templates/film-2d/NOTES.md" "$TARGET/NOTES.md"

echo "film baru -> $TARGET (gaya: $STYLE)"
echo "langkah berikutnya:"
echo "  cd $TARGET/app && npm install"
echo "  # 1. isi SCRIPT.md (judul fenomenal + naskah 10 baris + angka kunci + visual beat) dan ACC Tamayo"
echo "  # 2. isi public/audio/L01.mp3 dst. (ElevenLabs per baris, default Serena) + public/audio/backsound.mp3 (sesuai tema, volume statis kecil)"
echo "  # 3. ganti $SCENES dengan scene topik baru + hitung ulang tabel CHUNKS caption (lihat $TEMPLATE_README)"
echo "  #    JANGAN lupa ganti src/timing-input.json dengan teks topik baru sebelum align_words.py"
echo "  python3 $SKILL/scripts/make-timing.py --input src/timing-input.json --audio-dir public/audio --out src/timing.json"
echo "  python3 $SKILL/scripts/align_words.py --app-dir ."
echo "  npx tsc --noEmit"
echo "  bash $SKILL/scripts/render.sh . $COMPOSITION output/$NAME.mp4 --preview   # QA stills dulu"
echo "  bash $SKILL/scripts/render.sh . $COMPOSITION output/$NAME.mp4              # final, SEKALI + loudnorm -16 LUFS"
echo "  # thumbnail SETELAH video selesai (duel karakter / wajah ekspresif), lalu caption posting:"
echo "  python3 $SKILL/scripts/make-caption.py --title \"<judul posting>\" --hashtags \"<5-8 hashtag>\" --out output/caption.txt"
