# templates/project — Project Remotion bersih (1 film)

Project kosong yang siap `npm install`. Isi `src/` di sini baru lengkap
setelah kamu menyalin film dari `templates/hamdadi/` ke dalamnya
(`scripts/new-video.sh` melakukannya untukmu).

## Cara pakai (film baru)

```bash
# 1. Scaffold film baru dari skill ini:
bash skills/flat2d-story/scripts/new-video.sh <nama-film>

# 2. Install (sekali per film):
cd <nama-film>/app && npm install

# 3. Isi SCRIPT.md (naskah + angka kunci + visual beat) dan ACC Tamayo,
#    isi public/audio/L01.mp3 dst. (ElevenLabs per baris, default Serena (prefer suara perempuan)),
#    tulis src/scenes.tsx baru (lihat templates/hamdadi/README.md),
#    lalu buat timing.json + words.json dari durasi audio asli:
python3 ../../skills/flat2d-story/scripts/make-timing.py \
  --input src/timing-input.json --audio-dir public/audio --out src/timing.json
python3 ../../skills/flat2d-story/scripts/align_words.py --app-dir .

# 4. Cek ketik + render preview (QA stills dulu) + render final SEKALI:
npx tsc --noEmit
bash ../../skills/flat2d-story/scripts/render.sh . TemplateFilmFinalV2 output/<nama-film>.mp4 --preview
bash ../../skills/flat2d-story/scripts/render.sh . TemplateFilmFinalV2 output/<nama-film>.mp4
```

## Browser

- **Windows:** jalankan sekali `npx remotion browser ensure`, biarkan
  browser default Remotion yang dipakai.
- **VM:** set env var `REMOTION_BROWSER` ke path chrome-headless-shell
  yang sudah terbukti, atau taruh folder `chrome-headless-shell/` di
  sebelah `remotion.config.ts`. Jangan pakai system Chrome — ke-lock policy
  dan tidak bisa render.

## Yang ada di sini

- `package.json` — Remotion 4.0.547, React 18.3.1 (versi yang sudah terbukti
  jalan). Jangan naikkan ke React 19 / Remotion lain tanpa uji render ulang.
- `remotion.config.ts` — concurrency 1 (RAM tipis), jpeg quality 85.
- `src/index.ts`, `src/Root.tsx` — registrasi komposisi (Root generik;
  ditimpa `Root.tsx` dari `templates/hamdadi/` saat scaffold).
- `src/Main.tsx`, `src/scenes.tsx`, `src/hamdadi.tsx`, `src/sfx.ts`,
  `src/timing.json`, `src/timing-input.json`, `src/words.json` — datang
  dari `templates/hamdadi/`, salin ke sini.
- `public/audio/` — kosong di template; isi dengan `L01.mp3`, `L02.mp3`, dst.
