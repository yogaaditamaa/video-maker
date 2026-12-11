---
name: flat2d-story
description: >-
  Tim AI produksi video narasi motion-graphics 2D flat di Remotion,
  1080x1920 30fps, DUA gaya: hamdadi-dark-motion (latar gelap, aksen
  kuning) dan lunareaii (latar biru muda pucat, kartu putih, judul
  extra-bold + kata italic di pil biru). Tanya style dulu sebelum
  animasi baru. Narator prefer suara perempuan (default Serena
  ElevenLabs; Saos Cocol alternatif). Judul fenomenal to-the-point,
  naskah 10 baris, VO per baris, caption karaoke potongan pendek
  (Whisper + naskah), storyboard 8 scene, SFX disamakan karakter
  referensi, backsound sesuai tema volume statis kecil, loudness
  ≈ -16 LUFS, QA stills dulu, render final SEKALI, thumbnail setelah
  video selesai, kirim ke chat sebelum posting. Dibangun dari MU
  Glazer (8 Des 2026), Nokia (10 Des 2026), Disney Hampir Bunuh
  Pixar (11 Des 2026).
---

# Flat2D Story — Video Narasi Motion-Graphics 2D (Dua Gaya)

> [!NOTE]
> Skill ini DUA gaya (preset di `presets/styles.json`):
> `hamdadi-dark-motion` (gelap, `references/hamdadi-dark-motion.md`) dan
> `lunareaii` (terang biru pucat, `references/lunareaii.md`).
> **Sebelum animasi baru, TANYA style dulu ke Tamayo** — jangan default
> ke gaya video sebelumnya. Satu video = satu gaya, jangan campur gaya
> di tengah jalan. Kalau Tamayo kasih referensi gaya lain, analisis
> referensinya dulu (visual + karakter audio) sebelum membangun.

## Tujuan skill ini

Biar Tamayo tinggal bilang "buatin video cerita tentang X" — dan AI yang
mengurus semuanya sampai jadi: riset angka, naskah narasi, suara, visual
mockup UI + grafik + kartu, render, QA — sampai MP4 final siap posting.
Tanpa Tamayo harus menjelaskan ulang gaya, format, dan aturan kualitas di
tiap video. Kualitas dijaga 6 role + Gate ACC, dan tiap video harus lebih
baik dari video sebelumnya (QA menulis LESSONS.md).

## Paket siap pakai (di dalam skill ini — bukan paket terpisah)

- `templates/project/` — project Remotion bersih (Remotion 4.0.547,
  React 18.3.1), siap `npm install`. Baca `templates/project/README.md`.
- `templates/hamdadi/` — komposisi film gaya gelap, disalin dari proyek
  MU yang sudah terbukti: `hamdadi.tsx` (semua komponen visual),
  `Main.tsx` (komposisi `TemplateFilm` / `TemplateFilmNoSub` /
  `TemplateFilmFinalV2`), `Root.tsx`, `Thumbnail.tsx` + `thumbnail.json`
  (still thumbnail gaya kuas biru — opsi lama), `scenes.tsx` (CONTOH
  8 scene MU — ganti dengan scene topik baru), `sfx.ts` (daftar event
  SFX), `timing.json` + `timing-input.json` + `words.json` (contoh
  format), `fonts/` (Montserrat + Poppins OFL). Baca
  `templates/hamdadi/README.md` sebelum adaptasi.
- `templates/lunare/` — komposisi film gaya terang, disalin dari proyek
  Disney yang sudah terbukti: `lunare.tsx` (semua komponen visual),
  `MainLunare.tsx` (komposisi `LunareFilm`), `scenes-lunare.contoh-disney.tsx`
  (CONTOH 8 scene Disney — scene ditulis baru per topik),
  `sfx.contoh-disney.ts`, `timing.contoh.json` + `words.contoh.json`
  (contoh format), `fonts/` (Plus Jakarta Sans + Playfair Display
  Italic OFL). Baca `templates/lunare/README.md` sebelum adaptasi.
- `templates/film-2d/` — template film 2D generik (karakter SVG, diorama,
  motion-graphics) untuk elemen tambahan kalau dibutuhkan.
- `scripts/` — `new-video.sh` (scaffold video baru, argumen gaya
  `hamdadi`/`lunareaii`), `make-timing.py` (timing.json dari durasi
  audio asli), `align_words.py` (timestamp kata Whisper + teks naskah),
  `render.sh`, `stills.sh`, `qa.py`, `thumbnail.sh` (render still
  thumbnail gaya kuas biru), `make-caption.py` (tulis caption posting
  ke caption.txt). Semua diuji di VM.
- `references/hamdadi-dark-motion.md` — grammar lengkap gaya gelap:
  palet, tipografi, layout baku, grammar scene, caption karaoke,
  progress bar (hanya gaya ini), thumbnail kuas biru (opsi lama).
- `references/lunareaii.md` — grammar lengkap gaya terang: latar biru
  pucat + watermark, kartu putih/macOS, judul extra-bold + kata italic
  di pil, caption karaoke pil biru muda, tanpa progress bar, karakter
  audio referensi.
- `projects/contoh-mu-glazer/` — contoh jadi pertama (SCRIPT.md + NOTES.md
  lengkap: naskah 10 baris, voice map, visual beat per scene, QA, SFX +
  lisensi). File MP4 + audio + foto asli TIDAK ikut (tetap di proyek asal).

## Tim 6 Role

1. **Director** ([agents/director.md](./agents/director.md)) — Pemilik
   project. Satu-satunya yang bertanya ke Tamayo (termasuk tanya style
   di Tahap 0). Memberi ACC / REVISI di tiap Gate, Final Viewer Gate
   dengan kacamata penonton biasa.
2. **Writer** ([agents/writer.md](./agents/writer.md)) — Riset angka,
   judul fenomenal, storyline, naskah narasi 10 baris + voice map.
3. **Voice Director** ([agents/voice-director.md](./agents/voice-director.md)) —
   Naskah per baris untuk ElevenLabs (default Serena, per baris + tag
   ekspresi), timing dari durasi audio asli.
4. **Storyboard** ([agents/storyboard.md](./agents/storyboard.md)) — Visual
   beat per scene mengikuti grammar gaya terpilih: mockup UI, grafik,
   counter, kartu, stempel, kursor — mengikuti narasi.
5. **Animator (Remotion)** ([agents/animator.md](./agents/animator.md)) —
   Scene React/Remotion dari komponen gaya terpilih (`hamdadi.tsx` /
   `lunare.tsx`), caption karaoke, SFX + backsound statis, render MP4
   final + loudnorm.
6. **QA** ([agents/qa.md](./agents/qa.md)) — QA stills SEBELUM render,
   audit file final (audio, visual, cerita, teknis) + audit SFX vs sebab
   visual + LESSONS.md tiap video.

Alur revisi kalau ada yang ditolak: Director -> role terkait -> QA ->
Director. Jangan render ulang video yang sudah APPROVED. Maks 3 putaran
revisi per tahap.

## Aturan paling penting

1. JANGAN langsung render. Ikuti Tahap 0 sampai 6 berurutan, satu tahap
   selesai + Tamayo ACC dulu, baru lanjut.
2. **Tanya style dulu** sebelum animasi baru (hamdadi-dark-motion /
   lunareaii / referensi dari Tamayo). Satu video = satu gaya, jangan
   campur gaya di tengah jalan.
3. Angka di layar HARUS sama dengan yang diucapkan narasi. Semua angka
   dicek dari sumber SEBELUM naskah ditulis — jangan ganti angka tanpa cek.
4. Durasi video ditentukan dari durasi audio ASLI, bukan dari perkiraan
   naskah. TTS Indonesia lebih lambat dari perkiraan (naskah MU ±210 kata
   ≈ 80-85 detik perkiraan, audio asli 87,8 detik).
5. **Judul fenomenal / to-the-point** ala "Rise and Fall of NOKIA":
   pendek, langsung konflik + angka, JANGAN berbunyi menjelaskan dua
   brand, TANPA titik dua. Clickbait boleh tapi harus jujur — hanya
   klaim hal yang benar-benar ada di video. Bila Tamayo minta poles,
   buat 10 opsi Bahasa Indonesia.
6. **VO prefer suara PEREMPUAN** (default Serena — lihat Tahap 2).
   VO TIDAK PERNAH di-duck, selalu volume 1,0. SFX tidak boleh menutupi
   satu kata pun.
7. **Backsound: lagu disesuaikan TEMA video** (royalty-free/CC, bukan
   musik brand asli), volume **STATIS kecil dari awal sampai akhir** —
   TANPA ducking naik-turun, tanpa swell di jeda/penutup (fade ≤0,3 dtk
   di ujung akhir hanya anti-klik). Musik ±15-17 dB di bawah VO, tidak
   boleh menutupi narasi. Atribusi lisensi CC (musik/foto) WAJIB
   dicantumkan di caption/deskripsi saat posting.
8. **SFX disamakan KARAKTER-nya dengan referensi gaya:** analisis audio
   referensi dulu (jenis SFX, kepadatan event/detik, level relatif
   terhadap VO, ada/tidaknya bed musik) dari file referensi lokal;
   tiru karakternya dengan aset royalty-free — JANGAN menyalin sampel
   audio referensi. Contoh lunareaii: pop/ding UI lembut diskret,
   tanpa sub-drop/braam/impact/whoosh sinematik, praktis tanpa bed
   musik. Tiap SFX WAJIB punya sebab visual yang terlihat di layar
   pada detik itu; kalau konsep visual berubah, audit ulang daftar SFX.
9. TIDAK ADA transisi flash. Transisi per gaya: hamdadi = wipe gelap
   tanpa kilat (atau cut/slide); lunareaii = crossfade+slide cepat
   10 frame, tanpa wipe.
10. **Caption karaoke potongan pendek** (default menyala): seluruh
    potongan tampil utuh (maks ~73 karakter, maks 2 baris), kata aktif
    di-highlight bergerak mengikuti ucapan. Bukan rolling-window,
    bukan kata-per-kata tampil satu-satu. Warna highlight mengikuti
    gaya: kuning `#FFD400` (hamdadi) / pil biru muda teks biru
    (lunareaii). Timestamp kata dari Whisper + teks naskah — jangan
    transkrip Whisper mentah.
11. **Loudness final ≈ -16 LUFS**, true peak ≈ -1,5 dBFS (loudnorm
    2 tahap + limiter). Jangan kirim kalau masih di bawah -18 LUFS.
12. QA stills DULU sebelum render final. Yang di-render hanya versi final
    yang sudah fix — render SEKALI (preview 0,5x boleh untuk QA).
13. Kirim video final ke chat Tamayo untuk ditonton SEBELUM posting.
    Jangan langsung posting.
14. Jangan pakai logo/crest resmi atau wajah/karakter persis di aset
    gambar — visual generik/original + foto asli sebagai kartu bukti
    bila lisensinya jelas.
15. JANGAN tampilkan label produksi (HOOK, PENUTUP, dst.) di layar — itu
    penanda internal (tetap ditulis di SCRIPT.md), BUKAN teks penonton.
    (Label kecil "BAB 0X • TOPIK" di gaya lunareaii adalah bagian gaya
    referensi, boleh.)
16. Progress bar + waktu "M:SS / M:SS" HANYA gaya hamdadi-dark-motion.
    Gaya lunareaii TANPA progress bar.
17. **Thumbnail dibuat SETELAH video selesai**, satu still 1080x1920.
    Dua gaya terbukti: (a) **duel/konflik karakter hasil generate
    gambar** — dua kubu karakter berhadapan perang/duel + teks hook
    besar putih outline hitam, kata pembuka di kuas kuning, kata kunci
    merah (contoh "DISNEY HAMPIR BUNUH PIXAR"); (b) **wajah asli paling
    ekspresif BESAR + teks hook** (referensi Nokia "KENAPA NOKIA BISA
    KALAH SAING!?": kata tanya di kuas kuning, kata kunci merah).
    Gaya lama kuas biru navy (angka raksasa + foto BUKTI + poin ceklis)
    tetap boleh sebagai opsi lama. Tanpa watermark; QA keterbacaan
    270x480 sebelum kirim.
18. Caption posting: tiap video keluar dengan `caption.txt` (judul posting
    + hashtag + CTA opsional + atribusi lisensi CC bila ada) — BUKAN
    caption bakar subtitle. Judul posting = judul video yang sudah ACC
    (maks 100 karakter), hashtag 5-8 yang spesifik topik (tanpa
    #fyp/#viral/#foryou), ditulis dengan `scripts/make-caption.py`.
    Paket kirim = MP4 + thumbnail.jpg + caption.txt.

---

## Tahap 0 — Intake (tanya dulu kalau belum ada)

Kalau Tamayo belum kasih topik/style, TANYAKAN dulu (Director yang bertanya):

1. "Video kali ini temanya apa?" (contoh: sejarah klub, skandal bisnis,
   cerita uang)
2. **"Style-nya mau yang mana?"** — hamdadi-dark-motion (gelap) /
   lunareaii (terang biru pucat) / referensi lain dari Tamayo. WAJIB
   ditanya sebelum animasi baru, jangan default ke gaya sebelumnya.
3. "Ada angka/fakta kunci yang harus masuk?" (kalau tidak ada, Writer yang
   riset — tapi angka WAJIB terverifikasi dari sumber sebelum masuk naskah)
4. "Durasi target berapa? (patokan: naskah 10 baris ≈ 90-127 detik;
   jangan paksakan pendek kalau ceritanya kepotong)"
5. Caption bakar karaoke default MENYALA (keputusan Tamayo sejak Nokia);
   tanya hanya kalau ada indikasi dia mau tanpa caption.

Tanyakan berurutan, jangan diborong sekaligus. Kalau Tamayo belum punya ide
sama sekali, beri 10 opsi judul + sinopsis 1-2 kalimat (lihat Tahap 1) dan
minta dia pilih satu. Jangan lanjut sebelum topik + style + durasi jelas.

## Tahap 1 — Judul + Storyline (Writer + Storyboard)

Buatkan dan tampilkan untuk Tamayo pilih / ACC:

A. Opsi JUDUL — **fenomenal/to-the-point** ala "Rise and Fall of NOKIA":
   pendek, langsung konflik + angka, JANGAN berbunyi menjelaskan dua
   brand (contoh ditolak: "Disney vs Pixar Musuh Bebuyutan yang Akhirnya
   Satu Atap"; contoh ACC: "Disney Hampir Bunuh Pixar"), TANPA titik
   dua, clickbait tapi JUJUR (hanya klaim hal yang benar-benar ada di
   video). Tulis kenapa judul itu kuat dalam 1 baris. Kalau Tamayo
   belum punya ide / minta poles: **10 opsi judul Bahasa Indonesia**,
   masing-masing + sinopsis 1-2 kalimat. Kalau sudah ada tema: 3-5 opsi
   cukup.
B. ANGKA KUNCI (dicek dari sumber — tulis sumbernya): daftar angka/fakta
   yang akan diucapkan + tampil di layar. Contoh MU: beli 2005 £790 jt,
   utang ~£600 jt, bunga PIK 14,25%, bunga total > £1 M, dividen £166 jt,
   gelar terakhir 2013, 8 manajer, belanja £1,275 M, stadion tanpa renovasi
   sejak 2006, Ratcliffe 25% Feb 2024.
C. LOGLINE: 1-2 kalimat — siapa, mau apa, halangan apa, twist-nya apa.
D. STORYLINE per scene (8 scene untuk 90-127 detik, 6 scene untuk 60-75
   detik) — satu baris naskah = satu scene (dua baris boleh digabung kalau
   timing mepet):

| Scene | Beat | Isi video (apa yang terjadi) | Visual beat (mockup/grafik/kartu) | Angka di layar | Durasi |

Aturan: Hook di Scene 1 HARUS langsung ke angka paling menohok / pertanyaan
paling menarik, bukan pembukaan basa-basi. Setup utuh — penonton yang belum
tahu konteks tetap paham.

E. CAPTION POSTING (draft, ikut ACC di tahap ini): judul posting (= judul
   video yang dipilih, maks 100 karakter) + 5-8 hashtag spesifik topik
   (dari paling spesifik ke umum, tanpa #fyp/#viral/#foryou) + 1 kalimat
   CTA opsional (maks 120 karakter, mis. pertanyaan ke penonton). Ini
   teks yang ditempel saat upload ke TikTok / YouTube Shorts — BUKAN
   caption bakar karaoke di dalam video. Atribusi lisensi CC (musik/
   foto) ditambahkan saat posting bila asetnya berlisensi CC.

STOP. Tunggu Tamayo pilih judul + ACC storyline + angka kunci. Jangan buat
naskah dulu.

## Tahap 2 — Naskah + Voice Map (Writer + Voice Director)

Setelah storyline ACC, buatkan DUA file. **Tulis full script dulu, baru
generate audio** (jangan generate sebelum naskah utuh + ACC).

FILE 1 — NASKAH NARASI (ElevenLabs-ready, 1 suara). Format per baris,
JANGAN campur arahan panggung ke dalam teks yang diucapkan:

| ID | Ekspresi / Emosi | Intonasi | Teks untuk ElevenLabs (yang diucapkan saja) |
| L01 | Penasaran, menohok, hook | Naik di "Salah siapa?" — jeda sebelum pertanyaan | Manchester United — klub tersukses Inggris. Tapi sudah tiga belas tahun nggak juara liga. Salah siapa? |

Aturan naskah: "ekspresi" = **tag audio ElevenLabs `[ekspresi]` yang
diketik langsung di teks generate**, sebelum baris yang kena (mis.
`[curious]`, `[excited]`, `[sarcastic]`, `[whispers]`, `[sighs]`) —
tag tidak dibaca keras; Eleven v4 mendukung tag kurung siku, tidak
mendukung SSML. Di luar tag itu, teks ucapan bersih: tanpa "(sambil...)",
tanpa "*...*", tanpa penjelasan adegan. Bahasa Indonesia santai, satu
narator. Hitung estimasi durasi: ±150 kata per menit untuk narasi
santai. Tulis estimasi total di bawah tabel, tapi ingatkan: durasi
final = durasi audio asli.

FILE 2 — VOICE MAP (casting ElevenLabs):

| Karakter | Sifat suara | Voice ElevenLabs (nama + voice_id) | Stability per baris | Similarity | Catatan |
| Narator | Perempuan, tenang, hangat | Serena "Calm, Warm, Gentle" (Eleven v4) | L01 0.50, L02 0.60, ... | 0.75 | DEFAULT — satu suara untuk SEMUA baris. Stability rendah = lebih ekspresif, tinggi = lebih stabil/faktual. |

- **Default narator: Serena "Calm, Warm, Gentle"** (ElevenLabs,
  perempuan Indonesia, kategori Narration/Storytelling) — preferensi
  Tamayo suara perempuan (11 Des 2026, Disney vs Pixar). Voice ID
  Serena belum tercatat — ambil lewat My Voices > Serena > More
  actions > Copy voice ID, lalu catat di SCRIPT.md proyek.
- **Alternatif: Saos Cocol** "Warm Cinematic Storyteller" (laki-laki,
  voice ID `R86jddkroI9bJwXFfjsr`) — dipakai MU + Nokia; bukan lagi
  default.
- Bila Tamayo minta ganti suara: cari LANGSUNG di Voice Library
  (filter bahasa + kategori + gender), preview kandidat teratas,
  pilih, tambahkan ke My Voices, catat nama + voice ID. Jangan
  menebak suara tanpa generate/preview.

STOP. Tunggu Tamayo ACC naskah + voice map. Jangan generate audio dulu.

## Tahap 3 — Audio + Timing + Caption Words (Voice Director + Animator)

A. AUDIO — ElevenLabs per baris (bukan satu file gabungan):
   JIKA akun ElevenLabs sudah terhubung ke AI ini, generate LANGSUNG per
   baris: satu file per baris `public/audio/L01.mp3`, `L02.mp3`, dst.
   Bahasa: id. Simpan juga teks tiap baris di `audio/L01.txt`, dst. Setelah
   generate, ukur durasi tiap file (ffprobe) dan laporkan. Catat kredit
   terpakai; dialog tawaran upgrade ditutup tanpa membeli.
   JIKA ElevenLabs BELUM terhubung / tidak ada akses TTS: BERHENTI di tahap
   ini dan beritahu Tamayo: "ElevenLabs belum terhubung. Ini daftar yang
   harus kamu generate manual:" lalu tampilkan tabel ID | Voice | Teks +
   Stability per baris. JANGAN pura-pura sudah generate, JANGAN pakai suara
   asal-asalan tanpa izin. Alternatif hanya kalau Tamayo setuju: TTS
   internal yang tersedia di VM.
B. TIMING LOCK: buat `timing.json` dari durasi audio ASLI dengan
   `scripts/make-timing.py --input src/timing-input.json --audio-dir public/audio --out src/timing.json`
   (script membaca durasi tiap MP3 dengan ffprobe). JANGAN tebak durasi,
   JANGAN tulis timing.json manual. **Pastikan `timing-input.json` sudah
   diganti teks topik baru** — template masih berisi teks video
   sebelumnya (pelajaran Nokia/Disney).
C. CAPTION WORDS: buat `src/words.json` dengan `scripts/align_words.py`
   (timestamp kata dari faster-whisper model `base` + teks naskah yang
   benar, disejajarkan difflib). **JANGAN pakai teks transkrip Whisper
   mentah** — Whisper base banyak salah dengar + menggabung angka.
   Hasil: `{L01: [{w, f0, f1}, ...]}` frame absolut 30fps. Dari
   words.json hitung tabel potongan karaoke `CHUNKS` (aturan potongan
   di aturan 10).

STOP. Tunggu Tamayo ACC audio (dia dengar dulu). Baru produksi visual.

## Tahap 4 — Storyboard Visual + Stills QA (Storyboard + Animator + QA)

A. STORYBOARD: tiap scene 3-6 visual beat yang muncul BERURUTAN mengikuti
   narasi (pop/spring, bukan sekaligus) — counter, kartu, grafik batang,
   stempel, kursor klik. Tulis di SCRIPT.md tabel "Elemen visual per
   baris" (lihat contoh MU/Disney). Bila Tamayo minta lebih banyak
   cuplikan/aset: tambah kartu/clip inset yang lisensinya jelas
   (domain publik, Pexels, CC) — footage brand berhak cipta jangan
   dipakai tanpa keputusan eksplisit Tamayo (risiko Content ID).
B. ANIMATOR membangun scene dari komponen gaya terpilih:
   - **hamdadi-dark-motion:** `src/scenes.tsx` dari `src/hamdadi.tsx`
     (grammar + layout baku di `references/hamdadi-dark-motion.md`).
     Header hanya judul adegan. Progress bar + waktu selalu tampil
     (global di `Main.tsx`). Background bokeh kuning + grid redup +
     sapuan cahaya diagonal (loop kontinyu). Transisi wipe gelap
     16 frame TANPA kilat.
   - **lunareaii:** `src/scenes-lunare.tsx` dari `src/lunare.tsx`
     (grammar di `references/lunareaii.md`). Latar gradien biru pucat
     statis + watermark teks samar per scene; pil "BAB 0X • TOPIK" +
     eyebrow + judul extra-bold kata italic di pil biru/teal; kartu
     putih rounded/mockup macOS, kartu gelap navy untuk memo; elemen
     pop/spring stagger; transisi crossfade+slide 10 frame; TANPA
     progress bar, TANPA wipe.
   Caption karaoke di-render global (hamdadi: highlight kuning;
   lunareaii: pil gelap, kata aktif pil biru muda).
C. SFX + BACKSOUND dirancang di tahap ini: analisis karakter audio
   referensi gaya (jenis/kepadatan/level/bed musik) lalu tulis
   `src/sfx.ts` meniru karakternya dengan aset royalty-free (aturan 8);
   pilih backsound sesuai tema, level statis kecil (aturan 7). Catat
   nama file + sumber + lisensi di NOTES.md proyek.
D. QA STILLS DULU: render preview 0,5x, ambil stills
   (`scripts/stills.sh`), cek visual: judul terpanjang WAJIB dicek di still
   FULL-RES (font full-res lebih lebar dari preview 0,5x), angka kebaca
   dan = narasi, tidak ada teks terpotong/ketutup (stempel jangan
   menutupi teks/tombol), caption maks 2 baris + highlight kata benar
   (cek melawan words.json), tidak ada label produksi, progress bar
   sesuai gaya (hamdadi tampil+maju; lunareaii tidak ada). Perbaiki di
   source, ULANGI stills sampai bersih — JANGAN render final dulu.
   Maks 3 putaran.

STOP. Tunggu Tamayo ACC stills (atau Director ACC atas nama Tamayo kalau
dia sudah memberi wewenang). Baru render final.

## Tahap 5 — Render Final SEKALI + Thumbnail + Caption (Animator)

- Komposisi per gaya: hamdadi = `TemplateFilmFinalV2` (atau varian
  ber-caption sesuai keputusan Tahap 0); lunareaii = `LunareFilm`.
- Render: `bash scripts/render.sh <project-dir> <Komposisi> output/<judul>.mp4`
  (atau langsung `npx remotion render src/index.ts <Komposisi> ../output/<judul>.mp4 --codec=h264 --audio-codec=aac` dari dalam app/).
- Spesifikasi: Remotion 4.0.547, React 18.3.1, Node v24. Project: app/ di
  dalam folder video. `remotion.config.ts`: browser = chrome-headless-shell
  (JANGAN hapus folder itu), concurrency = 1 (RAM tipis). Render panjang
  jangan pakai background paksa yang gampang kena SIGTERM — pakai
  auto-background; render yang mati karena restart runtime diulangi
  sampai selesai.
- **Loudness:** master ke **≈ -16 LUFS, true peak ≈ -1,5 dBFS**
  (loudnorm 2 tahap + limiter; boleh remix audio offline + mux ulang
  tanpa render ulang visual). Ukur di MP4 final sebelum kirim; jangan
  kirim kalau di bawah -18 LUFS. VO volume 1,0 tidak pernah di-duck;
  backsound statis kecil (aturan 7).
- Render HANYA SEKALI untuk versi final yang sudah fix. Kalau QA final
  menemukan cacat fatal, perbaikan + render ulang MAKSIMAL 1x, lalu lapor
  ke Tamayo kalau masih gagal.
- **Thumbnail SETELAH MP4 final jadi** (aturan 17): gaya duel karakter
  hasil generate gambar ATAU wajah ekspresif besar + teks hook
  (kata pembuka kuas kuning, kata kunci merah), atau opsi lama kuas
  biru via `src/thumbnail.json` + `bash scripts/thumbnail.sh
  <project-dir> output/thumbnail.jpg`. Hasil: `output/thumbnail.jpg`
  1080x1920 + cek keterbacaan 270x480. Tanpa watermark.
- Caption posting (setelah thumbnail): tulis dengan
  `python3 scripts/make-caption.py --title "<judul posting>" --hashtags
  "<5-8 hashtag>" [--cta "<kalimat ajakan>"] --out output/caption.txt`
  (judul + hashtag sudah ACC di Tahap 1 — script hanya menulis +
  memvalidasi, bukan mengarang ulang). Atribusi lisensi CC (musik/
  foto) dicantumkan di caption/deskripsi saat posting.

## Tahap 6 — QA Final + Kirim (QA -> Director -> Tamayo)

QA cek dari file FINAL (bukan dari naskah):
1. Audio: tiap baris terdengar jelas? VO dominan di semua momen (tidak ada
   kata yang tertutup SFX/backsound)? **loudness ≈ -16 LUFS, true peak
   ≈ -1,5 dBFS** (terukur di MP4 final)? backsound statis (level sama
   di awal/tengah/jeda/penutup, tidak naik-turun)?
2. Visual: cek minimal 6 still frame dari scene berbeda + still tengah
   transisi (tidak ada dua judul dari dua scene dalam satu frame).
   Pastikan tidak ada teks label produksi (HOOK, PENUTUP, dst.), gaya
   konsisten satu preset, dan progress bar sesuai gaya (hamdadi:
   terlihat + bergerak maju; lunareaii: tidak ada). Caption karaoke
   maks 2 baris, highlight kata benar melawan words.json.
3. Cerita: hook 3 detik pertama kuat? setup utuh? penutup sampai? penonton
   baru paham tanpa penjelasan tambahan?
4. Teknis: jalankan `bash scripts/stills.sh output/<judul>.mp4 out/qa-stills`
   dan `python3 scripts/qa.py output/<judul>.mp4 out/qa src/timing.json`
   (1080x1920, 30fps, h264+AAC, durasi = timing.json, tidak ada frame
   hitam/putih/beku/pop). QA PASS = verdict PASS di qa.json + tidak ada
   masalah visual di still.
5. Thumbnail: cek di 270x480 — teks hook masih kebaca? tanpa watermark/
   label produksi/progress bar? angka/teks thumbnail jujur terhadap isi
   video?
6. Caption posting: buka `output/caption.txt` — judul = judul video yang
   sudah ACC (maks 100 karakter)? hashtag 5-8, relevan, tanpa tag generik
   (#fyp/#viral/#foryou), tanpa duplikat? tidak ada typo? CTA (kalau ada)
   nyambung dengan isi video? atribusi lisensi CC siap dicantumkan saat
   posting?
7. AUDIT SFX: tiap SFX punya sebab visual yang terlihat di layar pada
   detik itu, dan karakternya sesuai referensi gaya. Kalau ada perubahan
   konsep sejak SFX ditulis, audit ulang daftar SFX (lihat `sfx.ts` +
   NOTES.md proyek).

Paket kirim ke Tamayo = 3 file di `output/`: `<judul>.mp4` +
`thumbnail.jpg` + `caption.txt`. Jangan kirim video tanpa dua temannya.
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
  aksen kuning, caption karaoke highlight kuning `#FFD400`, mockup UI
  digambar, kursor klik, progress bar + waktu selalu tampil. Untuk
  topik BERAT (bisnis, sejarah klub, skandal). Contoh jadi: MU Glazer
  (`projects/contoh-mu-glazer/`) + Nokia. Detail di
  `references/hamdadi-dark-motion.md`, template `templates/hamdadi/`.
- `lunareaii`: Terang premium-clean — latar gradien biru muda sangat
  pucat + watermark teks samar, kartu putih rounded/mockup macOS,
  judul extra-bold + kata italic serif putih di pil biru/teal, caption
  karaoke pil biru muda, TANPA progress bar, transisi crossfade+slide
  snappy, SFX pop/ding UI lembut. Untuk cerita/bisnis yang mau terasa
  ceria-ringan-modern. Contoh jadi: Disney Hampir Bunuh Pixar
  (11 Des 2026). Detail di `references/lunareaii.md`, template
  `templates/lunare/`.

Tanya style dulu ke Tamayo tiap video baru. JANGAN campur dua gaya
dalam satu video.
