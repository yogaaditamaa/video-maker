# flat2d-story

Skill produksi video narasi motion-graphics 2D flat di Remotion,
1080x1920 30fps, **dua gaya**: `hamdadi-dark-motion` (latar gelap,
aksen kuning, progress bar) dan `lunareaii` (latar biru muda pucat,
kartu putih, judul extra-bold + kata italic di pil biru, tanpa
progress bar). **Tanya style dulu ke Tamayo sebelum animasi baru.**
Narator prefer suara perempuan (default Serena ElevenLabs; Saos Cocol
alternatif).

Dibangun dari **"Glazer Bikin MU Puasa Gelar 13 Tahun"** (8 Des 2026),
**Nokia** (10 Des 2026 — caption karaoke + loudness -16 LUFS), dan
**"Disney Hampir Bunuh Pixar"** (11 Des 2026 — gaya lunareaii, SFX
karakter referensi, backsound statis, thumbnail duel). Contoh lengkap
MU di `projects/contoh-mu-glazer/`.

## Isi skill

- `SKILL.md` — pipeline 7 tahap (Intake+Style → Judul+Storyline →
  Naskah+VoiceMap → Audio+Timing+Caption → Storyboard+Stills QA →
  Render final SEKALI + thumbnail + caption → QA Final + kirim ke
  chat). Baca ini dulu.
- `agents/` — 6 role: Director, Writer, Voice Director, Storyboard,
  Animator, QA. Hanya Director yang bertanya ke Tamayo.
- `presets/styles.json` — preset `hamdadi-dark-motion` + `lunareaii`
  (palet, tipografi, komponen, aturan) + aturan thumbnail/caption.
- `references/hamdadi-dark-motion.md` — grammar lengkap gaya gelap.
- `references/lunareaii.md` — grammar lengkap gaya terang.
- `scripts/` — `new-video.sh` (argumen gaya), `make-timing.py`,
  `align_words.py`, `render.sh`, `stills.sh`, `qa.py`, `thumbnail.sh`
  (still thumbnail gaya kuas biru, opsi lama), `make-caption.py`
  (tulis caption posting ke caption.txt, lengkap dengan validasi).
- `templates/` — `project/` (shell Remotion), `hamdadi/` (komposisi +
  komponen gaya gelap), `lunare/` (komposisi + komponen gaya terang +
  contoh scene Disney), `film-2d/` (template 2D generik).
- `projects/contoh-mu-glazer/` — SCRIPT.md + NOTES.md proyek MU.

## Cara pakai

```bash
# 1. Scaffold video baru (gaya: hamdadi | lunareaii):
bash skills/flat2d-story/scripts/new-video.sh <nama-film> [dest-dir] [gaya]

# 2. Ikuti SKILL.md Tahap 0-6 (tanya style dulu; ACC Tamayo tiap tahap).
# 3. Render final SEKALI, loudnorm ≈ -16 LUFS, buat thumbnail SETELAH
#    video selesai, tulis caption posting, QA, kirim ke chat Tamayo
#    untuk ditonton SEBELUM posting.
#    Paket kirim = MP4 + thumbnail.jpg + caption.txt.
```

## Aturan yang paling penting

- **Tanya style dulu** tiap video baru; satu video = satu gaya.
- Judul fenomenal/to-the-point, pendek, konflik + angka, tanpa titik
  dua, clickbait tapi jujur.
- Angka di layar = angka yang diucapkan; semua angka terverifikasi dari
  sumber sebelum masuk naskah.
- VO prefer perempuan (default Serena), tidak pernah di-duck. TIDAK ADA
  transisi flash. Tiap SFX wajib sebab visual + karakter sesuai
  referensi gaya.
- Backsound sesuai tema, volume STATIS kecil dari awal sampai akhir
  (tanpa ducking), musik ±15-17 dB di bawah VO. Atribusi lisensi CC
  dicantumkan saat posting.
- Caption karaoke potongan pendek (seluruh potongan tampil, maks
  2 baris, kata aktif highlight bergerak) dari Whisper + naskah —
  JANGAN transkrip Whisper mentah, jangan rolling-window.
- Loudness final ≈ -16 LUFS, true peak ≈ -1,5 dBFS.
- QA stills dulu, render final sekali, kirim ke chat sebelum posting.
- Thumbnail SETELAH video selesai: duel/konflik karakter hasil
  generate atau wajah ekspresif besar + teks hook (kata pembuka kuas
  kuning, kata kunci merah); tanpa watermark; QA keterbacaan 270x480.
- Caption posting: tiap video keluar dengan caption.txt (judul posting
  + hashtag spesifik + CTA opsional); judul posting = judul video yang
  sudah ACC, hashtag 5-8 tanpa #fyp/#viral/#foryou.
- JANGAN tampilkan label produksi (HOOK, PENUTUP, dst.) di layar.
- Progress bar + waktu hanya gaya hamdadi; lunareaii tanpa progress bar.
