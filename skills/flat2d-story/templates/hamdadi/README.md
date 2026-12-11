# templates/hamdadi — Komposisi film gaya flat2d-story

Salinan struktur `src/` proyek MU Glazer ("Glazer Bikin MU Puasa Gelar
13 Tahun", 8 Des 2026, QA PASS) — komposisi yang SUDAH TERBUKTI jalan.
`scripts/new-video.sh` menyalin folder ini ke `app/src/` video baru
(menimpa `Root.tsx` generik dari `templates/project/`).

> **CATATAN 9 Des 2026 (revisi Tamayo setelah video MU):** SceneHeader
> tidak lagi menampilkan tag bagian (HOOK, PENUTUP, dst. — label internal
> di SCRIPT.md saja), dan ProgressBar + waktu "M:SS / M:SS" selalu tampil
> di atas (komponen `ProgressBar` di `hamdadi.tsx`, di-render di `Main.tsx`).
> Ditambah komposisi still `Thumbnail` (judul hook + angka terbesar +
> foto BUKTI, 1080x1920, tanpa watermark/tag/progress bar) — data dari
> `src/thumbnail.json`, render dengan `scripts/thumbnail.sh`.
> Video MU yang sudah diposting TIDAK diubah — aturan ini untuk video
> berikutnya.

## Yang ada di sini

- `hamdadi.tsx` — SEMUA komponen visual gaya ini, dipakai ulang apa adanya:
  `H` (palet), `Pop`, `StepPill`, `SceneTitle`, `SceneHeader`, `GoldBox`,
  `PhotoCardDark`, `Cursor`, `Panel`, `KVRow`, `BigNumberDark`, `Counter`,
  `BarRow`, `ManagerSlot`, `TrophyRow`, `Toggle`, `Stamp`, `FloatChip`,
  `FlowDiagram`, `StadiumCutaway`, `Caption`. SEMUA visual SVG/CSS, tanpa
  Three.js / WebGL.
- `Main.tsx` — komposisi film: `TemplateFilm` (ber-caption), `Main`
  dengan prop `captions` / `final` / `v2`. Transisi wipe 16 frame,
  background bokeh + grid + sapuan cahaya, outro blur-zoom. Caption
  kata-per-kata di-render global di sini.
- `Root.tsx` — registrasi komposisi: `TemplateFilm`, `TemplateFilmNoSub`
  (tanpa caption bakar), `TemplateFilmFinal` (v3), `TemplateFilmFinalV2`
  (default posting — wipe, VO-first), `Thumbnail` (still 1080x1920,
  1 frame — data dari `thumbnail.json`).
- `Thumbnail.tsx` + `thumbnail.json` — komposisi still thumbnail gaya
  referensi Tamayo (baris atas kicker + ikon server, kuas biru + kuas
  putih, kata kunci merah, kartu foto BUKTI lebar, poin ceklis hijau,
  badge kuning, gelombang biru): angka hook raksasa putih + judul hook
  (maks 2 baris) + kartu foto "BUKTI". Semua elemen statis (tanpa spring
  — still di-render di frame 0). Render: `bash
  <skill>/scripts/thumbnail.sh <project-dir> output/thumbnail.jpg`.
- `fonts/` — Montserrat (Black normal + Italic) + Poppins (Bold +
  ExtraBold), OFL — font thumbnail, disalin `new-video.sh` ke
  `app/public/fonts/`. Jangan hapus (lihat `fonts/README.md`).
- `scenes.tsx` — **CONTOH 8 scene MU — GANTI dengan scene topik baru.**
  Ini contoh cara memakai komponen `hamdadi.tsx` per scene (3-6 visual
  beat per scene, pop-in berurutan mengikuti narasi). Jangan pakai isinya
  untuk topik lain.
- `sfx.ts` — **CONTOH daftar event SFX MU (44 event)** — ganti dengan
  event topik baru (frame absolut dari timing.json). Pola volumenya
  (pop 0,2–0,25, whoosh 0,25, ding/shutter 0,22, impact 0,28,
  sub-drop/braam 0,25) dipakai ulang.
- `timing.json` + `timing-input.json` + `words.json` — **CONTOH format**
  dari proyek MU (3069 frame = 102,30 dtk). `make-timing.py` dan
  `align_words.py` akan menimpa ketiganya dengan data topik baru.

## Cara adaptasi untuk video baru

1. Salin folder ini ke `app/src/` (sudah dilakukan `new-video.sh`).
2. Tulis `SCRIPT.md` baru (naskah + angka kunci + visual beat per baris)
   dan ACC Tamayo.
3. Isi `public/audio/L01.mp3` dst. (ElevenLabs per baris, default Serena (prefer suara perempuan)).
4. Tulis `src/timing-input.json` baru (scene + baris per scene), lalu:
   `python3 <skill>/scripts/make-timing.py --input src/timing-input.json --audio-dir public/audio --out src/timing.json`
5. `python3 <skill>/scripts/align_words.py --app-dir .` (buat `words.json`).
6. Tulis `src/scenes.tsx` baru — satu komponen per scene, pakai komponen
   dari `hamdadi.tsx`. Ikuti grammar di
   `references/hamdadi-dark-motion.md` (layout baku, zona mati, palet).
7. Tulis `src/sfx.ts` baru (atau kosongkan dulu — SFX boleh ditambah
   setelah visual ACC; JANGAN asal tempel SFX tanpa sebab visual).
8. `npx tsc --noEmit` → render preview 0,5x → QA stills → render final
   SEKALI (`TemplateFilmFinalV2`).

## Yang JANGAN diubah tanpa alasan

- `hamdadi.tsx` (komponen) dan struktur `Main.tsx` — sudah teruji.
  Kalau ada yang terasa salah, baca dulu `references/hamdadi-dark-motion.md`
  bagian "Aturan keras" + "Catatan Tamayo untuk video BERIKUTNYA"
  (tanpa flash, background lebih banyak + lebih cepat).
- Jangan pakai logo/crest resmi atau wajah asli yang digambar persis.
