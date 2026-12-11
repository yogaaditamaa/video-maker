# Referensi gaya: hamdadi-dark-motion (ala @hamdadi.ngoprek)

Preset untuk **topik berat / serius** (bisnis, sejarah klub, skandal) — dipakai
pertama kali untuk rebuild video MU Glazer (8 Des 2026, proyek
`projects/mu-glazer-hamdadi/`). Sumber gaya: video TikTok @hamdadi.ngoprek
"Bikin motion graphic tanpa aplikasi edit, cukup chat ke Claude"
(https://www.tiktok.com/@hamdadi.ngoprek/video/7703759408060304660),
dianalisis 8 Des 2026.

## Ciri gaya (yang ditiru)

- Motion graphics 2D flat, **latar GELAP** (hitam/charcoal), tanpa karakter manusia.
- Yang bergerak: kursor panah putih, mockup UI, counter angka, grafik batang,
  kartu-kartu. **Kamera statis**, pergantian adegan hard cut per langkah.
- Teks sans-serif extra-bold, **ALL CAPS**. Dua lapis teks: judul adegan di
  atas, caption karaoke potongan pendek di bawah (seluruh potongan tampil,
  kata aktif di-highlight kuning `#FFD400` bergerak mengikuti ucapan —
  revisi Tamayo di Nokia, 10 Des 2026; bukan jendela kata terakhir
  highlight marun lagi).
- Label langkah: pil kuning berisi teks hitam ("STEP 1", "3/8", "HASILNYA").
- Kotak instruksi berbingkai emas di atas caption / di bawah visual.
- Mockup UI **digambar sebagai komponen** (editor, kwitansi, toggle, folder),
  bukan screenshot. Bingkai kuning + panah callout untuk penegas.
- Hasil akhir / payoff: mockup dengan angka counter yang naik.
- Pacing cepat dan padat: 5 langkah dalam 62 detik di video referensi.

## Palet

| Peran | Warna |
| Latar | Hitam pekat `#0A0A0C`, gradasi ke charcoal `#141417` |
| Panel/kartu | Gelap `#1B1B1F`, border `#2E2E36` |
| Kuning | `#FFD400` — pil STEP, label, angka kunci, highlight kata aktif caption karaoke |
| Merah-marun | `#8B1A1A` — sapuan cahaya background / aksen (bukan highlight caption lagi) |
| Merah | `#EF4444` — uang keluar / hal negatif |
| Hijau | `#22C55E` — toggle ON / stempel LUNAS |
| Emas | `#C9A227` — border GoldBox, teks `#FDE68A` |
| Teks | Putih `#FFFFFF`, redup `#9CA3AF` / `#6B7280` |

## Tipografi

- Judul adegan: putih, 900, ALL CAPS, 64px, 1-2 baris, `nowrap` per baris.
- Caption bawah: putih, 900, ALL CAPS, 38-46px, maks 2 baris per potongan,
  kata aktif highlight kuning `#FFD400` (tanpa kotak background).
- Label kecil (judul panel): abu `#9CA3AF`, 800, 30px, letter-spacing 3.
- Angka raksasa: 900, 110-250px, kuning/merah/putih sesuai makna.

## Layout baku (1080x1920)

- Progress bar + waktu: y 48-96 — bar tipis (tinggi 10px, track `#2E2E36`,
  isi kuning `#FFD400`) + teks waktu "M:SS / M:SS" putih tebal 28px di
  kanan, margin x 60. Selalu tampil, frame-driven (0 → habis).
- Header: y 232-460 — SceneTitle 2 baris (JUDUL SAJA — tag bagian tidak
  tampil di layar sejak 9 Des 2026).
- Visual: y 470-1300 — mockup/kartu/grafik/foto. Tiap scene 3-6 visual beat
  yang muncul berurutan mengikuti narasi (pop/spring, bukan sekaligus).
- Caption: y 1320-1470 — karaoke potongan pendek (maks ~73 karakter, maks 2 baris).
- Zona mati: atas 220px, bawah 440px — jangan taruh teks/wajah penting di sana.

## Grammar scene

1. **Hook** — angka raksasa (counter) + deret ikon kosong + foto bukti.
2. **Fakta pembelian/transaksi** — mockup kwitansi/invoice + counter harga +
   tombol + stempel + kursor klik + foto bukti.
3. **Mekanisme/trik** — huruf besar singkatan (LBO) + diagram alir 3 kotak +
   grafik batang + GoldBox penegas.
4. **Angka mencekik** — BigNumber + grafik batang + kartu "cicilan" + kursor
   klik tombol + GoldBox.
5. **Uang keluar** — counter besar + chip £ melayang + grafik batang 3 baris
   + sumber kecil + GoldBox.
6. **Di lapangan / dampak** — grid kartu (mis. 8 manajer) + 2 kartu stat +
   stempel (ZONK) + foto bukti.
7. **Kondisi fisik** — potongan digambar (mis. stadion + atap bocor: celah
   atap + tetesan hujan animasi + genangan) + BigNumber tahun + timeline.
8. **Penutup** — 2 kartu pemilik + bar pembagian + toggle + foto bukti +
   kartu kesimpulan berbingkai emas (overlay di baris penutup).

## Caption karaoke potongan pendek (pipeline wajib)

1. Transkrip kata + timestamp dari audio narasi dengan **faster-whisper**
   (model `base`, sudah ter-cache di VM; `word_timestamps=True`, bahasa `id`).
2. **JANGAN pakai teks transkrip Whisper mentah** — Whisper base banyak salah
   dengar kata ("Kleptor", "zong") dan menggabung angka ("tujuh ratus
   sembilan puluh" → "798").
3. Sejajarkan kata naskah (teks benar dari SCRIPT.md) ke timestamp Whisper
   dengan `difflib.SequenceMatcher`; blok replace (angka gabungan) dibagi
   rata dalam rentang waktunya. Lihat `projects/mu-glazer-hamdadi/align_words.py`.
4. Hasil: `src/words.json` — `{L01: [{w, f0, f1}, ...]}` frame video absolut
   30fps, dihitung dari `timing.json`.
5. Komponen `Caption` menampilkan karaoke potongan pendek: seluruh
   potongan tampil utuh (maks ~73 karakter, maks 2 baris, font 38-46px),
   kata aktif di-highlight kuning `#FFD400` bergerak mengikuti ucapan
   (frame jatuh di jeda antar kata → tahan kata terakhir). Pecah potongan
   hanya di batas antar kata; jangan pecah di tengah frasa angka atau
   setelah kata fungsi; jangan seberangi batas kalimat. Tabel `CHUNKS`
   dihitung per video (dynamic programming + verifikasi lebar piksel).
   BUKAN rolling-window/jendela kata terakhir (ditolak Tamayo di Nokia,
   10 Des 2026) dan bukan kata-per-kata tampil satu-satu. Main.tsx
   menahan caption 30 frame setelah tiap baris berakhir.
6. **Varian captions on/off:** caption karaoke default MENYALA (keputusan
   Tamayo sejak Nokia, 10 Des 2026). Varian TANPA caption bakar
   (`TemplateFilmNoSub`, `Main captions={false}` — subtitle dibuat di
   TikTok) hanya kalau Tamayo minta.
   Caption di-render global di `Main.tsx`, jadi satu flag mematikan semuanya;
   semua grafis scene (judul, GoldBox, panel, foto) tidak berubah.
   **Pil STEP / penomoran langkah TIDAK dipakai untuk video pembahasan/cerita**
   — pil "STEP n" + counter "n/8" berasal dari video referensi hamdadi yang
   isinya TUTORIAL; untuk topik bahasan, `SceneHeader` hanya menampilkan
   JUDUL. Tag bagian (HOOK, PENUTUP, dst.) DIHAPUS dari layar 9 Des 2026 —
   label itu hanya penanda internal di SCRIPT.md, bukan teks penonton.
   `StepPill` tetap ada di `hamdadi.tsx` untuk video tutorial, tapi tidak
   dipakai di video pembahasan.

## Komponen (app/src/hamdadi.tsx)

`H` (palet), `Pop`, `StepPill`, `SceneTitle`, `SceneHeader`, `GoldBox`,
`PhotoCardDark`, `Cursor`, `Panel`, `KVRow`, `BigNumberDark`, `Counter`,
`BarRow`, `ManagerSlot`, `TrophyRow`, `Toggle`, `Stamp`, `FloatChip`,
`FlowDiagram`, `StadiumCutaway`, `Caption`.

## Aturan keras

- Latar selalu gelap — jangan pakai latar terang/krem di preset ini.
- Satu narator saja, bahasa Indonesia santai.
- Mockup UI digambar ulang sebagai komponen — bukan screenshot.
- Jangan pakai logo/crest resmi atau wajah asli yang digambar persis —
  figur generik (siluet bernomor) + foto asli sebagai kartu "BUKTI".
- Angka di layar harus sama dengan yang diucapkan narasi.
- **Jangan tampilkan label bagian (HOOK, PENUTUP, dst.) di layar** —
  penanda internal produksi saja (tetap ditulis di SCRIPT.md).
- **Progress bar + waktu di atas SELALU tampil DI GAYA INI** — bar kuning +
  teks "M:SS / M:SS", loading dari detik 0 sampai habis (lihat bawah).
  Gaya lunareaii TANPA progress bar.
- **Thumbnail: satu still 1080x1920 per video, dibuat SETELAH video
  selesai** — gaya terbukti: duel/konflik karakter hasil generate atau
  wajah ekspresif besar + teks hook (lihat SKILL.md aturan 17); layout
  kuas biru di bawah adalah opsi lama. Tanpa watermark, tanpa label
  produksi, tanpa progress bar; QA keterbacaan di 270x480.
- **Cek judul terpanjang di still full-res sebelum delivery** — font di
  render full-res lebih lebar dari preview 0,5x (pelajaran v1 diorama:
  judul S1 terpotong di full-res padahal aman di preview).
- Durasi video = durasi audio nyata (timing.json dari make-timing.py),
  bukan estimasi naskah.

## Progress bar + waktu di atas (9 Des 2026 — HANYA gaya hamdadi)

Revisi Tamayo setelah video MU: penonton harus selalu tahu video sudah
berjalan sejauh mana — seperti loading proses dari detik 0 sampai habis.
Aturan ini khusus hamdadi-dark-motion; gaya lunareaii tanpa progress bar
(referensinya tidak punya).

- **Posisi:** strip atas, y 48-96 (zona mati atas — tidak bertabrakan
  dengan header y 232+). Margin x 60.
- **Bar:** tinggi 10px, sudut membulat (radius 5), track `#2E2E36`,
  isi kuning `#FFD400`. Lebar isi = `frame / totalFrames` (frame-driven,
  0% di frame 0 → 100% di frame terakhir).
- **Waktu:** teks di kanan, di atas bar — format "M:SS / M:SS"
  (jalan / total), putih tebal 28px, letter-spacing 2. Contoh: "0:23 / 1:42".
- **Implementasi:** komponen `ProgressBar` di `hamdadi.tsx`, di-render di
  `Main.tsx` (di atas semua scene, zIndex 20). Tampil di semua komposisi
  gaya hamdadi (ber-caption, tanpa caption, final).
- **QA:** bandingkan dua still dari detik berbeda — lebar bar + angka waktu
  HARUS beda. Kalau bar tidak bergerak, ada yang salah dengan
  `totalFrames` / timing.json.

## Thumbnail gaya kuas biru (9 Des 2026 — OPSI LAMA)

Thumbnail dibuat SETELAH video selesai. Gaya terbukti terbaru (11 Des
2026): (a) duel/konflik karakter hasil generate gambar + teks hook
besar (kata pembuka kuas kuning, kata kunci merah), (b) wajah asli
paling ekspresif BESAR + teks hook (referensi Nokia). Layout kuas biru
di bawah ini tetap boleh sebagai opsi lama.

Satu still 1080x1920 per video, cover TikTok / Shorts — BUKAN potongan
frame video, melainkan komposisi yang didesain khusus (video MU tidak
punya thumbnail custom; ini ditambahkan setelahnya atas permintaan Tamayo).

**Gaya (referensi thumbnail yang dikirim Tamayo, contoh "RESTful API"):**
latar navy gelap + glow biru, judul di kuas biru, pertanyaan di kuas
putih (kata kunci MERAH), kartu foto "BUKTI", poin ceklis hijau, badge
kuning, gelombang biru di bawah.

- **Latar:** gradient navy `#050D1F → #0A1E42` + glow biru radial +
  garis diagonal tipis (putih 3-4%).
- **Baris atas (opsional):** label kategori kuning kiri (Poppins 800,
  30px, tracking 4 — mis. "SEPAK BOLA") + ikon server kanan (3 bilah
  biru). Hanya tampil kalau `kicker` diisi.
- **Kuas biru:** angka hook raksasa PUTIH (font 260) + labelnya di bawah
  (putih 36px) — di atas sapuan kuas biru `#1E7BFF` (border-radius
  blob, miring -1,2°), y 150-514. Garis kuas kuning `#FFD400` di
  bawahnya (y 540).
- **Kuas putih:** judul hook maks 2 baris, hitam tebal 64px, tengah —
  kata kunci (`highlight` di thumbnail.json) diwarnai MERAH `#E11D2E`,
  y 590-789.
- **Kartu foto "BUKTI":** lebar 780, foto di-crop cover ke ~2:1
  (tinggi 400), tag kuning, caption di bawah foto, y 850-1282.
  Foto kosong (`photo: ""`) = thumbnail tanpa kartu foto.
- **Poin ceklis:** maks 3 baris, lingkaran hijau `#22C55E` + teks putih
  34px — isi 3 hal yang dibahas video (JUJUR, dari naskah), y 1380.
- **Badge kuning:** teks pendek (mis. "Fakta Mengejutkan!"), miring -4°,
  kanan bawah, y 1390. Opsional — kosongkan kalau tidak ada yang pas.
- **Gelombang biru:** kurva `#1D4ED8` di bawah (y 1810-1920).
- **Yang TIDAK ada:** watermark, label bagian (HOOK, PENUTUP, dst.),
  progress bar, caption. Thumbnail bukan frame video — jangan tempel
  elemen video ke sini.
- **Data:** `src/thumbnail.json` — `kicker` (opsional), `title` (maks
  2 baris), `highlight` (opsional), `bigNumber`, `bigNumberLabel`,
  `photo` (path di `public/photos/`), `photoCaption`, `points`
  (opsional, maks 3), `badge` (opsional).
- **Font (9 Des 2026 — disamakan dengan referensi Tamayo):** display =
  Montserrat Black — angka miring (Italic) di kuas biru, judul tegak di
  kuas putih; body = Poppins Bold/ExtraBold (label, caption foto, poin,
  badge, tag BUKTI). File di `templates/hamdadi/fonts/` (OFL, boleh
  masuk git), dimuat `@font-face` via `staticFile('fonts/...')` di
  `Thumbnail.tsx`; `new-video.sh` menyalinnya ke `app/public/fonts/`.
  Jangan ganti ke sans-serif generik. Fallback kalau file hilang:
  'Arial Black', Impact, sans-serif — tapi itu BUKAN hasil yang
  diharapkan, QA harus menangkapnya.
- **Implementasi:** komposisi `Thumbnail` di `src/Thumbnail.tsx`
  (SEMUA elemen statis — tanpa spring, karena still di-render di frame 0;
  komponen animasi TIDAK dipakai di sini), didaftarkan di `Root.tsx`
  (1 frame, 1080x1920). Render: `bash scripts/thumbnail.sh <project-dir>
  output/thumbnail.jpg` — menghasilkan `thumbnail.jpg` +
  `thumbnail-small.jpg` (270x480).
- **QA:** buka `thumbnail-small.jpg` — judul + angka HARUS kebaca di
  ukuran itu. Kalau tidak, pendekkan judul / perbesar angka, jangan
  kecilkan font sampai tidak kebaca. Angka di thumbnail = angka yang
  diucapkan di narasi (aturan angka layar berlaku di sini juga). Poin
  ceklis + badge tidak boleh bertumpuk atau ketutup foto.

## Caption posting (9 Des 2026)

Tiap video keluar dengan `caption.txt` — teks yang ditempel saat upload
ke TikTok / YouTube Shorts. BEDA dengan caption bakar karaoke (subtitle
potongan pendek di dalam video). Atribusi lisensi CC (musik/foto)
dicantumkan di caption/deskripsi saat posting.

- **Isi:** judul posting (= judul video yang sudah ACC, maks 100
  karakter) + 5-8 hashtag spesifik topik + 1 kalimat CTA opsional
  (maks 120 karakter). Contoh jadi: `projects/contoh-mu-glazer/caption.txt`.
- **Hashtag:** dari paling spesifik ke umum. DILARANG tag generik spam:
  #fyp, #viral, #foryou, #trending, #explore, #reels. Tanpa duplikat.
- **Alur:** Writer draft di Tahap 1 (ikut ACC judul) → Animator tulis
  file-nya di Tahap 5 dengan `scripts/make-caption.py` (script
  memvalidasi panjang judul, jumlah hashtag, tag terlarang, duplikat —
  gagal dengan pesan jelas kalau ada yang dilanggar) → QA cek isinya
  di Tahap 6.
- **Jangan edit caption.txt langsung** — file itu hasil script, bukan
  sumber. Kalau ada yang salah, perbaiki argumennya dan jalankan ulang
  script-nya.
- **Paket kirim = 3 file:** `<judul>.mp4` + `thumbnail.jpg` +
  `caption.txt`. Jangan kirim video tanpa dua temannya.

## v3 — blend house style Tamayo (8 Des 2026, CATATAN SEJARAH)

> Aturan audio di bagian v3/v2 di bawah (narasi di-duck, backsound
> di-duck/fade) SUDAH DIGANTI aturan 11 Des 2026: VO tidak pernah
> di-duck, backsound sesuai tema volume STATIS kecil tanpa ducking,
> SFX disamakan karakter referensi, loudness ≈ -16 LUFS. Lihat
> SKILL.md aturan 6-8 + 11. Bagian ini disimpan sebagai sejarah gaya.

Evolusi preset hamdadi-dark-motion menjadi **style sendiri Tamayo**:
kawin silang gaya hamdadi + transisi/movement dari dua referensi TikTok
(@nzstudio_ dan @lunareaii, dianalisis 8 Des 2026) + SFX + backsound.
Dipakai pertama kali di `projects/mu-glazer-hamdadi/` komposisi
`TemplateFilmFinal` (`Main captions={false} final`).

### Referensi yang dikawinkan

- **@hamdadi.ngoprek** (dasar): latar gelap + kuning + merah-marun,
  teks tebal ALL CAPS, mockup UI digambar, pil kuning, GoldBox.
- **@nzstudio_** (transisi + movement): latar gelap + bokeh oranye
  melayang naik pelan sepanjang video; transisi = elemen lama keluar
  staggered satu per satu, elemen baru masuk blur→tajam + slide-up
  (0,5-1 dtk per elemen); kilat/panel terang sesaat di tengah pergantian;
  outro teks besar blur-zoom; hampir tidak ada frame statis.
- **@lunareaii** (diambil SEBAGIAN): kartu pop-in staggered pakai spring
  (scale 0,9→1 + slide-up + fade, delay 80-150 ms), kartu perbandingan
  bertumpuk. Yang TIDAK diambil: latar grid krem + palet biru/hijau
  limau (preset ini tetap gelap; kuning satu-satunya aksen) dan
  minimnya movement ambient (di lunareaii banyak frame praktis statis).

### Yang baru di v3

1. **Transisi staggered blur-in (14 frame @30fps):** scene lama keluar
   fade + naik 46px + blur 0→6; scene baru masuk blur 8→0 + slide-up
   28px + fade; kilat kuning pucat (opacity puncak 0,26) di tengah
   pergantian. Elemen-elemen scene baru tetap pop-in staggered lewat
   `Pop` masing-masing (sudah ada sejak v1). Scene pertama juga masuk
   blur-in dari frame 0.
2. **Movement — tidak ada frame statis:** bokeh kuning (14 dot,
   deterministik, naik pelan + loop + denyut halus) di semua scene;
   grid garis kuning sangat redup (opacity ~7%) bergeser sangat pelan;
   glow ambient + napas ±0,8% + push zoom tetap jalan. QA wajib lolos
   cek beku.
3. **Outro blur-zoom:** kartu kesimpulan masuk dari blur 10px + scale
   1,1 → tajam + scale 1,0.
4. **SFX (aturan Tamayo 8 Des 2026):** HANYA SFX familiar/mainstream —
   pop lembut, whoosh halus, ding/chime singkat, shutter kamera, thud
   pendek, sub-drop, braam. TIDAK BOLEH SFX meme/cringe (vine boom,
   airhorn, sad trombone, boing, suara kentut, teriakan, efek kartun
   lebay). Pop hanya di beat BESAR (panel, kartu, grafik, GoldBox) —
   grup berulang (8 manajer, 13 trofi) cukup SATU pop di awal grup.
   (Sejarah: narasi sempat di-duck -6 dB di v3 — DIGANTI: VO tidak
   pernah di-duck.)
   Daftar event: `app/src/sfx.ts` (frame absolut dari timing.json).
5. **Backsound (sejarah v3):** musik latar royalty-free SANGAT RENDAH —
   volume 0,09, fade-in 1 dtk, fade-out 3 dtk terakhir. DIGANTI aturan
   11 Des 2026: lagu sesuai tema, volume STATIS kecil dari awal sampai
   akhir tanpa ducking/fade naik-turun (fade ≤0,3 dtk di ujung akhir
   hanya anti-klik), musik ±15-17 dB di bawah VO.
   Pilihan pertama: "Echoes" — Andrew Ev (Mixkit Free License, tanpa
   atribusi, 3:46, drone atmosferik). Catatan jujur: audio video
   referensi nzstudio/lunareaii TIDAK bisa diverifikasi (browser tidak
   bisa membaca audio TikTok) — backsound + SFX di sini adalah pilihan
   royalty-free sendiri, BUKAN tiruan musik/SFX mereka.
6. **Kuning satu-satunya aksen:** jangan bawa krem/biru/hijau limau dari
   lunareaii ke preset ini. Bokeh nzstudio yang oranye dipakai sebagai
   bokeh KUNING supaya tetap satu palet.

### Aturan v3 (tambahan)

- Transisi selalu 14 frame; kilat tidak boleh lebih terang dari 0,20.
- Bokeh/grid tidak boleh mengganggu keterbacaan teks — opacity bokeh
  per dot 0,08-0,18, grid 0,07.
- SFX: kalau ragu di satu momen, lebih baik TIDAK pakai. Volume
  dijaga, masuknya halus, jangan sampai berisik.
- Backsound: kalau tidak ada musik yang cocok dan aman lisensinya,
  lebih baik tanpa backsound daripada pakai yang berisiko.
- Tiap SFX + backsound yang dipakai WAJIB dicatat di NOTES.md proyek
  (nama file + sumber + lisensi).

---

## v2 — revisi transisi wipe + background dinamis + VO-first (8 Des 2026)

Revisi dari v3 setelah Tamayo menemukan glitch: dua judul scene bertumpuk
di tengah transisi (staggered overlap v3). Perubahan:

- **Transisi wipe 16 frame** (`TemplateFilmFinalV2`, prop `v2`): scene lama
  opacity 1→0 dalam 6 frame, lalu panel cover gelap opaque geser
  kiri→kanan membuka scene baru (scene baru opacity 0 sampai frame +6).
  Tidak ada satu frame pun yang menampilkan dua scene. Streak cahaya
  kuning di tepi trailing panel menggantikan kilat full-screen v3.
- **Background dinamis kontinyu**: bokeh + grid (v3) + sapuan cahaya
  diagonal kuning (loop 30 dtk) dan maroon (loop 40 dtk), frame-driven,
  independen dari pergantian scene — tidak pernah reset/lompat.
- **Audio VO-first**: narasi TIDAK PERNAH di-duck (selalu volume 1,0);
  (sejarah: backsound sempat di-duck 0,5x saat SFX — DIGANTI volume
  statis tanpa ducking, 11 Des 2026); semua volume SFX diturunkan
  (pop 0,2–0,25, whoosh 0,25, ding/shutter 0,22, impact 0,28,
  sub-drop/braam 0,25). QA terukur 44 jendela SFX: VO dominan di semua
  momen, tidak ada kata yang tertutup SFX (detail di NOTES.md proyek).
- Hasil: `mu-glazer-hamdadi-final-v2.mp4`, 1080×1920, 102,31 dtk,
  qa.py PASS 0 masalah, loudness −22,51 LUFS / TP −5,08 dBFS / LRA 4,90 LU.

## Catatan Tamayo untuk video BERIKUTNYA (8 Des 2026)

Aturan baru yang berlaku mulai video berikutnya (video 3D kos-kosan dan seterusnya):

1. **TIDAK ADA LAGI transisi flash.** Transisi kilat/panel terang dihapus total dari
   gaya ini — jangan pakai lagi, termasuk kilat kuning pucat dan streak di tepi panel.
   (Alasan: di MU v2, transisi flash sempat terlihat seperti glitch saat dua judul
   bertumpuk; Tamayo tidak mau lagi ada flash di transisi.)
2. **Background flash: PERBANYAK quantity + PERCEPAT movement.** Sapuan cahaya yang
   berperan sebagai background harus LEBIH BANYAK jumlahnya dan BERGERAK LEBIH CEPAT
   dari versi MU v2 (kuning loop 30 dtk, maroon loop 40 dtk). Background tetap satu
   layer kontinyu yang tidak berubah saat pergantian scene.
3. Transisi antar scene selanjutnya pakai cara lain yang tidak melibatkan flash —
   misal cut bersih, slide, atau wipe gelap tanpa kilat (diputuskan per video,
   tanya Tamayo kalau ragu).
