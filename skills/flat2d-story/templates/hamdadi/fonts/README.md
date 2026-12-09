# Font thumbnail (Montserrat + Poppins)

Dipakai komposisi `Thumbnail` (`src/Thumbnail.tsx`, @font-face via
`staticFile('fonts/...')`) — disamakan dengan referensi thumbnail Tamayo
9 Des 2026 (contoh "RESTful API"):

- **Montserrat Black** (variable wght, `Montserrat.ttf`) — judul hook
  di kuas putih (upright, weight 900).
- **Montserrat Black Italic** (`Montserrat-Italic.ttf`) — angka hook
  raksasa di kuas biru (miring, weight 900).
- **Poppins Bold** (`Poppins-Bold.ttf`, 700) + **Poppins ExtraBold**
  (`Poppins-ExtraBold.ttf`, 800) — label, caption foto, poin ceklis,
  badge, tag BUKTI.

Semua file di sini lisensi **OFL (Google Fonts)** — bebas
didistribusikan, BOLEH masuk git (beda dengan font Microsoft di
`Asset/fonts/` yang di-ignore karena lisensi). Jangan hapus: tanpa
file ini thumbnail jatuh ke sans-serif generik dan tidak lagi mirip
referensi. `scripts/new-video.sh` menyalin file-file ini ke
`app/public/fonts/` saat scaffold video baru.
