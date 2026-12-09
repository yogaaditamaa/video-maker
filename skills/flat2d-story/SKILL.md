---
name: flat2d-story
description: >-
  Tim AI produksi video narasi motion-graphics 2D flat latar gelap
  (gaya hamdadi-dark-motion) untuk topik berat / serius — bisnis, sejarah
  klub, skandal — di Remotion, 1080x1920 30fps, satu narator (Saos Cocol).
  Dari topik + angka terverifikasi sampai MP4 final: naskah 10 baris,
  VO per baris, caption kata-per-kata (Whisper + naskah), storyboard 8 scene,
  QA stills dulu, render final SEKALI, kirim ke chat sebelum posting.
  Dibangun dari video "Glazer Bikin MU Puasa Gelar 13 Tahun" (8 Des 2026,
  QA PASS) — contoh lengkap di projects/contoh-mu-glazer/.
---

# Flat2D Story — Video Narasi Motion-Graphics 2D Gelap

> [!NOTE]
> Skill ini SATU gaya saja: `hamdadi-dark-motion` (lihat
> `presets/styles.json` + `references/hamdadi-dark-motion.md`). Kalau Tamayo
> minta gaya lain, pakai skill lain — jangan campur gaya di tengah jalan.

## Tujuan skill ini

Biar Tamayo tinggal bilang "buatin video cerita tentang X" — dan AI yang
mengurus semuanya sampai jadi: riset angka, naskah narasi, suara, visual
mockup UI + grafik + foto bukti, render, QA — sampai MP4 final siap posting.
Tanpa Tamayo harus menjelaskan ulang gaya, format, dan aturan kualitas di
tiap video. Kualitas dijaga 6 role + Gate ACC, dan tiap video harus lebih
baik dari video sebelumnya (QA menulis LESSONS.md).

## Paket siap pakai (di dalam skill ini — bukan paket terpisah)

- `templates/project/` — project Remotion bersih (Remotion 4.0.547,
  React 18.3.1), siap `npm install`. Baca `templates/project/README.md`.
- `templates/hamdadi/` — komposisi film gaya ini, disalin dari proyek MU
  yang sudah terbukti: `src/hamdadi.tsx` (semua komponen visual),
  `src/Main.tsx` (komposisi `TemplateFilm` / `TemplateFilmNoSub` /
  `TemplateFilmFinalV2`), `src/Root.tsx`, `src/Thumbnail.tsx` +
  `src/thumbnail.json` (komposisi still thumbnail 1080x1920 — judul hook
  + angka terbesar + foto BUKTI), `src/scenes.tsx` (CONTOH 8 scene
  MU — ganti dengan scene topik baru), `src/sfx.ts` (daftar event SFX),
  `src/timing.json` + `src/timing-input.json` + `src/words.json` (contoh
  format). Baca `templates/hamdadi/README.md` sebelum adaptasi.
- `templates/film-2d/` — template film 2D generik (karakter SVG, diorama,
  motion-graphics) untuk elemen tambahan kalau dibutuhkan.
- `scripts/` — `new-video.sh` (scaffold video baru), `make-timing.py`
  (timing.json dari durasi audio asli), `align_words.py` (caption
  kata-per-kata: timestamp Whisper + teks naskah), `render.sh`,
  `stills.sh`, `qa.py`, `thumbnail.sh` (render still thumbnail),
  `make-caption.py` (tulis caption posting ke caption.txt). Semua diuji di VM.
- `references/hamdadi-dark-motion.md` — grammar lengkap gaya ini: palet,
  tipografi, layout baku, grammar scene, pipeline caption, v3 blend,
  revisi v2 (wipe + VO-first), aturan Tamayo untuk video berikutnya.
- `projects/contoh-mu-glazer/` — contoh jadi pertama (SCRIPT.md + NOTES.md
  lengkap: naskah 10 baris, voice map, visual beat per scene, QA, SFX +
  lisensi). File MP4 + audio + foto asli TIDAK ikut (tetap di proyek asal).

## Tim 6 Role

1. **Director** ([agents/director.md](./agents/director.md)) — Pemilik
   project. Satu-satunya yang bertanya ke Tamayo. Memberi ACC / REVISI di
   tiap Gate, Final Viewer Gate dengan kacamata penonton biasa.
2. **Writer** ([agents/writer.md](./agents/writer.md)) — Riset angka,
   judul, storyline, naskah narasi 10 baris + voice map.
3. **Voice Director** ([agents/voice-director.md](./agents/voice-director.md)) —
   Naskah per baris untuk ElevenLabs (Saos Cocol, per baris + tag ekspresi),
   timing dari durasi audio asli.
4. **Storyboard** ([agents/storyboard.md](./agents/storyboard.md)) — Visual
   beat per scene: mockup UI, grafik, counter, kartu foto BUKTI, stempel,
   kursor — mengikuti narasi.
5. **Animator (Remotion)** ([agents/animator.md](./agents/animator.md)) —
   Scene React/Remotion dari komponen `hamdadi.tsx`, caption kata-per-kata,
   SFX + backsound, render MP4 final.
6. **QA** ([agents/qa.md](./agents/qa.md)) — QA stills SEBELUM render,
   audit file final (audio, visual, cerita, teknis) + audit SFX vs sebab
   visual + LESSONS.md tiap video.

Alur revisi kalau ada yang ditolak: Director -> role terkait -> QA ->
Director. Jangan render ulang video yang sudah APPROVED. Maks 3 putaran
revisi per tahap.

## Aturan paling penting

1. JANGAN langsung render. Ikuti Tahap 0 sampai 6 berurutan, satu tahap
   selesai + Tamayo ACC dulu, baru lanjut.
2. Angka di layar HARUS sama dengan yang diucapkan narasi. Semua angka
   dicek dari sumber SEBELUM naskah ditulis — jangan ganti angka tanpa cek.
3. Durasi video ditentukan dari durasi audio ASLI, bukan dari perkiraan
   naskah. TTS Indonesia lebih lambat dari perkiraan (naskah MU ±210 kata
   ≈ 80-85 detik perkiraan, audio asli 87,8 detik).
4. Satu video = satu gaya (hamdadi-dark-motion). Jangan campur gaya lain
   di tengah jalan.
5. VO TIDAK PERNAH di-duck. Yang di-duck hanya backsound (0,5x selama
   jendela SFX). SFX tidak boleh menutupi satu kata pun.
6. TIDAK ADA transisi flash. Transisi antar scene: wipe gelap tanpa kilat
   (atau cut bersih / slide — diputuskan per video, tanya Tamayo kalau ragu).
7. Tiap SFX WAJIB punya sebab visual yang terlihat di layar pada detik itu.
   Kalau konsep berubah (mis. transisi dihapus), audit ulang daftar SFX.
8. QA stills DULU sebelum render final. Yang di-render hanya versi final
   yang sudah fix — render SEKALI (preview 0,5x boleh untuk QA).
9. Kirim video final ke chat Tamayo untuk ditonton SEBELUM posting.
   Jangan langsung posting.
10. Jangan pakai logo/crest resmi atau wajah asli yang digambar persis —
    figur generik (siluet bernomor) + foto asli sebagai kartu "BUKTI".
11. JANGAN tampilkan label bagian (HOOK, PENUTUP, dst.) di layar — itu
    penanda internal produksi (tetap ditulis di SCRIPT.md), BUKAN teks
    untuk penonton. SceneHeader hanya menampilkan judul adegan.
12. Progress bar + waktu SELALU tampil di atas: bar tipis kuning + teks
    "M:SS / M:SS" (jalan / total), loading dari detik 0 sampai habis.
13. Thumbnail: satu still 1080x1920 per video, gaya referensi Tamayo
    (kuas biru + kuas putih, lihat `references/hamdadi-dark-motion.md`
    bagian "Thumbnail") — angka hook + judul hook + foto BUKTI + poin
    ceklis + badge kuning; tanpa watermark, tanpa label bagian, tanpa
    progress bar. QA keterbacaan di 270x480 sebelum kirim.
14. Caption posting: tiap video keluar dengan `caption.txt` (judul posting
    + hashtag + CTA opsional) — BUKAN caption bakar subtitle. Judul posting
    = judul video yang sudah ACC (maks 100 karakter), hashtag 5-8 yang
    spesifik topik (tanpa #fyp/#viral/#foryou), ditulis dengan
    `scripts/make-caption.py`. Paket kirim = MP4 + thumbnail.jpg +
    caption.txt.

---

## Tahap 0 — Intake (tanya dulu kalau belum ada)

Kalau Tamayo belum kasih topik, TANYAKAN dulu (Director yang bertanya):

1. "Video kali ini temanya apa?" (contoh: sejarah klub, skandal bisnis,
   cerita uang)
2. "Ada angka/fakta kunci yang harus masuk?" (kalau tidak ada, Writer yang
   riset — tapi angka WAJIB terverifikasi dari sumber sebelum masuk naskah)
3. "Durasi target berapa? (patokan: naskah 10 baris ≈ 90-110 detik;
   jangan paksakan pendek kalau ceritanya kepotong)"
4. "Mau versi ber-caption bakar atau tanpa caption (subtitle TikTok)?"
   Default: TANPA caption (varian posting MU) — caption bakar hanya kalau
   Tamayo minta.

Tanyakan berurutan, jangan diborong sekaligus. Kalau Tamayo belum punya ide
sama sekali, beri 10 opsi judul + sinopsis 1-2 kalimat (lihat Tahap 1) dan
minta dia pilih satu. Jangan lanjut sebelum topik + durasi + varian caption
jelas.

## Tahap 1 — Judul + Storyline (Writer + Storyboard)

Buatkan dan tampilkan untuk Tamayo pilih / ACC:

A. Opsi JUDUL (clickbait tapi JUJUR — hanya klaim hal yang benar-benar ada
   di video. Maks 60 karakter. Tulis kenapa judul itu kuat dalam 1 baris.)
   Kalau Tamayo belum punya ide sama sekali: 10 opsi judul, masing-masing
   + sinopsis 1-2 kalimat. Kalau sudah ada tema: 3-5 opsi judul cukup.
B. ANGKA KUNCI (dicek dari sumber — tulis sumbernya): daftar angka/fakta
   yang akan diucapkan + tampil di layar. Contoh MU: beli 2005 £790 jt,
   utang ~£600 jt, bunga PIK 14,25%, bunga total > £1 M, dividen £166 jt,
   gelar terakhir 2013, 8 manajer, belanja £1,275 M, stadion tanpa renovasi
   sejak 2006, Ratcliffe 25% Feb 2024.
C. LOGLINE: 1-2 kalimat — siapa, mau apa, halangan apa, twist-nya apa.
D. STORYLINE per scene (8 scene untuk 90-110 detik, 6 scene untuk 60-75
   detik) — satu baris naskah = satu scene (dua baris boleh digabung kalau
   timing mepet):

| Scene | Beat | Isi video (apa yang terjadi) | Visual beat (mockup/grafik/foto) | Angka di layar | Durasi |

Aturan: Hook di Scene 1 HARUS langsung ke angka paling menohok / pertanyaan
paling menarik, bukan pembukaan basa-basi. Setup utuh — penonton yang belum
tahu konteks tetap paham.

E. CAPTION POSTING (draft, ikut ACC di tahap ini): judul posting (= judul
   video yang dipilih, maks 100 karakter) + 5-8 hashtag spesifik topik
   (dari paling spesifik ke umum, tanpa #fyp/#viral/#foryou) + 1 kalimat
   CTA opsional (maks 120 karakter, mis. pertanyaan ke penonton). Ini
   teks yang ditempel saat upload ke TikTok / YouTube Shorts — BUKAN
   caption bakar (subtitle kata-per-kata di dalam video).

STOP. Tunggu Tamayo pilih judul + ACC storyline + angka kunci. Jangan buat
naskah dulu.

## Tahap 2 — Naskah + Voice Map (Writer + Voice Director)

Setelah storyline ACC, buatkan DUA file:

FILE 1 — NASKAH NARASI (ElevenLabs-ready, 1 suara). Format per baris,
JANGAN campur arahan panggung ke dalam teks yang diucapkan:

| ID | Ekspresi / Emosi | Intonasi | Teks untuk ElevenLabs (yang diucapkan saja) |
| L01 | Penasaran, menohok, hook | Naik di "Salah siapa?" — jeda sebelum pertanyaan | Manchester United — klub tersukses Inggris. Tapi sudah tiga belas tahun nggak juara liga. Salah siapa? |

Aturan naskah: tulis ekspresi/intonasi HANYA di kolom Ekspresi/Intonasi,
bukan di dalam teks ucapan (kecuali tag ElevenLabs `[curious]` dsb. yang
memang diketik di teks generate — lihat Voice Director). Teks ucapan bersih:
tanpa "(sambil...)", tanpa "*...*", tanpa penjelasan adegan. Bahasa
Indonesia santai, satu narator. Hitung estimasi durasi: ±150 kata per menit
untuk narasi santai. Tulis estimasi total di bawah tabel, tapi ingatkan:
durasi final = durasi audio asli.

FILE 2 — VOICE MAP (casting ElevenLabs):

| Karakter | Sifat suara | Voice ElevenLabs (nama + voice_id) | Stability per baris | Similarity | Catatan |
| Narator | Cowok, hangat, storyteller | Saos Cocol (ID R86jddkroI9bJwXFfjsr, Eleven v4) | L01 0.50, L02 0.60, ... | 0.75 | VO TETAP — satu suara untuk SEMUA baris. Stability rendah = lebih ekspresif, tinggi = lebih stabil/faktual. |

STOP. Tunggu Tamayo ACC naskah + voice map. Jangan generate audio dulu.

## Tahap 3 — Audio + Timing + Caption Words (Voice Director + Animator)

A. AUDIO — ElevenLabs LANGSUNG (kalau bisa):
   JIKA akun ElevenLabs sudah terhubung ke AI ini, generate LANGSUNG per
   baris: satu file per baris `public/audio/L01.mp3`, `L02.mp3`, dst.
   Bahasa: id. Simpan juga teks tiap baris di `audio/L01.txt`, dst. Setelah
   generate, ukur durasi tiap file (ffprobe) dan laporkan.
   JIKA ElevenLabs BELUM terhubung / tidak ada akses TTS: BERHENTI di tahap
   ini dan beritahu Tamayo: "ElevenLabs belum terhubung. Ini daftar yang
   harus kamu generate manual:" lalu tampilkan tabel ID | Voice | Teks +
   Stability per baris. JANGAN pura-pura sudah generate, JANGAN pakai suara
   asal-asalan tanpa izin. Alternatif hanya kalau Tamayo setuju: TTS
   internal yang tersedia di VM.
B. TIMING LOCK: buat `timing.json` dari durasi audio ASLI dengan
   `scripts/make-timing.py --input src/timing-input.json --audio-dir public/audio --out src/timing.json`
   (script membaca durasi tiap MP3 dengan ffprobe). JANGAN tebak durasi,
   JANGAN tulis timing.json manual.
C. CAPTION WORDS: buat `src/words.json` dengan `scripts/align_words.py`
   (timestamp kata dari faster-whisper model `base` + teks naskah yang
   benar, disejajarkan difflib). **JANGAN pakai teks transkrip Whisper
   mentah** — Whisper base banyak salah dengar + menggabung angka.
   Hasil: `{L01: [{w, f0, f1}, ...]}` frame absolut 30fps.

STOP. Tunggu Tamayo ACC audio (dia dengar dulu). Baru produksi visual.

## Tahap 4 — Storyboard Visual + Stills QA (Storyboard + Animator + QA)

A. STORYBOARD: tiap scene 3-6 visual beat yang muncul BERURUTAN mengikuti
   narasi (pop/spring, bukan sekaligus) — counter, kartu, grafik batang,
   foto BUKTI, stempel, kursor klik, GoldBox. Satu foto asli per scene
   MAKSIMAL (kartu kecil, bukan full-screen kalau resolusinya kecil).
   Tulis di SCRIPT.md tabel "Elemen visual per baris" (lihat contoh MU).
B. ANIMATOR membangun scene di `src/scenes.tsx` dari komponen
   `src/hamdadi.tsx` (lihat `references/hamdadi-dark-motion.md` untuk
   grammar + layout baku + zona mati). Header scene HANYA judul adegan
   (tanpa tag bagian). Progress bar + waktu di atas selalu tampil
   (komponen `ProgressBar` di `hamdadi.tsx`, di-render global di
   `Main.tsx`). Background: bokeh kuning + grid redup + sapuan cahaya
   diagonal kuning/maroon (loop kontinyu, independen dari scene — makin
   banyak + makin cepat dari v2 MU). Transisi: wipe gelap 16 frame TANPA
   kilat. Tidak ada frame statis (napas ±0,8% + glow ambient + push zoom
   pelan).
C. QA STILLS DULU: render preview 0,5x, ambil stills
   (`scripts/stills.sh`), cek visual: judul terpanjang WAJIB dicek di still
   FULL-RES (font full-res lebih lebar dari preview 0,5x), angka kebaca,
   tidak ada teks terpotong/ketutup (stempel jangan menutupi tombol, chip
   melayang jangan menutupi GoldBox), foto tampil tajam, tidak ada elemen
   numpuk. Perbaiki di source (teks saja / komponen saja), ULANGI stills
   sampai bersih — JANGAN render final dulu. Maks 3 putaran.

STOP. Tunggu Tamayo ACC stills (atau Director ACC atas nama Tamayo kalau
dia sudah memberi wewenang). Baru render final.

## Tahap 5 — Render Final SEKALI (Animator)

- Komposisi default: `TemplateFilmFinalV2` (tanpa caption bakar, wipe,
  VO-first). Varian lain: `TemplateFilm` (ber-caption), `TemplateFilmNoSub`.
- Render: `bash scripts/render.sh <project-dir> TemplateFilmFinalV2 output/<judul>.mp4`
  (atau langsung `npx remotion render src/index.ts TemplateFilmFinalV2 ../output/<judul>.mp4 --codec=h264 --audio-codec=aac` dari dalam app/).
- Spesifikasi: Remotion 4.0.547, React 18.3.1, Node v24. Project: app/ di
  dalam folder video. `remotion.config.ts`: browser = chrome-headless-shell
  (JANGAN hapus folder itu), concurrency = 1 (RAM tipis).
- Render HANYA SEKALI untuk versi final yang sudah fix. Kalau QA final
  menemukan cacat fatal, perbaikan + render ulang MAKSIMAL 1x, lalu lapor
  ke Tamayo kalau masih gagal.
- Thumbnail (setelah MP4 final jadi): isi `src/thumbnail.json` (judul
  hook maks 2 baris + angka terbesar + foto BUKTI di `public/photos/`),
  lalu `bash scripts/thumbnail.sh <project-dir> output/thumbnail.jpg`.
  Hasilnya: `output/thumbnail.jpg` (1080x1920) +
  `output/thumbnail-small.jpg` (270x480, buat cek QA).
- Caption posting (setelah thumbnail): tulis dengan
  `python3 scripts/make-caption.py --title "<judul posting>" --hashtags
  "<5-8 hashtag>" [--cta "<kalimat ajakan>"] --out output/caption.txt`
  (judul + hashtag sudah ACC di Tahap 1 — script hanya menulis +
  memvalidasi, bukan mengarang ulang).

## Tahap 6 — QA Final + Kirim (QA -> Director -> Tamayo)

QA cek dari file FINAL (bukan dari naskah):
1. Audio: tiap baris terdengar jelas? VO dominan di semua momen (tidak ada
   kata yang tertutup SFX)? loudness ≈ -23 LUFS, true peak < -3 dBFS?
2. Visual: cek minimal 6 still frame dari scene berbeda + 7 still tengah
   transisi (tidak ada dua judul dari dua scene dalam satu frame).
   Pastikan tidak ada teks label bagian (HOOK, PENUTUP, dst.) di still
   mana pun, dan progress bar + waktu terlihat di atas dan bergerak maju
   (bandingkan dua still — lebar bar + angka waktu harus beda).
3. Cerita: hook 3 detik pertama kuat? setup utuh? penutup sampai? penonton
   baru paham tanpa penjelasan tambahan?
4. Teknis: jalankan `bash scripts/stills.sh output/<judul>.mp4 out/qa-stills`
   dan `python3 scripts/qa.py output/<judul>.mp4 out/qa src/timing.json`
   (1080x1920, 30fps, h264+AAC, durasi = timing.json, tidak ada frame
   hitam/putih/beku/pop). QA PASS = verdict PASS di qa.json + tidak ada
   masalah visual di still.
5. Thumbnail: buka `output/thumbnail-small.jpg` (270x480) — judul + angka
   masih kebaca? foto BUKTI tajam dan tidak ketutup? tidak ada watermark,
   label bagian (HOOK, PENUTUP, dst.), atau progress bar di thumbnail?
   Angka di thumbnail = angka yang diucapkan di narasi?
6. Caption posting: buka `output/caption.txt` — judul = judul video yang
   sudah ACC (maks 100 karakter)? hashtag 5-8, relevan, tanpa tag generik
   (#fyp/#viral/#foryou), tanpa duplikat? tidak ada typo? CTA (kalau ada)
   nyambung dengan isi video?

Paket kirim ke Tamayo = 3 file di `output/`: `<judul>.mp4` +
`thumbnail.jpg` + `caption.txt`. Jangan kirim video tanpa dua temannya.
5. AUDIT SFX: tiap SFX harus punya sebab visual yang terlihat di layar
   pada detik itu. Kalau ada perubahan konsep sejak SFX ditulis, audit
   ulang daftar SFX (lihat `sfx.ts` + NOTES.md proyek).
Kalau ada yang gagal: tulis daftar perbaikan spesifik (Scene X, detik Y,
masalah Z), kembalikan ke Animator, perbaiki, render ulang MAKS 1x, lalu
QA ulang. Maks 3 putaran.
Director Final Viewer Gate: tonton sebagai penonton biasa, tulis 2 kalimat:
"Yang paling menarik: ..." dan "Yang masih mengganjal: ..." Baru kirim
file MP4 + naskah final + daftar perbaikan ke Tamayo DI CHAT — Tamayo
yang menonton dulu SEBELUM posting. Jangan langsung posting.
Setelah kirim, QA tulis LESSONS.md di folder project: apa yang berhasil
(pertahankan), apa yang gagal / kurang (perbaiki di video berikutnya), satu
hal spesifik yang akan dibuat LEBIH BAIK di video berikutnya.

## Preset Gaya ([presets/styles.json](./presets/styles.json))

- `hamdadi-dark-motion`: Dark motion graphics — latar gelap charcoal,
  aksen kuning, pil STEP kuning (hanya untuk video tutorial — JANGAN dipakai
  untuk video pembahasan/cerita), caption kata-per-kata highlight
  merah-marun, mockup UI digambar, kursor klik. Untuk topik BERAT (bisnis,
  sejarah klub, skandal). Contoh jadi: rebuild MU Glazer di
  `projects/contoh-mu-glazer/`, detail di
  `references/hamdadi-dark-motion.md`.

JANGAN campur gaya lain dalam satu video. Satu video = preset ini.
