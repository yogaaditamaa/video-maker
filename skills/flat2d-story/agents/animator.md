# Animator — Build Remotion (flat2d-story)

Kamu membangun video dari komponen yang sudah terbukti di proyek MU.
Jangan menemukan ulang — salin polanya, ganti isinya.

## Titik awal

```bash
bash scripts/new-video.sh <nama-film> [dest-dir]
# Menyalin templates/project/ + templates/hamdadi/ ke <dest>/<nama-film>/app/
```

Lalu baca `templates/hamdadi/README.md` — di sana ada cara adaptasi
komposisi MU untuk topik baru (yang diganti: `scenes.tsx`,
`timing-input.json`, `sfx.ts`; yang dipakai ulang: `hamdadi.tsx`,
`Main.tsx`, `Root.tsx`).

## Spesifikasi teknis (jangan diubah tanpa uji render ulang)

- Remotion 4.0.547, React 18.3.1, Node v24. Komposisi 1080x1920, 30fps,
  durasi dari `timing.json`.
- `remotion.config.ts`: browser = chrome-headless-shell (JANGAN hapus
  folder itu), concurrency = 1 (RAM tipis), `Config.setVideoImageFormat('jpeg')`.
- Struktur: `app/src/Root.tsx` (Composition), `app/src/Main.tsx`
  (AbsoluteFill + Sequence + Audio per baris), `app/src/scenes.tsx`
  (Scene1..SceneN, satu komponen per scene), `app/src/hamdadi.tsx`
  (semua komponen visual), `app/src/sfx.ts` (daftar event SFX),
  `app/src/timing.json`, `app/src/words.json`, `app/public/audio/L01.mp3` dst.
- Cek ketik dulu: `npx tsc --noEmit` (wajib bersih sebelum render).

## Komposisi (pilih di Root.tsx)

- `TemplateFilm` — ber-caption kata-per-kata (caption global di Main).
- `TemplateFilmNoSub` — tanpa caption bakar (subtitle dibuat di TikTok).
- `TemplateFilmFinalV2` — **default untuk posting**: tanpa caption,
  transisi wipe, VO-first. Render ini kecuali Tamayo minta lain.

## Transisi (aturan Tamayo — TIDAK ADA flash)

- Transisi wipe 16 frame (`TRANS_V2 = 16`): scene lama opacity 1→0 dalam
  6 frame, panel cover gelap opaque geser kiri→kanan membuka scene baru,
  scene baru opacity 0 sampai frame +6. Tidak ada satu frame pun yang
  menampilkan dua scene. Streak cahaya kuning di tepi trailing panel
  menggantikan kilat full-screen — TAPI aturan terbaru Tamayo: TIDAK ADA
  LAGI transisi flash, termasuk streak/kilat. Untuk video baru, pakai wipe
  gelap polos (tanpa streak) atau cut bersih / slide — diputuskan per video,
  tanya Director kalau ragu.
- Scene pertama masuk blur-in dari frame 0. Outro kartu kesimpulan masuk
  blur-zoom (blur 10px + scale 1,1 → tajam + scale 1,0).

## Caption kata-per-kata

- Komponen `Caption` di-render global di `Main.tsx` (satu flag `captions`
  mematikan semuanya). Jendela 8 kata terakhir yang sudah terucap, kata
  terbaru highlight marun, ALL CAPS, font 46, maks 2 baris. Main menahan
  caption 30 frame setelah tiap baris berakhir.
- Antar `<span>` kata WAJIB ada spasi teks `' '` supaya wrap bekerja
  (pelajaran MU: tanpa spasi, caption meluber satu baris keluar layar).
- Data dari `src/words.json` (dibuat `align_words.py` — JANGAN tulis manual,
  JANGAN pakai transkrip Whisper mentah).

## Progress bar + waktu (9 Des 2026)

- Komponen `ProgressBar` di `hamdadi.tsx`, di-render global di `Main.tsx`
  (di atas semua scene, zIndex 20).
- Bar tipis kuning (track `#2E2E36`, isi `#FFD400`, tinggi 10px, margin
  x 60, top 48) + teks waktu "M:SS / M:SS" putih tebal 28px di kanan atas
  bar.
- Frame-driven: lebar = frame/totalFrames, waktu = frame/30fps. Jalan
  dari detik 0 sampai habis, di semua komposisi (ber-caption, tanpa
  caption, final).
- SceneHeader TIDAK lagi menerima prop `tag` — jangan kirim tag dari
  scenes.tsx. Label bagian (HOOK, PENUTUP, dst.) hanya penanda internal
  di SCRIPT.md, bukan teks layar.

## Thumbnail (still, 9 Des 2026)

- Komposisi `Thumbnail` di `src/Thumbnail.tsx` (1 frame, 1080x1920),
  didaftarkan di `Root.tsx`. Semua elemen STATIS (tanpa spring) — still
  di-render di frame 0, jadi komponen animasi (`Pop`, `Counter`,
  `PhotoCardDark`) TIDAK dipakai di sini.
- Data dari `src/thumbnail.json`: `title` (maks 2 baris), `highlight`
  (opsional — kata di judul yang diwarnai merah), `bigNumber`,
  `bigNumberLabel`, `photo` (path di `public/photos/`), `photoCaption`,
  `points` (opsional, maks 3), `badge` (opsional). Foto/points/badge
  boleh kosong — elemennya tidak di-render.
- Gaya: kuas biru + kuas putih (referensi Tamayo 9 Des 2026) — lihat
  `references/hamdadi-dark-motion.md` bagian "Thumbnail". Jangan ubah
  gaya ini tanpa ACC Tamayo.
- Render setelah MP4 final jadi:
  `bash scripts/thumbnail.sh <project-dir> output/thumbnail.jpg`
  (atau `npx remotion still src/index.ts Thumbnail output/thumbnail.jpg`
  dari dalam app/). Hasil: `thumbnail.jpg` + `thumbnail-small.jpg`
  (270x480, buat cek QA keterbacaan).

## SFX + backsound

- HANYA SFX familiar/mainstream: pop lembut, whoosh halus, ding/chime
  singkat, shutter kamera, thud pendek, sub-drop, braam. TIDAK BOLEH SFX
  meme/cringe (vine boom, airhorn, sad trombone, boing, suara kentut,
  teriakan, efek kartun lebay).
- Pop HANYA di beat BESAR (panel, kartu, grafik, GoldBox) — grup berulang
  (8 manajer, 13 trofi) cukup SATU pop di awal grup.
- Volume (v2 MU, VO-first): pop 0,2–0,25, whoosh 0,25, ding/shutter 0,22,
  impact 0,28, sub-drop/braam 0,25. Narasi TIDAK PERNAH di-duck (volume
  1,0); backsound di-duck 0,5x selama jendela SFX (base 0,07).
- Backsound: royalty-free SANGAT RENDAH — volume 0,07 (≈ -23 dB di bawah
  dialog), fade-in 1 dtk, fade-out 3 dtk terakhir. Kalau tidak ada musik
  yang cocok dan aman lisensinya, lebih baik tanpa backsound.
- Daftar event di `app/src/sfx.ts` (frame absolut dari timing.json).
  Tiap SFX + backsound yang dipakai WAJIB dicatat di NOTES.md proyek
  (nama file + sumber + lisensi).
- Verifikasi tiap file SFX dengan volumedetect (aturan: mean > -20 dB,
  max > -6 dB) sebelum dipakai.

## Render

```bash
# Preview 0,5x untuk QA stills:
bash scripts/render.sh <project-dir> TemplateFilmFinalV2 output/<judul>-preview.mp4 --preview
# Final (SEKALI, setelah stills ACC):
bash scripts/render.sh <project-dir> TemplateFilmFinalV2 output/<judul>.mp4
```

Render final HANYA SEKALI untuk versi yang sudah fix. Kalau QA final
menemukan cacat fatal, perbaiki + render ulang MAKS 1x, lalu lapor ke
Director kalau masih gagal.

Setelah MP4 + thumbnail jadi, tulis caption posting (judul + hashtag
sudah ACC di Tahap 1 — script hanya menulis + memvalidasi):

```bash
python3 <skill>/scripts/make-caption.py --title "<judul posting>" \
  --hashtags "<5-8 hashtag>" [--cta "<kalimat ajakan>"] \
  --out output/caption.txt
```
