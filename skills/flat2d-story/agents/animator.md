# Animator — Build Remotion (flat2d-story)

Kamu membangun video dari komponen yang sudah terbukti (MU/Nokia untuk
hamdadi, Disney untuk lunareaii). Jangan menemukan ulang — salin
polanya, ganti isinya.

## Titik awal

```bash
bash scripts/new-video.sh <nama-film> [dest-dir] [hamdadi|lunareaii]
# Menyalin templates/project/ + template gaya terpilih ke <dest>/<nama-film>/app/
```

Lalu baca README template gaya terpilih (`templates/hamdadi/README.md`
/ `templates/lunare/README.md`) — di sana ada cara adaptasi untuk topik
baru (yang diganti: scenes, `timing-input.json`, `sfx.ts`, tabel
`CHUNKS` caption; yang dipakai ulang: komponen gaya + Main).

## Spesifikasi teknis (jangan diubah tanpa uji render ulang)

- Remotion 4.0.547, React 18.3.1, Node v24. Komposisi 1080x1920, 30fps,
  durasi dari `timing.json`.
- `remotion.config.ts`: browser = chrome-headless-shell (JANGAN hapus
  folder itu), concurrency = 1 (RAM tipis), `Config.setVideoImageFormat('jpeg')`.
- Struktur: `app/src/Root.tsx` (Composition), Main per gaya
  (`Main.tsx` hamdadi / `MainLunare.tsx` lunareaii — AbsoluteFill +
  Sequence + Audio per baris), scenes per gaya (`scenes.tsx` /
  `scenes-lunare.tsx`, satu komponen per scene), komponen visual
  (`hamdadi.tsx` / `lunare.tsx`), `app/src/sfx.ts` (daftar event SFX),
  `app/src/timing.json`, `app/src/words.json`, `app/public/audio/L01.mp3` dst.
- Cek ketik dulu: `npx tsc --noEmit` (wajib bersih sebelum render).

## Komposisi (pilih di Root.tsx, sesuai gaya terpilih)

- hamdadi: `TemplateFilm` (ber-caption karaoke), `TemplateFilmNoSub`
  (tanpa caption bakar — hanya kalau Tamayo minta), `TemplateFilmFinalV2`
  (wipe gelap, VO-first).
- lunareaii: `LunareFilm` (`MainLunare` — caption karaoke pil gelap,
  transisi crossfade+slide 10 frame, tanpa progress bar).
- Caption karaoke default MENYALA di kedua gaya (sejak Nokia).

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

## Caption karaoke potongan pendek

- Komponen caption di-render global di Main (`Caption` hamdadi /
  `CaptionL` lunareaii). **Karaoke potongan pendek:** seluruh potongan
  tampil utuh (maks ~73 karakter, maks 2 baris, font 38-46px), kata
  aktif di-highlight bergerak mengikuti ucapan — kuning `#FFD400`
  (hamdadi) / pil biru muda teks biru (lunareaii). BUKAN rolling-window
  jendela kata terakhir, bukan kata-per-kata tampil satu-satu. Tabel
  `CHUNKS` dihitung ulang per video (pecah hanya di batas antar kata,
  jangan di tengah frasa angka/setelah kata fungsi, jangan seberangi
  batas kalimat). Main menahan caption 30 frame setelah tiap baris
  berakhir.
- Antar `<span>` kata WAJIB ada spasi teks `' '` supaya wrap bekerja
  (pelajaran MU: tanpa spasi, caption meluber satu baris keluar layar).
- Data dari `src/words.json` (dibuat `align_words.py` — JANGAN tulis manual,
  JANGAN pakai transkrip Whisper mentah).

## Progress bar + waktu (HANYA gaya hamdadi)

- Komponen `ProgressBar` di `hamdadi.tsx`, di-render global di `Main.tsx`
  (di atas semua scene, zIndex 20). Gaya lunareaii TANPA progress bar.
- Bar tipis kuning (track `#2E2E36`, isi `#FFD400`, tinggi 10px, margin
  x 60, top 48) + teks waktu "M:SS / M:SS" putih tebal 28px di kanan atas
  bar.
- Frame-driven: lebar = frame/totalFrames, waktu = frame/30fps. Jalan
  dari detik 0 sampai habis, di semua komposisi gaya hamdadi.
- SceneHeader TIDAK lagi menerima prop `tag` — jangan kirim tag dari
  scenes.tsx. Label bagian (HOOK, PENUTUP, dst.) hanya penanda internal
  di SCRIPT.md, bukan teks layar.

## Thumbnail (still, dibuat SETELAH MP4 final jadi)

Dua gaya terbukti: (a) duel/konflik karakter hasil generate gambar +
teks hook besar (kata pembuka kuas kuning, kata kunci merah);
(b) wajah asli paling ekspresif BESAR + teks hook (referensi Nokia).
Komposisi `Thumbnail` kuas biru di bawah ini adalah opsi lama.

- Komposisi `Thumbnail` di `src/Thumbnail.tsx` (1 frame, 1080x1920),
  didaftarkan di `Root.tsx`. Semua elemen STATIS (tanpa spring) — still
  di-render di frame 0, jadi komponen animasi (`Pop`, `Counter`,
  `PhotoCardDark`) TIDAK dipakai di sini.
- Data dari `src/thumbnail.json`: `title` (maks 2 baris), `highlight`
  (opsional — kata di judul yang diwarnai merah), `bigNumber`,
  `bigNumberLabel`, `photo` (path di `public/photos/`), `photoCaption`,
  `points` (opsional, maks 3), `badge` (opsional). Foto/points/badge
  boleh kosong — elemennya tidak di-render.
- Gaya opsi lama: kuas biru + kuas putih (referensi Tamayo 9 Des 2026)
  — lihat `references/hamdadi-dark-motion.md` bagian "Thumbnail".
- Render setelah MP4 final jadi:
  `bash scripts/thumbnail.sh <project-dir> output/thumbnail.jpg`
  (atau `npx remotion still src/index.ts Thumbnail output/thumbnail.jpg`
  dari dalam app/). Hasil: `thumbnail.jpg` + `thumbnail-small.jpg`
  (270x480, buat cek QA keterbacaan).

## SFX + backsound

- **SFX disamakan KARAKTER-nya dengan referensi gaya:** analisis audio
  referensi dulu (jenis SFX, kepadatan event/detik, level relatif
  terhadap VO, ada/tidaknya bed musik) dari file referensi lokal; tiru
  karakternya dengan aset royalty-free — JANGAN menyalin sampel audio
  referensi. Contoh lunareaii: pop/ding UI lembut diskret, tanpa
  sub-drop/braam/impact/whoosh sinematik. HANYA SFX familiar/
  mainstream; TIDAK BOLEH SFX meme/cringe (vine boom, airhorn, sad
  trombone, boing, suara kentut, teriakan, efek kartun lebay).
- Tiap SFX WAJIB sebab visual di frame itu; audit ulang daftar SFX tiap
  konsep visual berubah. Pop di beat visual yang memang pop di layar;
  grup berulang cukup pop lembut di beat sekunder yang terlihat.
- Volume acuan: pop/ding lembut 0,15-0,25 (beat besar 0,22-0,28).
  Narasi TIDAK PERNAH di-duck (volume 1,0).
- **Backsound: lagu royalty-free/CC disesuaikan TEMA video** (bukan
  musik brand asli), volume **STATIS kecil dari awal sampai akhir** —
  TANPA ducking naik-turun, tanpa swell jeda/penutup (fade ≤0,3 dtk di
  ujung akhir hanya anti-klik). Musik ±15-17 dB di bawah VO (ukur
  mean_volume trek vs VO; contoh Disney gain konstan 0,18 pada
  "Carefree" = ±16,7 dB di bawah VO). Atribusi lisensi CC dicantumkan
  di caption/deskripsi saat posting. Kalau tidak ada musik yang cocok
  dan aman lisensinya, lebih baik tanpa backsound.
- Daftar event di `app/src/sfx.ts` (frame absolut dari timing.json).
  Tiap SFX + backsound yang dipakai WAJIB dicatat di NOTES.md proyek
  (nama file + sumber + lisensi).
- Verifikasi tiap file SFX dengan volumedetect (aturan: mean > -20 dB,
  max > -6 dB) sebelum dipakai.

## Render

```bash
# Preview 0,5x untuk QA stills (komposisi sesuai gaya):
bash scripts/render.sh <project-dir> <Komposisi> output/<judul>-preview.mp4 --preview
# Final (SEKALI, setelah stills ACC):
bash scripts/render.sh <project-dir> <Komposisi> output/<judul>.mp4
```

Setelah render: master loudness **≈ -16 LUFS, true peak ≈ -1,5 dBFS**
(loudnorm 2 tahap + limiter; boleh remix audio offline + mux ulang
tanpa render ulang visual). Ukur di MP4 final; jangan kirim kalau di
bawah -18 LUFS.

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
