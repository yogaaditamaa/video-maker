#!/usr/bin/env bash
# Ambil 6 still frame dari video jadi untuk QA visual (tanpa browser).
# Pakai: bash <skill>/scripts/stills.sh <video.mp4> <outdir> [detik1 detik2 ...]
# Tanpa daftar detik: ambil 6 frame merata di 10%, 25%, 40%, 55%, 70%, 85%
# durasi video. Hasil: still_001.jpg .. still_006.jpg + sheet.jpg (lembar kontak).
set -euo pipefail

[ $# -ge 2 ] || { echo "pakai: bash stills.sh <video.mp4> <outdir> [detik ...]"; exit 2; }
VIDEO="$1"; OUTDIR="$2"; shift 2
[ -f "$VIDEO" ] || { echo "ERROR: video tidak ada: $VIDEO"; exit 2; }
mkdir -p "$OUTDIR"

DUR=$(ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$VIDEO")
TIMES=("$@")
if [ ${#TIMES[@]} -eq 0 ]; then
  TIMES=()
  for p in 10 25 40 55 70 85; do
    TIMES+=("$(python3 -c "print(round($DUR * $p / 100, 2))")")
  done
fi

i=0
for t in "${TIMES[@]}"; do
  i=$((i + 1))
  ffmpeg -v error -y -ss "$t" -i "$VIDEO" -frames:v 1 -q:v 3 \
    "$OUTDIR/still_$(printf %03d $i).jpg"
  echo "still $i @ ${t}s -> $OUTDIR/still_$(printf %03d $i).jpg"
done

# Lembar kontak: susun still berdampingan (video vertikal -> 6 kolom).
ffmpeg -v error -y -i "$OUTDIR/still_001.jpg" -i "$OUTDIR/still_002.jpg" \
  -i "$OUTDIR/still_003.jpg" -i "$OUTDIR/still_004.jpg" \
  -i "$OUTDIR/still_005.jpg" -i "$OUTDIR/still_006.jpg" \
  -filter_complex "[0:v]scale=270:-1[a];[1:v]scale=270:-1[b];[2:v]scale=270:-1[c];[3:v]scale=270:-1[d];[4:v]scale=270:-1[e];[5:v]scale=270:-1[f];[a][b][c][d][e][f]xstack=inputs=6:layout=0_0|w0_0|w0+w1_0|w0+w1+w2_0|w0+w1+w2+w3_0|w0+w1+w2+w3+w4_0[out]" \
  -map "[out]" "$OUTDIR/sheet.jpg" 2>/dev/null || \
  echo "catatan: sheet.jpg gagal dibuat (tetap pakai still_*.jpg satu per satu)"
echo "sheet -> $OUTDIR/sheet.jpg"
