# Referensi gaya: lunareaii (ala @lunareaii)

Preset TERANG untuk video narasi cerita/bisnis yang mau terasa ceria,
ringan, modern, premium-clean. Dipakai pertama kali untuk rebuild total
"Disney Hampir Bunuh Pixar" (11 Des 2026, QA PASS, tayang TikTok +
YouTube Shorts) setelah Tamayo menolak gaya gelap hamdadi untuk video
itu: "Pokoknya samakan saja, style kita yang lama di lupakan saja."
Sumber gaya: video TikTok @lunareaii (lunarestudio)
https://www.tiktok.com/@lunareaii/video/7711153440298126599 (75 dtk,
9:16), dianalisis frame-by-frame + analisis audio lokal 11 Des 2026.
Template: `templates/lunare/` (komponen `lunare.tsx` + `MainLunare.tsx`
+ contoh scene Disney).

## Ciri gaya (yang ditiru)

- **Latar gradien biru muda SANGAT pucat ke putih/abu-biru** — bukan
  krem, bukan gelap. Tanpa grid, pola, atau bokeh.
- **Watermark teks raksasa yang sangat samar**, berganti tiap scene
  (kata kunci scene, mis. "TOY STORY", "CIRCLE 7", "AKUISISI"), +
  watermark script samar kanan-bawah. Latar STATIS per scene — yang
  bergerak elemen di atasnya (kebalikan hamdadi yang background-nya
  bergerak terus).
- **Kartu putih rounded besar** (radius besar), bayangan lembut, border
  tipis abu-biru. Bila relevan tampil sebagai **mockup jendela macOS**
  lengkap tiga dot merah–kuning–hijau + nama file monospace.
  **Kartu gelap navy/hitam** untuk beat memo/kode (mis. memo internal).
  Drop zone garis putus-putus biru bila relevan.
- **Header:** pil putih kecil di atas ("BAB 01 • TOY STORY" — label bab
  kecil ini BAGIAN gaya, bukan label produksi), eyebrow kapital kecil
  tracking lebar abu-biru ("TAHUN 1995", "2004 PUTUS KONTRAK"), judul
  sans extra-bold hitam/navy besar dengan **1-2 kata kunci italic serif
  putih di atas pil/sapuan biru royal atau teal** (contoh referensi:
  "Bingung Cara Pakainya?", "Semudah Itu."; contoh Disney: "Toy Story
  [Meledak.]", "Disney [Balas Dendam.]"). Kata kunci lain dicetak
  teal/biru.
- **Isi kartu:** baris centang hijau / silang merah (muncul berurutan),
  progress bar, angka besar biru/teal (counter/BigNum), chip, stempel
  miring, kursor klik. Angka besar tetap jelas — angka di layar =
  angka yang diucapkan narasi.
- Tanpa karakter manusia/3D. Mockup UI 2D flat modern + ikon kecil
  (folder, file, centang). Klip video asli boleh sebagai **inset
  rounded di dalam kartu** (muted) bila lisensinya jelas (domain
  publik / Pexels dsb.) — jangan footage brand berhak cipta.
- Suasana: ceria, ringan, modern, premium-clean — nuansa
  tutorial/startup yang ramah, bukan formal atau mewah gelap.

## Palet (terbukti di `lunare.tsx`, konstanta `L`)

| Peran | Warna |
| Latar | Gradien `#E9F1FE` → `#F7FAFF` → `#E2EDFB` (biru sangat pucat ke putih) |
| Teks utama | Hitam pekat/navy gelap `#0B1526`, navy `#12233F` |
| Teks redup | Abu-biru `#5B6B84` / `#8A99B2` (eyebrow, label) |
| Biru royal | `#2563EB` / deep `#1D4ED8` — pil kata kunci, angka, aksen |
| Biru muda | `#DBEAFE` soft, `#C7E0FF` pil highlight caption |
| Teal | `#0D9488`, soft `#CCFBF1` — pil kata kunci alternatif, aksen |
| Kartu | Putih `#FFFFFF`, border `#E1E9F4`, bayangan lembut |
| Kartu gelap | Navy `#0B1226` / `#131E3A` (memo/kode, pil caption) |
| Hijau | `#16A34A` centang; Merah `#DC2626` silang/stempel/negatif; Amber `#F59E0B` |

## Tipografi

- **Plus Jakarta Sans** (OFL) — judul extra-bold (800) hitam/navy,
  isi kartu, caption. Judul BUKAN all-caps (beda dari hamdadi).
- **Playfair Display Italic** (OFL) — kata kunci miring putih di pil
  biru/teal + kutipan penutup. Referensi memakai italic serif elegan,
  bukan script tangan; Playfair terbaca jelas di ukuran HP.
- Label atas/eyebrow: kapital kecil, tracking lebar, abu-biru.
- Monospace untuk path/nama file/angka kode (nama file jendela macOS,
  baris memo).
- Font dimuat lokal dari `public/fonts/` dengan `delayRender`
  (`useLunareFonts`) — still/render tidak boleh memakai font fallback.

## Layout baku (1080x1920, terbukti Disney)

- Pil atas ("BAB 0X • TOPIK"): y ~78.
- Eyebrow: y ~238. Judul: y ~285-500.
- Kartu utama: y ~560-1460.
- Caption karaoke pil gelap: y ~1560-1720 (bottom 196, maks 2 baris).
- Zona mati: atas 220px, bawah 440px — jangan taruh teks penting di
  sana (pil atas + caption sudah memperhitungkannya).
- **TANPA progress bar + M:SS** — referensi tidak punya; progress bar
  hanya gaya hamdadi.

## Gerakan / transisi

- Elemen masuk **pop/spring + slide naik, berurutan stagger**:
  pil kecil → eyebrow → judul → kartu → detail di dalam kartu
  (centang satu-satu, progress bar terisi, chip/stempel pop).
- Pergantian scene: **crossfade + slide naik cepat 10 frame**, snappy.
  TANPA wipe, TANPA flash, tanpa transisi sinematik berat.
- Background tidak bergerak terus-menerus; gerakan datang dari elemen.
- Tempo beat 5-8 detik mengikuti narasi; tiap scene 3-6 visual beat
  yang muncul berurutan mengikuti kata narasi (anchor ke frame kata
  di `words.json`).

## Caption karaoke (pipeline wajib, sama untuk semua gaya)

1. Timestamp kata dari faster-whisper + teks naskah yang benar
   (`scripts/align_words.py`) → `src/words.json`. JANGAN transkrip
   Whisper mentah.
2. **Karaoke potongan pendek:** seluruh potongan tampil utuh, kata
   aktif di-highlight bergerak mengikuti ucapan (kalau frame jatuh di
   jeda antar kata, tahan kata terakhir). BUKAN rolling-window
   (jendela kata terakhir saja — ditolak Tamayo di Nokia), BUKAN
   kata-per-kata tampil satu-satu.
3. Aturan potongan: maks ~73 karakter, maks 2 baris, font 38-46px;
   pecah hanya di batas antar kata; jangan pecah di tengah frasa
   angka atau setelah kata fungsi (di/ke/dari/dan/yang); jangan
   seberangi batas kalimat di tengah potongan. Tabel `CHUNKS`
   dihitung per video (dynamic programming + verifikasi lebar piksel;
   contoh Disney 38 potongan, terpanjang 66 karakter).
4. Warna highlight mengikuti gaya: **lunareaii = pil biru muda
   `#C7E0FF` teks biru tua**, caption teks putih tebal di dalam pil
   navy gelap di bawah. (Hamdadi = highlight kuning `#FFD400`.)
5. Caption bakar default MENYALA (keputusan Tamayo sejak Nokia
   10 Des 2026); varian tanpa caption hanya kalau Tamayo minta.

## Audio gaya ini (karakter referensi, terukur 11 Des 2026)

Analisis audio referensi @lunareaii (75 dtk, ffmpeg + Whisper + onset/
spektrum lokal) — **hanya KARAKTER yang ditiru, JANGAN menyalin sampel
audio referensi**:

- VO dominan (~93% durasi), mix keras terkompresi (-12,59 LUFS di
  referensi — target kita tetap ≈ -16 LUFS, jangan ikut -12,6).
- **Praktis tanpa bed musik kontinu** di referensi: antarfrasa nyaris
  senyap, yang terdengar hanya hit SFX diskret.
- **SFX = hit UI lembut diskret** di beat/transisi: pop/thump rendah
  (~100 Hz) + ding/ping tonal (~1-2,8 kHz), kepadatan beat rapat
  (transient non-speech ~0,64/dtk; praktik Disney: 30 event/127 dtk
  = 0,24/dtk, semua pop/ding).
- **Tanpa SFX sinematik:** tidak ada sub-drop/braam/impact/whoosh
  berat. Event sinematik lama (sub-drop pembuka, impact stempel,
  braam penutup, whoosh wipe) DIGANTI pop/ding lembut di beat yang
  sama.
- Backsound (aturan umum semua gaya, arahan Tamayo 11 Des 2026): lagu
  royalty-free **sesuai tema video**, volume **STATIS kecil dari awal
  sampai akhir** — tanpa ducking naik-turun, tanpa swell jeda/
  penutup (fade ≤0,3 dtk di ujung akhir hanya anti-klik), musik
  ±15-17 dB di bawah VO, VO tidak pernah di-duck. Contoh terbukti:
  "Carefree" Kevin MacLeod (CC BY 4.0), gain konstan 0,18 = musik
  ±16,7 dB di bawah VO. Atribusi lisensi CC dicantumkan di
  caption/deskripsi saat posting.

## Aturan keras gaya ini

- Latar selalu terang biru pucat — jangan bawa latar gelap/kuning
  hamdadi ke preset ini. Satu video = satu gaya, jangan campur.
- Sebelum animasi baru, TANYA style dulu ke Tamayo (hamdadi /
  lunareaii / referensi lain dari dia).
- Tanpa progress bar, tanpa wipe, tanpa flash, tanpa label produksi
  (HOOK, PENUTUP, dst.) di layar. Label "BAB 0X • TOPIK" kecil boleh —
  itu bagian gaya referensi.
- Jangan pakai logo/crest resmi atau wajah/karakter persis di aset
  gambar — visual generik/original; nama orang/brand sebagai teks
  narasi boleh.
- Angka di layar = angka yang diucapkan narasi; cek judul terpanjang
  di still full-res sebelum delivery.
- Tiap SFX wajib sebab visual di frame itu; audit ulang SFX tiap
  konsep visual berubah.
- Durasi video = durasi audio asli (`timing.json` dari
  `make-timing.py`), bukan estimasi naskah.
- Loudness final ≈ **-16 LUFS**, true peak ≈ -1,5 dBFS (loudnorm
  2 tahap + limiter). Jangan kirim kalau di bawah -18 LUFS.

## Komponen (`templates/lunare/lunare.tsx`)

`L` (palet), `FONT_SANS/SCRIPT/MONO`, `useLunareFonts`, `Pop`,
`Background` (gradien + watermark), `TopPill`, `Eyebrow`, `Headline`
(segmen script di pil), `SceneHead`, `Card`, `MacWindow`, `CheckIcon`,
`CrossIcon`, `CheckRow`, `BigNum`, `Counter`, `CardProgress`, `Chip`,
`StampL`, `CursorL`, `CaptionL` (karaoke pil gelap).
Komposisi: `MainLunare` → `LunareFilm` (lihat
`templates/lunare/README.md`).

## Contoh jadi

"Disney Hampir Bunuh Pixar" (11 Des 2026): 8 scene, 3.814 frame =
127,13 dtk, VO Serena, 30 SFX pop/ding, backsound "Carefree" statis,
-16,06 LUFS, thumbnail duel karakter. Scene contoh:
`templates/lunare/scenes-lunare.contoh-disney.tsx`; storyboard +
QA + audit SFX lengkap di NOTES.md proyek Disney.
