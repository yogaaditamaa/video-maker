# NOTES — Glazer Bikin MU Puasa Gelar 13 Tahun (REBUILD gaya hamdadi)

> **REVISI SETELAH VIDEO INI (9 Des 2026 — berlaku untuk video BERIKUTNYA;
> video MU yang sudah diposting TIDAK diubah):**
> 1. Tag bagian (HOOK, PENUTUP, dst.) DIHAPUS dari layar — label internal
>    di SCRIPT.md saja, bukan teks penonton.
> 2. Progress bar + waktu ("M:SS / M:SS") DITAMBAH di atas — loading dari
>    detik 0 sampai habis.
> 3. Thumbnail DITAMBAH: satu still 1080x1920 per video (judul hook +
>    angka terbesar + foto BUKTI, tanpa watermark/tag/progress bar),
>    QA keterbacaan di 270x480. Video MU ini TIDAK punya thumbnail
>    custom — thumbnail contoh di atas dibuat dari data MU saja.
> 4. Caption posting DITAMBAH: tiap video keluar dengan caption.txt
>    (judul posting + hashtag + CTA opsional, ditulis +
>    divalidasi `scripts/make-caption.py`). Contoh caption MU ada di
>    `projects/contoh-mu-glazer/caption.txt`.
> 5. Thumbnail DI-RESTYLE (9 Des 2026, referensi Tamayo): dari layout
>    gelap-abu (angka kuning + garis emas) ke gaya kuas biru + kuas putih
>    — angka putih di kuas biru, judul di kuas putih (kata kunci merah),
>    + poin ceklis hijau + badge kuning + gelombang biru. Data baru di
>    thumbnail.json: `highlight`, `points`, `badge`.
> 6. Font thumbnail DISAMAKAN dengan referensi (9 Des 2026): display =
>    Montserrat Black (angka miring Italic, judul tegak), body = Poppins
>    Bold/ExtraBold — file di `templates/hamdadi/fonts/` (OFL),
>    dimuat @font-face di `Thumbnail.tsx`, disalin `new-video.sh` ke
>    `app/public/fonts/`.
> 7. Layout thumbnail DISAMAKAN dengan referensi (9 Des 2026): ritme
>    vertikal diukur dari referensi — baris atas (kicker kuning +
>    ikon server) → kuas biru (angka 260) → garis kuning → kuas putih
>    (judul 64) → kartu foto LEBAR (780, foto di-crop cover ~2:1) →
>    poin ceklis + badge sejajar → gelombang biru. Field baru:
>    `kicker` (opsional).
> Aturan barunya ada di `skills/flat2d-story/SKILL.md` +
> `references/hamdadi-dark-motion.md` (bagian "Progress bar + waktu di atas").

## Status

- **REBUILD SELESAI 8 Des 2026, QA PASS, 0 masalah.** Gaya baru
  `hamdadi-dark-motion` (ala @hamdadi.ngoprek) atas ACC Tamayo — v1 diorama
  (`projects/mu-glazer/`) kurang disukai animasinya, jadi dibangun ulang
  total dari nol. **v1 TIDAK diubah** — file `mu-glazer.mp4` v1 tetap utuh
  (42.706.928 byte).
- Naskah, angka, audio, dan foto SAMA seperti v1 (SCRIPT.md disalin +
  catatan gaya baru). Yang berubah hanya visualnya.
- Tambahan Tamayo 8 Des 2026: tiap scene diperbanyak visual beat-nya
  (counter, kartu, grafik, foto, stempel, kursor) + atap bocor divisualkan
  di scene stadion (potongan stadion + tetesan hujan + genangan).

## Gaya hamdadi-dark-motion

- Motion graphics 2D flat, latar GELAP hitam/charcoal `#0A0A0C → #141417`,
  aksen kuning `#FFD400` + merah-marun `#8B1A1A`, teks sans-serif extra-bold
  ALL CAPS. Tanpa karakter manusia; yang bergerak: kursor putih, mockup UI,
  counter, grafik batang, kartu-kartu. Kamera statis, hard cut per langkah.
- Dua lapis teks: judul adegan di atas (StepPill kuning "STEP n · n/8" +
  SceneTitle putih), caption besar kata-per-kata di bawah (kata terbaru
  highlight blok merah-marun).
- Komponen: `app/src/hamdadi.tsx` (StepPill, SceneTitle, Caption, GoldBox,
  PhotoCardDark, Cursor, Panel, KVRow, BigNumberDark, Counter, BarRow,
  ManagerSlot, TrophyRow, Toggle, Stamp, FloatChip, FlowDiagram,
  StadiumCutaway). SEMUA visual SVG/CSS, tanpa Three.js / WebGL.
- Preset baru di skill: `hamdadi-dark-motion` di `presets/styles.json` +
  grammar lengkap di `references/hamdadi-dark-motion.md`. Dipakai untuk
  topik berat berikutnya.
- Foto asli sebagai kartu "BUKTI" berbingkai gelap (1 foto 1 scene, sama
  seperti v1): Old Trafford udara (S1), Glazer bersaudara (S2), pemain
  kecewa (S6), protes fans (S8). Sumber foto di NOTES.md v1, bukan di layar.

## Visual beat per scene (8 scene, 3069 frame)

- S1 Hook: counter 13 TAHUN (0→13) + 13 trofi kosong + foto udara.
- S2 Takeover: kwitansi pembelian + counter £790 JT + tombol BELI SEKARANG
  + kursor klik + stempel LUNAS ✓ + foto Glazer.
- S3 LBO: huruf LBO + diagram alir PINJAMAN BANK → GLAZER → UTANG → KLUB
  + bar utang £600 JT + GoldBox.
- S4 Bunga: BigNumber 14,25% + bar £600→£700 JT+ + kartu cicilan +
  kursor klik BAYAR CICILAN + GoldBox.
- S5 Duit keluar: counter £1.000 JT + chip £ melayang + grafik batang
  (bunga > £1 M, dividen £166 JT, total > £1,1 M) + sumber + GoldBox.
- S6 Lapangan: grid 8 slot manajer (generik bernomor — lihat bawah) +
  kartu 2013 + kartu £1,275 M + stempel ZONK (tepat saat kata "hasilnya")
  + foto pemain kecewa.
- S7 Stadion: potongan stadion digambar (tribun + lapangan + atap
  berlubang) + tetesan hujan animasi + genangan + label ATAP BOCOR +
  BigNumber 2006 + timeline 2006 → SEKARANG.
- S8 Penutup: kartu GLAZER vs RATCLIFFE + bar 25%/75% + toggle sepak bola
  + kursor klik + foto protes + kartu kesimpulan emas (overlay di L10,
  foto memudar bersamaan).

## Caption kata-per-kata (pipeline baru)

- Timestamp kata dari **faster-whisper** model `base` (sudah ter-cache di
  VM, tanpa download) atas audio Saos Cocol L01–L10 (`words.py`).
- **JANGAN pakai teks transkrip Whisper mentah** — Whisper base banyak
  salah dengar ("Kleptor", "zong") dan menggabung angka ("tujuh ratus
  sembilan puluh" → "798"). Kata naskah (teks benar dari SCRIPT.md)
  disejajarkan ke timestamp Whisper dengan `difflib` (`align_words.py`);
  blok replace (angka gabungan) dibagi rata dalam rentang waktunya.
  Hasil: `app/src/words.json` — `{L01: [{w, f0, f1}, ...]}` frame absolut.
- Komponen `Caption` (di-render global di `Main.tsx`): jendela 8 kata
  terakhir yang sudah terucap, kata terbaru highlight marun, ALL CAPS.
  Main menahan caption 30 frame setelah tiap baris berakhir.
- Audio dipakai ulang AS-IS dari v1 (Saos Cocol, L01–L10, total ±87,8 dtk).
  Durasi video = timing.json v1 (3069 frame = 102,30 dtk).

## Render + QA — FINAL — SELESAI 8 Des 2026 ✅

- **MP4 final:** `app/output/mu-glazer-hamdadi.mp4` — **1080x1920, 30fps,
  h264+AAC, 102,31 detik (3069 frame), 36,8 MB** (lebih besar dari v1
  karena napas + glow bikin lebih banyak piksel berubah per frame),
  loudness **−23,0 LUFS** integrated, LRA 5,1 LU, true peak −5,4 dBFS
  (sama persis dengan v1 — audio tidak berubah).
- **`qa.py` PASS, 0 masalah.** 10 still full-res dicek visual: semua judul
  muat (judul terpanjang "13 TAHUN PUASA GELAR," dan "8 MANAJER • £1,275 M"
  terverifikasi di still full-res, bukan cuma preview), semua angka kebaca,
  4 kartu foto tampil tajam, tidak ada teks terpotong/ketutup.
- **Render final:** 352 detik full-res (preview 0,5x ±180 detik). Tidak ada
  insiden VM restart kali ini.
- **Perbaikan visual saat QA preview (4 putaran):**
  1. Caption kata-per-kata sempat SATU BARIS meluber keluar layar — penyebab:
     antar `<span>` kata tidak ada spasi teks, jadi tidak ada titik wrap.
     Perbaikan: sisipkan `' '` antar span.
  2. Stempel "LUNAS ✓" menutupi ujung tombol "BELI SEKARANG" — dipindah
     ke kanan-bawah (top 826, right 60, font 40).
  3. Caption sempat 3 baris dan menyentuh zona mati bawah — font 52 → 46
     dan jendela kata 9 → 8.
  4. **qa.py FAIL: 3 frame "beku>=12"** (frame 2656, 2918, 3037 — jeda
     narasi + hold penutup; kamera statis + push zoom terlalu pelan untuk
     terdeteksi di 180x320). Perbaikan: napas halus ±0,8% periode 4 detik
     di atas push zoom + 2 glow ambient yang melayang pelan. Setelah itu
     qa.py preview 0 masalah, final PASS.
  5. Atap stadion sempat terlalu tipis/redup — balok atap ditebalkan +
     warna `#52525B`, tribun `#2A2A30`; trofi outline `#52525B` → `#71717A`.
  6. Foto protes sempat mengintip di bawah kartu kesimpulan — foto kini
     memudar bersamaan dengan munculnya kartu penutup (L10+10).

## Varian TANPA subtitle — SELESAI 8 Des 2026 ✅

- **Alasan:** Tamayo ACC — caption bakar dihapus, subtitle dibuat di TikTok.
- **MP4 final:** `app/output/mu-glazer-hamdadi-nosub.mp4` — **1080x1920, 30fps,
  h264+AAC, 102,31 detik (3069 frame), 31,9 MB** (31.853.189 byte; lebih
  kecil dari versi ber-caption 36,8 MB karena lebih sedikit piksel teks
  berubah per frame), loudness **−23,0 LUFS** integrated, LRA 5,1 LU,
  true peak −5,4 dBFS (audio Saos Cocol dipakai ulang as-is, tidak berubah).
- **`qa.py` PASS, 0 masalah** (`app/out/qa-nosub-final/qa.json`, stills di
  `app/out/qa-stills-nosub-final/`). Semua cek format lolos, durasi cocok
  timing.json. **File ber-caption `mu-glazer-hamdadi.mp4` TETAP UTUH**
  (36.844.490 byte, tidak ditimpa).
- **Yang diubah di kode:**
  1. Caption kata-per-kata dimatikan lewat prop: `Main.tsx` kini
     `Main({captions = true})`, `Root.tsx` tambah komposisi kedua
     `TemplateFilmNoSub` (`<Main captions={false} />`). Caption di-render
     global di Main, jadi satu flag mematikan semuanya. Komposisi
     `TemplateFilm` (ber-caption) masih bisa di-render ulang as-is.
  2. **Pil STEP / penomoran langkah DIHAPUS dari semua scene** (arahan
     tambahan Tamayo): pil kuning "STEP n" + counter "n/8" berasal dari
     video referensi hamdadi yang isinya TUTORIAL, tidak cocok untuk video
     pembahasan/cerita MU. `SceneHeader` kini hanya menampilkan tag bagian
     sebagai teks polos kecil di atas judul (HOOK, TAKEOVER 2005, TRIKNYA,
     BUNGA MENCEKIK, DUIT KELUAR, DI LAPANGAN, STADION BOBROK, PENUTUP).
     Komponen `StepPill` dibiarkan ada di `hamdadi.tsx` untuk video
     tutorial, tapi tidak dipakai di sini. Perubahan ini ada di source
     bersama — kalau `TemplateFilm` di-render ulang nanti, ia juga tampil
     tanpa pil STEP (sesuai selera Tamayo); file MP4 ber-caption yang sudah
     ada di disk tidak berubah.
  3. Semua grafis scene dipertahankan: judul adegan, GoldBox, panel,
     counter, diagram, grafik, grid manajer, potongan stadion + atap bocor,
     4 kartu foto, kursor, stempel, toggle.
- **Perbaikan saat QA preview varian no-sub:** chip £ melayang di S5 sempat
  menutupi kata "YANG" di GoldBox ("SATU-SATUNYA KLUB PREMIER LEAGUE YANG
  RAJIN BAGI DIVIDEN") pada still @56,27 dtk — chip (830,700) turun sampai
  y≈1170-1200, tepat di area GoldBox (top 1150). Perbaikan: y dua chip
  bawah diubah 680→610 dan 700→600 (titik terendah kini ≤1126, di atas
  GoldBox). Diverifikasi di still full-res final @56,27 dtk: teks GoldBox
  terbaca penuh. Cacat ini juga ada di versi ber-caption (animasi chip
  sama), tapi tidak ketangkap di 10 still QA v1 — sudah diperbaiki di
  source, jadi render ulang versi ber-caption nanti ikut bersih.
- **Render final:** 352 detik full-res (preview 0,5x 175 detik). Tidak ada
  insiden VM restart.
- **Catatan tampilan tanpa caption (jujur):** sepertiga bawah kini kosong
  (sengaja — tempat subtitle TikTok). Frame pertama tiap scene (~0,2 dtk)
  hanya menampilkan tag bagian saat judul masih pop-in — transisi normal,
  bukan cacat. Di beat awal beberapa scene (mis. S2 sebelum elemen
  berikutnya muncul) area kosongnya terasa luas, tapi terisi penuh begitu
  beat-beat berikutnya pop-in.

## Angka (dari SCRIPT.md v1 — JANGAN ubah tanpa cek ulang)

- Beli 2005 £790 jt; utang ke klub ~£600 jt (puncak ~£700 jt+);
  bunga PIK 14,25%; bunga total > £1 M (Kieran Maguire);
  dividen £166 jt (Swiss Ramble 2005–2023); gelar liga terakhir 2013;
  8 manajer permanen; belanja pemain £1,275 M; stadion tanpa renovasi
  besar sejak 2006; Ratcliffe Feb 2024 beli 25% ($1,3 M + $300 jt).

## Perintah

```bash
cd <folder-film>/app
export REMOTION_BROWSER=<path chrome-headless-shell di mesinmu>
export TMPDIR=~/workspace   # hanya di VM (jangan taruh project di /tmp)
npx tsc --noEmit
bash <skill>/scripts/render.sh . TemplateFilm output/mu-glazer-hamdadi.mp4 --preview   # preview 0,5x
bash <skill>/scripts/render.sh . TemplateFilm output/mu-glazer-hamdadi.mp4              # final
bash <skill>/scripts/stills.sh output/mu-glazer-hamdadi.mp4 out/qa-stills
python3 <skill>/scripts/qa.py output/mu-glazer-hamdadi.mp4 out/qa src/timing.json
```

## Batasan yang diketahui (jujur dicatat)

- Slot manajer dibuat generik bernomor (MANAJER 1–8) TANPA nama — jumlah 8
  orang terverifikasi di naskah, tapi sumber berbeda soal mana yang dihitung
  permanen vs interim (mis. Rangnick interim, caretaker Giggs/Carrick/van
  Nistelrooy). Nama sengaja tidak ditulis supaya tidak salah.
- Potongan stadion adalah gambar skematis gelap (tribun + lapangan + atap),
  bukan model stadion akurat.
- Foto udara Old Trafford cuma 600x450 — ditampilkan sebagai kartu kecil,
  bukan full-screen (sama seperti v1).
- Durasi 102 detik — agak panjang untuk Shorts, tapi naskah sudah ACC;
  versi pendek butuh potong naskah.
- `node_modules/` di app ini adalah symlink ke `projects/mu-glazer/app/`
  (hemat disk 674 MB). Kalau folder v1 dihapus, jalankan `npm install`
  di sini.

## Versi FINAL v3 — blend house style — SELESAI 8 Des 2026 ✅

- **Alasan:** Tamayo ACC — tambah SFX + backsound + transisi baru +
  movement, dari 2 referensi transisi baru (@nzstudio_, @lunareaii),
  dikolaborasikan dengan gaya hamdadi menjadi style sendiri.
- **MP4 final:** `app/output/mu-glazer-hamdadi-final.mp4` — **1080x1920,
  30fps, h264+AAC, 102,31 detik (3069 frame), 46,8 MB** (46.767.141
  byte; lebih besar dari nosub 31,9 MB karena bokeh + grid + blur
  transisi bikin lebih banyak piksel berubah per frame), loudness
  **−21,9 LUFS** integrated, LRA 5,1 LU, true peak **−4,3 dBFS**.
- **`qa.py` PASS, 0 masalah** (`app/out/qa-final-full/qa.json`, stills
  `app/out/qa-stills-final-full/`). Semua cek format lolos, durasi
  cocok timing.json, tidak ada frame beku/hitam/putih/pop. **File
  ber-caption (36,8 MB) dan nosub (31,9 MB) TETAP UTUH**, tidak ditimpa.
- **Basis:** varian TANPA subtitle, TANPA pil STEP (komposisi baru
  `TemplateFilmFinal` = `<Main captions={false} final />` di `Root.tsx`).
  Naskah, angka, audio narasi Saos Cocol L01–L10 TIDAK berubah.
- **Render final:** 665 detik full-res (preview 0,5x 224 detik — lebih
  lambat dari v1/v2 karena filter blur full-frame + bokeh + grid).
  Tidak ada insiden VM restart.

### Yang baru di v3

1. **Transisi staggered blur-in (14 frame):** scene lama keluar
   (fade + naik 46px + blur 0→6), scene baru masuk (blur 8→0 +
   slide-up 28px + fade); kilat kuning pucat singkat di tengah
   (opacity puncak 0,20 — awalnya 0,26, diturunkan setelah still
   tengah transisi terlihat terlalu kuning/lumpur). Elemen scene baru
   tetap pop-in staggered lewat `Pop` masing-masing. Scene pertama
   juga masuk blur-in dari frame 0. Implementasi di `Main.tsx`
   (render scene sebelumnya selama jendela transisi).
2. **Movement — tidak ada frame statis:** bokeh kuning 14 dot
   (deterministik, naik pelan + loop + denyut halus) di semua scene;
   grid garis kuning sangat redup (opacity 0,07) bergeser sangat
   pelan; glow ambient + napas ±0,8% + push zoom tetap jalan.
3. **Outro blur-zoom:** kartu KESIMPULAN masuk dari blur 10px +
   scale 1,1 → tajam + scale 1,0 (edit di `scenes.tsx` Scene8).
4. **SFX (34 event, `app/src/sfx.ts`):** pop lembut di beat besar,
   whoosh di tiap transisi scene, ding di angka raksasa, shutter di
   4 foto, thud pendek di 2 stempel, sub-drop di pembuka, braam di
   kartu kesimpulan. Narasi di-duck -6 dB (volume 0,5) selama jendela
   singkat tiap SFX. Pop HANYA di beat besar — grup berulang (8
   manajer, 13 trofi) cukup SATU pop di awal grup.
5. **Backsound:** "Echoes" — Andrew Ev (Mixkit Free License, tanpa
   atribusi), drone atmosferik 3:46, dipakai 104 detik pertama
   (fade-in 1 dtk, fade-out 3 dtk terakhir), volume 0,07 (≈ -23 dB
   di bawah dialog). Konstan di bawah dialog (bukan ducking dinamis)
   karena dialog nyaris tanpa jeda.

### SFX + backsound — sumber & lisensi

Semua file di `app/public/sfx/` (salinan) dan `app/public/audio/backsound.mp3`.

| File | Dipakai untuk | Sumber / lisensi |
|---|---|---|
| `pop.wav` (0,15 dtk) | pop-in panel/kartu/grafik/GoldBox | Sintetis lokal ffmpeg (sfx.py clipper) — bebas lisensi |
| `whoosh.wav` (0,6 dtk) | transisi antar scene (7x) | Sintetis lokal ffmpeg — bebas lisensi |
| `ding.wav` (0,5 dtk) | angka raksasa (13, LBO, 14,25%, £1.000 JT, 2006) | Sintetis lokal ffmpeg — bebas lisensi |
| `shutter-camera.wav` (0,34 dtk) | 4 kartu foto | Library SFX clipper (royalty-free, dipakai sejak Nov 2026) |
| `impact-short.mp3` (0,8 dtk) | stempel LUNAS + ZONK | `impact-heavy.mp3` library clipper, dipotong 0,8 dtk + loudnorm -16 LUFS |
| `sub-drop-cinematic.mp3` (3,41 dtk) | drop pembuka S1 | Library SFX clipper (royalty-free) |
| `braam-norm.mp3` (8,35 dtk) | kartu KESIMPULAN | `braam-tonal-dark.mp3` library clipper, loudnorm -16 LUFS |
| `backsound.mp3` (104 dtk) | musik latar | "Echoes" — Andrew Ev, Mixkit (https://mixkit.co/free-stock-music/mood/dark/), Mixkit Free License — gratis komersial, tanpa atribusi |

Verifikasi volumedetect (aturan clipper: mean > -20 dB, max > -6 dB):
pop mean -12,9 / max -1,0 ✓; whoosh -16,1 / -1,0 ✓; ding -16,2 / -1,0 ✓;
shutter -10,2 / -1,0 ✓; impact-short -12,0 / -3,5 ✓; sub-drop -16,0 / -1,5 ✓;
braam-norm mean -21,8 / max -5,3 — mean di bawah -20 karena ekor decay
panjang, tapi puncak -5,3 dB jelas terdengar; dipakai di volume 0,4.
CATATAN JUJUR: audio video referensi nzstudio/lunareaii TIDAK bisa
diverifikasi (browser tidak bisa membaca audio TikTok) — backsound +
SFX di sini adalah pilihan royalty-free sendiri, BUKAN tiruan musik/SFX
mereka. Genre/tempo musik referensi tidak diketahui.

### Aturan SFX Tamayo (8 Des 2026, dicatat di sfx.ts)

HANYA SFX familiar/mainstream (pop, whoosh, ding, shutter, thud,
sub-drop, braam). TIDAK BOLEH SFX meme/cringe: vine boom, airhorn,
sad trombone, boing, suara kentut, teriakan, efek kartun lebay.
SFX mendukung transisi yang smooth, bukan bikin kaget — volume dijaga,
masuknya halus, jangan terlalu sering. Kalau ragu, lebih baik tidak pakai.

### Perbaikan saat QA preview v3 (1 putaran)

- Preview pertama: loudness -19,7 LUFS, true peak -0,8 dBFS — TERLALU
  KERAS (SFX volume 0,5-0,85 + backsound 0,09 menaikkan mix +3,3 LU
  dari -23,0). Perbaikan: semua volume SFX diturunkan ±30-40%
  (pop 0,35-0,4, whoosh 0,4, ding/shutter 0,35, impact 0,4,
  sub-drop 0,4, braam 0,4) + backsound 0,09 → 0,07. Preview kedua:
  **-21,9 LUFS, true peak -4,3 dBFS** — diterima (dekat -23,0 versi
  lama, headroom aman).
- Still tengah transisi (frame 263): kilat 0,26 bikin frame terlihat
  kuning-lumpur — diturunkan ke 0,20 (batas di references doc ikut
  diperbaiki).
- QA preview "FAIL" hanya karena preview 0,5x (540x960) — bukan cacat;
  final full-res PASS.

### Dokumentasi gaya

- `references/hamdadi-dark-motion.md` — bagian baru "v3 — blend house
  style Tamayo": transisi staggered blur-in, bokeh kuning, grid redup,
  SFX + backsound, aturan movement (tidak ada frame statis), kuning
  satu-satunya aksen (jangan bawa krem/biru/hijau limau dari lunareaii).
- Komposisi: `TemplateFilm` (ber-caption, v1) + `TemplateFilmNoSub`
  (tanpa caption, v2) + `TemplateFilmFinal` (v3 final posting).

### Batasan yang diketahui (jujur dicatat)

- Slot manajer tetap generik bernomor tanpa nama (alasan sama seperti v1).
- Durasi tetap 102 detik — agak panjang untuk Shorts, naskah dipertahankan.
- Backsound "Echoes" adalah drone atmosferik tanpa beat — cocok untuk
  topik serius, tapi bukan musik berirama; kalau Tamayo mau yang lebih
  berdenyut, perlu ganti track (Mixkit mood Dark/Suspenseful).
- SFX pop di beat besar saja — KVRow sub-baris, tiap slot manajer, tiap
  trofi, dan chip £ melayang TIDAK diberi SFX (sengaja, supaya tidak
  berisik — sesuai arahan Tamayo).

---

## Revisi v2 — transisi wipe + background dinamis + VO-first (8 Des 2026)

**Pemicu:** Tamayo kirim screenshot 8 Des 2026 11:36 WIB — di tengah transisi
hook → takeover terlihat DUA judul scene sekaligus ("13 TAHUN PUASA GELAR,
SALAH SIAPA?" + "GLAZER BELI UNITED,") setengah transparan/blur, kelihatan
seperti glitch. Penyebab: jendela overlap transisi staggered v3 (TRANS=14
frame) — scene lama belum sepenuhnya hilang saat scene baru sudah masuk.

### Yang diubah (komposisi baru `TemplateFilmFinalV2`, prop `v2` di `Main.tsx`)

1. **Transisi wipe, tidak pernah menumpuk dua scene** (`TRANS_V2 = 16` frame):
   `[start, start+6)` scene lama opacity 1→0 (+translateY −24, blur 0→5);
   panel cover gelap opaque (gradient `#0A0A0C → #101014 → #16161B`) fade-in
   4 frame lalu geser kiri→kanan `[start+6, start+16)` sambil membuka scene
   baru; scene baru opacity 0 sampai frame +6, lalu 1 dengan blur 3→0.
   Kilat kuning pucat full-screen v3 (0,20) DIHAPUS di v2; sebagai gantinya
   ada streak cahaya kuning di tepi trailing panel (gradient 120px,
   rgba(255,212,0,0.55) + garis solid #FFD400 4px, opacity 0,7). Scene
   pertama (S1) tetap blur-in dari frame 0. Jalur v3 dipertahankan utuh di
   balik `final && !v2`.
2. **Background dinamis kontinyu, satu layer, independen dari scene:**
   bokeh kuning (14 titik) + grid redup (dari v3) dipertahankan, DITAMBAH
   sapuan cahaya diagonal: band kuning 420px, rotate 18°, puncak
   rgba(255,212,0,0.075), loop 900 frame/30 dtk (left −700→1500) + band
   maroon 640px, puncak rgba(139,26,26,0.05), loop 1200 frame/40 dtk
   (left −900→1500). Frame-driven — tidak pernah reset saat ganti scene.
3. **Audio VO-first** (arahan Tamayo: "SUARA VO JANGAN KECIL, DAN SFX JANGAN
   SAMPAI MENUTUPI VO"). Diagnosis terukur: narasi mentah mean −22,4 dB /
   max −5,0 dB, SFX mentah max −1,0 dB — di v3 narasi di-duck −6 dB (0,5)
   saat SFX, jadi SFX duduk ~4 dB DI ATAS narasi yang di-duck. v2: narasi
   SELALU volume 1,0 (ducking narasi dihapus); yang di-duck adalah BACKSOUND
   (0,5x selama jendela `duck` SFX, base tetap 0,07); semua volume SFX
   diturunkan (pop 0,3→0,2 / 0,35→0,22 / 0,4→0,25; whoosh 0,4→0,25;
   ding/shutter 0,35→0,22; impact 0,4→0,28; sub-drop/braam 0,4→0,25).
   Distribusi akhir: 0,2×3, 0,22×22, 0,25×17, 0,28×2 (44 event).

### QA visual (inti revisi)

- Preview 540×960 (`mu-glazer-hamdadi-final-v2-preview.mp4`, 18,9 MB,
  render 243 dtk): 21 still — tengah tiap transisi (start+8 frame:
  8,80 / 17,57 / 25,87 / 36,07 / 57,07 / 70,57 / 80,07 dtk) + sampel
  start+3 (scene lama memudar, sendirian) dan start+12 (scene baru
  terungkap, sendirian). **Tidak ada satu frame pun dengan dua judul/teks
  dari dua scene.** Tiap still tengah hanya menampilkan judul scene BARU
  di strip kiri + panel cover opaque di sisanya.
- Full-res 1080×1920: 7 still tengah transisi (`output/stills-v2-fullres/`)
  dicek ulang — T1 (yang persis di-screenshot Tamayo), T4, T7 dilihat
  penuh: bersih, tidak ada jejak judul lama.
- Background: glow diagonal samar terlihat dan posisinya BERBEDA di tiap
  still (bergerak), tidak ada lompatan/patahan di pergantian scene, teks
  tetap tajam dan mudah dibaca.

### QA audio (terukur, bukan dengar-dengaran)

- Metode: mix narasi-only dibangun dari L01–L10 + `timing.json`
  (ffmpeg adelay + amix); tiap jendela 44 event SFX dibandingkan
  volumedetect mean mix final vs narasi-only; ambang flag delta > +3 dB.
  Script + laporan: `/tmp/audio_qa_v2.py`, `/tmp/audio_qa_v2/report.txt`.
- Hasil: **32/44 OK langsung; 12 flag — semuanya BUKAN masalah** setelah
  dicek kata-per-kata (`words.json` + ukur ulang max/mean di jendela
  sempit): 7 whoosh duduk di celah 24 frame SEBELUM narasi mulai (narasi
  −91 dB = sunyi, by design); 2 pop di jeda antar-kata (narasi −87 dB /
  −47,7 dB = sunyi); 1 pop di lead-in kata "Stadionnya" (narasi −41,6 dB,
  kata utuh −19,2 dB mean / −6,6 dB max tetap jelas); 2 shutter — puncak
  narasi = puncak final (SHUTTER-pemain: narasi max −14,3 = final −14,3;
  SHUTTER-protes: narasi max −12,3 vs final −12,5; kata tetangga "dua" /
  "empat" max −12,1 / −7,2 tetap dominan). Sub-drop pembuka di bawah kata
  pembuka L01 delta −1,00 dB; IMPACT ZONK +2,90 dB; BRAAM 8,35 dtk di bawah
  L10 delta −2,50 dB. **Kesimpulan: VO dominan di semua momen, tidak ada
  satu kata pun yang tertutup SFX.**

### Hasil final v2

- File: `app/output/mu-glazer-hamdadi-final-v2.mp4` — **1080×1920, 30fps,
  102,31 dtk (3069 frame), 53.546.844 byte (~51,1 MB)**.
- `qa.py`: **PASS, 0 masalah** (3069 frame, 102,31 dtk).
- Loudness (ffmpeg loudnorm): **−22,51 LUFS** integrated, true peak
  **−5,08 dBFS**, LRA **4,90 LU** (v3: −21,9 LUFS / −4,3 dBFS — v2 sedikit
  lebih pelan karena SFX diturunkan, sesuai arahan VO-first).
- Render full-res 787 dtk (~13 mnt), tanpa insiden restart VM.
- File lama UTUH: `mu-glazer-hamdadi-final.mp4` (v3), `mu-glazer-hamdadi-nosub.mp4`,
  `mu-glazer-hamdadi.mp4` tidak disentuh. Preview v2:
  `mu-glazer-hamdadi-final-v2-preview.mp4` (540×960, 18,9 MB).
  Still QA: `output/stills-v2/` (21 still preview) +
  `output/stills-v2-fullres/` (7 still tengah-transisi full-res).

### Koreksi catatan (ditemukan saat revisi v2)

- Jumlah SFX sebenarnya **44 event**, bukan 34 seperti tertulis di bagian
  v3 NOTES ini (dan di `sfx.ts` sudah benar 44).
- Jumlah transisi scene **7** (8 scene), bukan 14 — "14" di tugas awal
  adalah TRANS=14 frame window transisi v3.

### Batasan yang diketahui (tetap, jujur dicatat)

- Slot manajer tetap generik bernomor tanpa nama; durasi tetap 102 detik;
  backsound "Echoes" tetap drone atmosferik tanpa beat.
- Transisi wipe berarti di tengah pergantian (~0,5 dtk) layar didominasi
  panel gelap + streak kuning — itu desainnya, bukan cacat; teks judul
  baru terlihat terpotong di strip kiri selama reveal berlangsung.
