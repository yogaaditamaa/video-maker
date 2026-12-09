#!/usr/bin/env python3
"""Tulis caption posting (judul + hashtag + CTA opsional) ke caption.txt.

Caption posting = teks yang ditempel saat upload ke TikTok / YouTube Shorts.
BEDA dengan "caption bakar" (subtitle kata-per-kata di dalam video) — yang
itu diurus align_words.py + Main.tsx, bukan script ini.

Pakai:
  python3 scripts/make-caption.py --title "Glazer Bikin MU Puasa Gelar 13 Tahun" \
    --hashtags "#ManchesterUnited #MU #Glazer #PremierLeague #SepakBola" \
    --cta "Menurut lo, salah siapa? Komen di bawah." \
    --out output/caption.txt

Aturan (9 Des 2026):
  - Judul posting = judul video yang sudah ACC (maks 100 karakter).
  - Hashtag 5-8, dari paling spesifik ke umum, semua diawali '#',
    tanpa duplikat, tanpa tag generik spam (#fyp, #viral, #foryou, dsb.).
  - CTA opsional, maks 120 karakter.
Keluar: exit 2 + pesan jelas kalau ada aturan yang dilanggar.
"""
import argparse
import sys
from pathlib import Path

BANNED = {"#fyp", "#viral", "#foryou", "#fypシ", "#trending", "#explore", "#reels"}
MAX_TITLE = 100
MAX_CTA = 120
MIN_TAGS = 5
MAX_TAGS = 8


def fail(msg):
    print(f"ERROR: {msg}", file=sys.stderr)
    sys.exit(2)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--title", required=True, help="Judul posting (= judul video, maks 100 karakter)")
    p.add_argument("--hashtags", required=True, help="Hashtag dipisah spasi, mis. \"#MU #Glazer\"")
    p.add_argument("--cta", default="", help="Kalimat ajakan opsional (maks 120 karakter)")
    p.add_argument("--out", default="output/caption.txt", help="File hasil (default: output/caption.txt)")
    args = p.parse_args()

    title = args.title.strip()
    if not title:
        fail("judul kosong")
    if len(title) > MAX_TITLE:
        fail(f"judul {len(title)} karakter, maks {MAX_TITLE} — pendekkan dulu")

    tags = args.hashtags.split()
    if not (MIN_TAGS <= len(tags) <= MAX_TAGS):
        fail(f"hashtag {len(tags)}, harus {MIN_TAGS}-{MAX_TAGS}")
    seen = set()
    for t in tags:
        if not t.startswith("#") or len(t) < 2 or " " in t:
            fail(f"hashtag tidak valid: {t!r} (harus diawali '#', tanpa spasi)")
        if t.lower() in BANNED:
            fail(f"hashtag generik/spam dilarang: {t!r} — pakai tag spesifik topik saja")
        if t.lower() in seen:
            fail(f"hashtag duplikat: {t!r}")
        seen.add(t.lower())

    cta = args.cta.strip()
    if len(cta) > MAX_CTA:
        fail(f"CTA {len(cta)} karakter, maks {MAX_CTA}")

    lines = [title, " ".join(tags)]
    if cta:
        lines.append(cta)
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"caption ditulis -> {out} (judul {len(title)} karakter, {len(tags)} hashtag)")


if __name__ == "__main__":
    main()
