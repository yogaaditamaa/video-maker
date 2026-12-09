# Panduan Penggunaan Tim AI Clipper (`clip-processor`)

Skill `clip-processor` menggunakan **Lean 4-Role Pipeline (Analyst → QA → Editor → Manager)**
yang cepat (~10–15 menit) dan hemat token (~85% lebih hemat dibanding `/teamwork`).
**Render hanya SEKALI per klip (klip finale)** — semua revisi terjadi pada rencana (teks),
bukan pada render.

> [!IMPORTANT]
> **Jangan gunakan `/teamwork` saat meminta clip!**
> `/teamwork` adalah perintah bawaan sistem untuk proyek coding raksasa (memunculkan 25+ agen & cron pemantau). Cukup panggil **`clip-processor`** langsung di chat biasa agar yang bekerja murni Tim 4 Role buatan kita.

---

## Template Copy-Paste untuk Memulai Proyek Clip Baru

Buka chat baru di workspace repo ini (folder `video-maker`), lalu tempel format berikut:

```text
Tolong proses brief ini pakai skill clip-processor:
- Target: 5 klip
- Platform: Instagram & YouTube (atau TikTok / keduanya)
- Sumber: pilih otomatis dari stream di brief (atau sebut file di projects/<slug>/source/)

[TEMPEL BRIEF CLIENT DI SINI]
```

---

## Ringkasan Alur Kerja Otomatis (Lean 4-Role, Render-Sekali)
1. **Akuisisi & Fast Scan:** Unduh asset Drive/YouTube di chat utama, lalu `scripts/scan_vtt.py` menyaring Top kandidat momen dari transkrip tanpa membebani token AI.
2. **Analyst (Pencari Momen, Pakai Skor):** Menentukan kategori konten, preset style (`podcast-clean`, `comedy-punch`, `cinematic-deeptalk`, `split-reaction`), dan memberi **skor viral 1–10** ke tiap kandidat momen (hook, punchline, story arc, tren). Hanya skor tertinggi yang diteruskan.
3. **QA (Gate Utama, Tanpa Render):** Verifikasi kutipan momen benar ada di transkrip (VTT slice × Whisper), rangkai story arc multi-beat, susun cutsheet + brief produksi, lalu **audit rencana** (teks subtitle, SFX, thumbnail) + cek visual via stills (`scripts/extract_stills.py`). Revisi di sini hanya mengubah teks rencana (maks 3 putaran).
4. **Manager Pre-Render Sign-Off:** Manager menampilkan rencana (daftar momen + skor, hook, judul) ke user dan menanyakan hal yang ambigu. **Hanya Manager yang bertanya ke user.** Setelah rencana dikunci, baru Editor boleh render.
5. **Editor — Render SEKALI (Finale):** Render 1 batch langsung dengan jump-cut, subtitle dinamis `.ass`, audio *loudnorm* `-14.0 LUFS` bawaan, SFX ringan (`Asset/sfx/`), watermark/outro murni sesuai brief (prioritas `Asset/`), thumbnail hook, dan `caption.txt`.
6. **QA Final Check (1x) & Manager Final Gate:** Audit cepat lewat `qa_manifest.json` + `qa_contact_sheet.jpg`. Kalau lolos, hasil bersih masuk ke `outputs/<slug>/<Folder Klip>/`. Cacat fatal → *emergency re-render* maks 1x untuk klip itu saja; cacat non-fatal dicatat buat klip berikutnya (tidak memicu re-render).

---

## Catatan Struktur Repo

- Skill tinggal di `skills/clip-processor/` (source of truth). Perintah script dari root repo:
  `python skills/clip-processor/scripts/scan_vtt.py`, `python skills/clip-processor/scripts/auto_clipper.py`, dst.
- Habis update skill, jalankan dulu `powershell -ExecutionPolicy Bypass -File scripts\sync-skills.ps1`
  biar salinan di `.agents/skills/` (yang dibaca Antigravity) ikut ke-update.
- `Asset/` (sfx/bgm/fonts), `projects/`, `outputs/` tidak ikut ke-update pas skill diganti.
- Semua path di skill relatif terhadap root repo — tidak ada path absolut ber-drive.
  FFmpeg dicari via env var → `PATH` → `tools/ffmpeg/bin/`; font dicari di `Asset/fonts/`
  dulu, fallback font sistem Windows.
