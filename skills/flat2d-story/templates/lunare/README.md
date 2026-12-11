# Template lunare — gaya @lunareaii (terang, kartu putih)

Komposisi film gaya `lunareaii`, disalin dari proyek "Disney Hampir Bunuh
Pixar" (11 Des 2026, QA PASS, tayang TikTok + YouTube Shorts). Grammar
lengkap gaya: `references/lunareaii.md`. Aturan produksi: `SKILL.md`.

## Isi folder

- `lunare.tsx` — SEMUA komponen visual gaya ini (palet `L`, font loader,
  `Pop`, `Background` + watermark, `TopPill`, `Eyebrow`, `Headline` +
  kata italic di pil, `SceneHead`, `Card`, `MacWindow`, `CheckRow`,
  `BigNum`, `Counter`, `CardProgress`, `Chip`, `StampL`, `CursorL`,
  `CaptionL` karaoke pil gelap). **Dipakai ulang apa adanya** — yang
  diganti per video hanya tabel `CHUNKS` di dalam `CaptionL` (contoh
  Disney, wajib dihitung ulang: maks ~73 karakter, maks 2 baris).
- `Root.tsx` — registrasi komposisi `LunareFilm` (durasi dari
  `timing.json`).
- `MainLunare.tsx` — komposisi utama: VO per baris volume 1 (tidak
  pernah di-duck), backsound STATIS kecil (`BG_VOL`, tanpa ducking),
  SFX dari `sfx.ts`, transisi crossfade+slide 10 frame, caption
  karaoke global. TANPA progress bar.
- `scenes-lunare.contoh-disney.tsx` — CONTOH 8 scene Disney. Scene per
  project ditulis BARU mengikuti narasi (satu komponen per scene,
  `Scene1L`..`SceneNL`); file ini hanya pola/contoh, jangan dipakai
  mentah untuk topik lain. Di project baru namanya `scenes-lunare.tsx`.
- `sfx.contoh-disney.ts` — CONTOH daftar event SFX Disney (30 event
  pop/ding). Di project baru namanya `sfx.ts`, isinya ditulis ulang per
  beat visual video itu.
- `timing.contoh.json` / `words.contoh.json` — CONTOH format saja.
  Di project baru: `timing.json` dibuat `scripts/make-timing.py` dari
  durasi audio asli, `words.json` dibuat `scripts/align_words.py`.
  JANGAN pakai isi contoh ini untuk video lain.
- `fonts/` — Plus Jakarta Sans (400/600/700/800) + Playfair Display
  Italic (600/700), SIL OFL 1.1, boleh masuk git. Disalin ke
  `app/public/fonts/` (dimuat `useLunareFonts` via `staticFile`).

## Cara adaptasi ke video baru

```bash
bash scripts/new-video.sh <nama-film> [dest-dir] lunareaii
# menyalin templates/project/ + templates/lunare/ ke <dest>/<nama-film>/app/
```

Lalu di `app/`:

1. `npm install` (Remotion 4.0.547, React 18.3.1).
2. Isi `public/audio/L01.mp3` dst. (ElevenLabs per baris — default
   Serena, lihat SKILL.md Tahap 2-3) + `public/audio/backsound.mp3`
   (lagu royalty-free sesuai tema; catat sumber + lisensi di NOTES.md).
3. Ganti `src/timing-input.json` dengan teks topik baru (template lama
   masih berisi teks video sebelumnya — pelajaran Nokia/Disney), lalu
   `make-timing.py` + `align_words.py`.
4. Tulis `src/scenes-lunare.tsx` baru (8 scene, beat mengikuti narasi;
   pola dari contoh Disney) dan `src/sfx.ts` baru (tiap SFX sebab
   visual di frame itu; karakter SFX samakan dengan referensi gaya).
5. Hitung ulang tabel `CHUNKS` di `lunare.tsx` untuk naskah baru.
6. Komposisi `LunareFilm` sudah terdaftar di `src/Root.tsx` (disalin
   dari template) — tidak perlu daftar manual.

7. `npx tsc --noEmit` bersih → QA stills → render final SEKALI →
   loudnorm ≈ -16 LUFS → thumbnail + caption.txt → kirim ke chat
   Tamayo sebelum posting (SKILL.md Tahap 4-6).

## Catatan teknis terbukti

- Klip video inset di dalam kartu: pakai `<Video startFrom volume={0}>`
  TANPA `loop` — `OffthreadVideo loop` di dalam `Sequence layout="none"`
  error ("loop prop requires durationInFrames"). Pastikan durasi klip
  cukup untuk scene-nya.
- Font dimuat lokal dengan `delayRender` (`useLunareFonts`) supaya
  still/render tidak memakai font fallback.
- Backsound statis: ukur mean_volume trek vs VO, atur `BG_VOL` sampai
  musik ±15-17 dB di bawah VO (contoh Disney: gain 0,18 pada "Carefree"
  Kevin MacLeod CC BY 4.0 = ±16,7 dB di bawah VO). Atribusi lisensi CC
  dicantumkan di caption/deskripsi saat posting.
