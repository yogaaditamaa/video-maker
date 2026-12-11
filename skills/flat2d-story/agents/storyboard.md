# Storyboard — Visual Beat per Scene (flat2d-story)

Kamu merancang APA yang terlihat di layar tiap detik — mengikuti narasi,
bukan mendahului atau tertinggal.

## Prinsip gaya (DUA preset — pakai yang dipilih Tamayo di Tahap 0)

Satu video = satu gaya, jangan campur. Grammar lengkap:
`references/hamdadi-dark-motion.md` / `references/lunareaii.md`.

**hamdadi-dark-motion (gelap):**
- Latar GELAP (`#0A0A0C` → `#141417`), aksen kuning `#FFD400`. Tanpa
  karakter manusia. Yang bergerak: kursor putih, mockup UI, counter
  angka, grafik batang, kartu-kartu. Kamera statis.
- Dua lapis teks: judul adegan ALL CAPS di atas, caption karaoke
  potongan pendek di bawah (kata aktif highlight kuning `#FFD400`).
- **Pil STEP TIDAK dipakai untuk video pembahasan/cerita** — header
  hanya judul adegan.
- **Progress bar + waktu SELALU tampil di gaya ini** — bar tipis kuning
  + "M:SS / M:SS", y 48-96, frame-driven (komponen `ProgressBar`,
  global di `Main.tsx`).
- Layout baku: progress bar y 48-96, header y 232-460, visual
  y 470-1300, caption y 1320-1470.

**lunareaii (terang):**
- Latar gradien biru muda sangat pucat ke putih + watermark teks
  raksasa samar berganti tiap scene, latar statis. Kartu putih rounded
  besar/mockup macOS, kartu gelap navy untuk memo. Tanpa karakter
  manusia/3D.
- Header: pil kecil "BAB 0X • TOPIK" + eyebrow kapital kecil tracking
  lebar + judul extra-bold hitam/navy, 1-2 kata italic serif putih di
  pil biru/teal. Caption karaoke pil gelap, kata aktif pil biru muda.
- Elemen pop/spring + slide naik stagger (pil → eyebrow → judul →
  kartu → detail); transisi crossfade+slide 10 frame; beat 5-8 detik.
- **TANPA progress bar, TANPA wipe/flash.**
- Layout baku: pil atas y ~78, eyebrow y ~238, judul y ~285-500,
  kartu y ~560-1460, caption y ~1560-1720.

**Berlaku dua gaya:**
- **Label produksi (HOOK, PENUTUP, dst.) TIDAK tampil di layar** —
  internal SCRIPT.md saja. (Label "BAB 0X" lunareaii boleh, bagian gaya.)
- Zona mati: atas 220px, bawah 440px — jangan taruh teks penting di sana.
- Angka di layar = angka yang diucapkan narasi.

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

## Thumbnail (dibuat SETELAH video selesai)

Storyboard menentukan isi thumbnail, tapi gambarnya digenerate SETELAH
MP4 final jadi. Dua gaya terbukti: (a) duel/konflik karakter hasil
generate gambar — dua kubu berhadapan perang/duel + teks hook besar
putih outline hitam, kata pembuka di kuas kuning, kata kunci merah
(contoh "DISNEY HAMPIR BUNUH PIXAR"); (b) wajah asli paling ekspresif
BESAR + teks hook (referensi Nokia "KENAPA NOKIA BISA KALAH SAING!?").
Layout kuas biru di bawah ini adalah opsi lama (referensi "RESTful
API" — lihat `references/hamdadi-dark-motion.md` bagian "Thumbnail").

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

## Background hamdadi (tidak pernah statis; lunareaii latar statis)

- Bokeh kuning (14 dot, deterministik, naik pelan + loop + denyut halus)
  + grid garis kuning sangat redup (opacity ~7%) bergeser pelan +
  sapuan cahaya diagonal kuning (loop 30 dtk) dan maroon (loop 40 dtk).
- Background SATU layer kontinyu, frame-driven, independen dari pergantian
  scene — tidak pernah reset/lompat. Aturan Tamayo: sapuan cahaya harus
  LEBIH BANYAK jumlahnya dan BERGERAK LEBIH CEPAT dari versi MU v2.
- Opacity bokeh per dot 0,08-0,18, grid 0,07 — jangan ganggu keterbacaan
  teks.
