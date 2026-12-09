# flat2d-story

Skill produksi video narasi motion-graphics 2D flat latar gelap
(gaya `hamdadi-dark-motion`) untuk topik berat / serius — bisnis, sejarah
klub, skandal — di Remotion, 1080x1920 30fps, satu narator (Saos Cocol).

Dibangun dari video **"Glazer Bikin MU Puasa Gelar 13 Tahun"** (8 Des 2026,
102 detik, QA PASS) — contoh lengkap di `projects/contoh-mu-glazer/`.

## Isi skill

- `SKILL.md` — pipeline 7 tahap (Intake → Judul+Storyline → Naskah+VoiceMap
  → Audio+Timing+Caption → Storyboard+Stills QA → Render final SEKALI →
  QA Final + kirim ke chat). Baca ini dulu.
- `agents/` — 6 role: Director, Writer, Voice Director, Storyboard,
  Animator, QA. Hanya Director yang bertanya ke Tamayo.
- `presets/styles.json` — preset `hamdadi-dark-motion` (palet, tipografi,
  komponen, aturan).
- `references/hamdadi-dark-motion.md` — grammar lengkap gaya ini.
- `scripts/` — `new-video.sh`, `make-timing.py`, `align_words.py`,
  `render.sh`, `stills.sh`, `qa.py`, `thumbnail.sh` (render still
  thumbnail 1080x1920 + preview 270x480 buat QA), `make-caption.py`
  (tulis caption posting ke caption.txt, lengkap dengan validasi).
- `templates/` — `project/` (shell Remotion), `hamdadi/` (komposisi +
  komponen dari proyek MU), `film-2d/` (template 2D generik).
- `projects/contoh-mu-glazer/` — SCRIPT.md + NOTES.md proyek MU.

## Cara pakai

```bash
# 1. Scaffold video baru:
bash skills/flat2d-story/scripts/new-video.sh <nama-film>

# 2. Ikuti SKILL.md Tahap 0-6 (ACC Tamayo tiap tahap).
# 3. Render final SEKALI (TemplateFilmFinalV2), render thumbnail,
#    tulis caption posting, QA, kirim ke chat Tamayo untuk ditonton
#    SEBELUM posting. Paket kirim = MP4 + thumbnail.jpg + caption.txt.
```

## Aturan yang paling penting

- Angka di layar = angka yang diucapkan; semua angka terverifikasi dari
  sumber sebelum masuk naskah.
- VO tidak pernah di-duck. TIDAK ADA transisi flash. Tiap SFX wajib punya
  sebab visual di layar.
- Caption kata-per-kata dari Whisper + naskah (difflib) — JANGAN transkrip
  Whisper mentah.
- QA stills dulu, render final sekali, kirim ke chat sebelum posting.
- Thumbnail: satu still 1080x1920 per video, gaya referensi Tamayo
  (kuas biru + kuas putih, kata kunci merah, poin ceklis hijau, badge
  kuning); tanpa watermark, tanpa label bagian, tanpa progress bar;
  QA keterbacaan di 270x480.
- Caption posting: tiap video keluar dengan caption.txt (judul posting +
  hashtag spesifik + CTA opsional); judul posting = judul video yang
  sudah ACC, hashtag 5-8 tanpa #fyp/#viral/#foryou.
- JANGAN tampilkan label bagian (HOOK, PENUTUP, dst.) di layar — penanda
  internal di SCRIPT.md saja.
- Progress bar + waktu ("M:SS / M:SS") selalu tampil di atas — loading
  dari detik 0 sampai habis.
