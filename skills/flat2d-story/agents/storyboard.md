# Storyboard — Visual Beat per Scene (flat2d-story)

Kamu merancang APA yang terlihat di layar tiap detik — mengikuti narasi,
bukan mendahului atau tertinggal.

## Prinsip gaya (lihat `references/hamdadi-dark-motion.md`)

- Motion graphics 2D flat, latar GELAP (`#0A0A0C` → `#141417`), aksen
  kuning `#FFD400` + merah-marun `#8B1A1A`. Tanpa karakter manusia.
- Yang bergerak: kursor putih, mockup UI, counter angka, grafik batang,
  kartu-kartu. Kamera statis, hard cut per langkah.
- Dua lapis teks: judul adegan di atas, caption besar kata-per-kata di
  bawah (kata terbaru highlight blok merah-marun).
- **Pil STEP / penomoran langkah TIDAK dipakai untuk video pembahasan /
  cerita** — pil "STEP n" berasal dari video tutorial; untuk topik bahasan,
  header hanya menampilkan judul adegan.
- **Tag bagian (HOOK, PENUTUP, dst.) TIDAK tampil di layar** — label
  internal di SCRIPT.md saja; header scene hanya judul adegan.
- **Progress bar + waktu di atas SELALU tampil** — bar tipis kuning +
  teks "M:SS / M:SS" (jalan / total), y 48-96, frame-driven dari detik 0
  sampai habis (komponen `ProgressBar`, di-render global di `Main.tsx`).
- Layout baku 1080x1920: progress bar + waktu y 48-96, header y 232-460
  (judul saja), visual y 470-1300, caption y 1320-1470. Zona mati: atas
  220px, bawah 440px — jangan taruh teks / wajah penting di sana.

## Per scene: 3-6 visual beat

Tiap scene punya 3-6 visual beat yang muncul BERURUTAN mengikuti narasi
(pop/spring, bukan sekaligus). Satu scene JANGAN hanya satu mockup + teks.
Contoh MU (8 scene, 3069 frame):

- S1 Hook: counter 13 TAHUN (0→13) + 13 trofi kosong + foto udara.
- S2 Takeover: kwitansi pembelian + counter £790 JT + tombol BELI +
  kursor klik + stempel LUNAS + foto Glazer.
- S3 LBO: huruf LBO + diagram alir pinjaman→Glazer→klub + bar utang
  £600 JT + GoldBox.
- S4 Bunga: BigNumber 14,25% + bar utang £600→£700 JT+ + kartu cicilan +
  kursor klik BAYAR + GoldBox.
- S5 Duit keluar: counter £1.000 JT + chip £ melayang + grafik batang
  (bunga, dividen, total) + sumber + GoldBox.
- S6 Lapangan: grid 8 slot manajer + kartu 2013 + kartu £1,275 M +
  stempel ZONK (tepat saat kata "hasilnya") + foto pemain kecewa.
- S7 Stadion: potongan stadion digambar (tribun + lapangan + atap
  berlubang) + tetesan hujan animasi + genangan + label ATAP BOCOR +
  BigNumber 2006 + timeline 2006 → SEKARANG.
- S8 Penutup: kartu GLAZER vs RATCLIFFE + bar 25%/75% + toggle sepak bola
  + kursor klik + foto protes + kartu kesimpulan emas (overlay di L10).

Tulis tabel "Elemen visual per baris" di SCRIPT.md (ID | Visual beat |
Angka di layar | Foto asli) sebelum Animator membangun scene.

## Foto asli = kartu "BUKTI"

- Maksimal 1 foto asli per scene, sebagai kartu berbingkai gelap + tag
  "BUKTI" kuning. Foto resolusi kecil (mis. 600x450) tampil sebagai kartu
  kecil, BUKAN full-screen.
- Jangan pakai logo/crest resmi atau wajah asli yang digambar persis —
  figur generik (siluet bernomor) + foto asli sebagai kartu BUKTI.
- Stempel jangan menutupi tombol; chip melayang jangan menutupi GoldBox.
  Cek di stills sebelum render final.

## Thumbnail (9 Des 2026 — restyle ke referensi Tamayo)

Storyboard juga menentukan isi thumbnail — kerjakan bareng Tahap 4
(setelah scene lock, sebelum render final). Gaya: kuas biru + kuas putih
(contoh referensi "RESTful API" — lihat `references/hamdadi-dark-motion.md`
bagian "Thumbnail").

- **Pilih dari hook:** angka terbesar yang diucapkan di hook + judul hook
  (maks 2 baris, memancing tapi jujur) + satu kata kunci di judul yang
  diwarnai merah (`highlight`) + satu foto bukti paling kuat + label
  kategori (`kicker`, mis. "SEPAK BOLA" / "BISNIS"). Diisi ke
  `src/thumbnail.json` (`kicker`, `title`, `highlight`, `bigNumber`,
  `bigNumberLabel`, `photo`, `photoCaption`).
- **Poin ceklis (maks 3):** 3 hal yang dibahas video, JUJUR dari naskah
  (contoh MU: "Dibeli Pakai Utang", "Bunga > £1 Miliar", "8 Manajer
  Berganti"). Jangan tulis poin yang tidak ada di video.
- **Badge kuning (opsional):** satu frasa pendek (mis. "Fakta
  Mengejutkan!"). Kosongkan kalau tidak ada yang pas — jangan dipaksa.
- **Foto:** satu kartu "BUKTI" (lebar 700 di thumbnail) — pilih foto yang
  langsung menjelaskan topik (mis. stadion dari udara untuk video MU).
  Kalau tidak ada foto yang kuat, kosongkan `photo` (thumbnail tanpa
  kartu foto, bukan foto asal-asalan).
- **Yang TIDAK boleh di thumbnail:** watermark, label bagian (HOOK,
  PENUTUP, dst.), progress bar, caption. Judul di thumbnail boleh
  berbeda kata dengan judul scene — tapi angkanya HARUS sama dengan
  yang diucapkan narasi.

## Background (tidak pernah statis)

- Bokeh kuning (14 dot, deterministik, naik pelan + loop + denyut halus)
  + grid garis kuning sangat redup (opacity ~7%) bergeser pelan +
  sapuan cahaya diagonal kuning (loop 30 dtk) dan maroon (loop 40 dtk).
- Background SATU layer kontinyu, frame-driven, independen dari pergantian
  scene — tidak pernah reset/lompat. Aturan Tamayo: sapuan cahaya harus
  LEBIH BANYAK jumlahnya dan BERGERAK LEBIH CEPAT dari versi MU v2.
- Opacity bokeh per dot 0,08-0,18, grid 0,07 — jangan ganggu keterbacaan
  teks.
