# Font gaya lunareaii

- **Plus Jakarta Sans** (Regular 400, SemiBold 600, Bold 700,
  ExtraBold 800) — judul + isi kartu + caption.
- **Playfair Display Italic** (SemiBold 600, Bold 700) — kata kunci
  italic serif putih di pil biru/teal + kutipan penutup.

Keduanya **SIL Open Font License 1.1** (Google Fonts) — boleh masuk
git dan dipakai komersial. File TTF di folder ini disalin ke
`app/public/fonts/` oleh `scripts/new-video.sh` dan dimuat
`useLunareFonts` di `lunare.tsx` via `staticFile('fonts/...')`.
Jangan ganti ke sans-serif generik — QA harus menangkap font fallback.
