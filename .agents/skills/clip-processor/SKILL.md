---
name: clip-processor
description: >-
  Orkestrator Tim AI Clipper 4 Role (Analyst, QA, Editor, Manager) untuk memproses
  brief client menjadi klip short-form viral (TikTok, IG Reels, YT Shorts) dengan
  pipeline hemat token (Lean 4-Role Pipeline), deteksi kategori konten & 4 preset style
  otomatis, pemadatan video (jump-cut), auto-subtitle dinamis (.ass), loudnorm -14 LUFS
  bawaan, SFX tren, watermark murni sesuai brief (prioritas Asset/), serta audit berjenjang
  QA & Manager.
---

# Clip Processor — Lean 4-Role Production Team

Skill ini menggerakkan **Tim AI Clipper (4 Role Spesialis)** secara hemat token (~10–15 menit, **tanpa `/teamwork`**) setiap kali user mengirimkan brief client (teks chat, file, link YouTube, atau Google Drive).

> [!IMPORTANT]
> **Aturan Hemat Token (Lean Mode):**
> 1. **Jangan gunakan `/teamwork`**, jangan buat cron pemantau, dan jangan membuat suite test baru — semua engine & verifier sudah siap di `scripts/`.
> 2. **Akuisisi eksternal (`gdrive`, `yt-dlp`) wajib di chat utama** (bukan di background subagent agar tidak timeout prompt izin).
> 3. **Dilarang membaca file `.vtt` penuh (>100 KB) ke context AI.** Gunakan `scripts/scan_vtt.py` untuk mencari Top 8–10 momen kandidat dan `--slice-vtt` untuk membaca potongan 2–3 menit saja.

## Tim 4 Role (Playbook Tersimpan)
1. **Analyst** ([agents/analyst.md](./agents/analyst.md)) — Riset tren sosmed ringkas, klasifikasi kategori video (*Gaming / Podcast / Deep Talk / Comedy / Debat / Brand*), rekomendasi preset style & aturan brief.
2. **QA** ([agents/qa.md](./agents/qa.md)) — Dua fase:
   - *Pre-Production:* Saring referensi Analyst, cek transkrip (`transcribe.py` + `scan_vtt.py --slice-vtt`), tentukan momen clip & buat `02_qa_cutsheet.json` + `brief_production.json` (konteks utuh, anti-nanggung, daftar anti-typo, arahan SFX).
   - *Post-Production:* Audit hasil Editor cukup lewat `qa_manifest.json` + `qa_contact_sheet.jpg` (dan file `.ass` bila perlu) untuk typo, timing meleset, potongan nanggung, kecocokan SFX, UI Safe Zone, & kepatuhan brief.
3. **Editor** ([agents/editor.md](./agents/editor.md)) — Eksekusi editing teknis (`scripts/auto_clipper.py`), jump-cut padat, preset style + **auto-subtitle dinamis (`.ass`)** + **loudnorm `-14.0 LUFS` bawaan sejak Render 1** + SFX (`Asset/sfx/`) + watermark brief + outro wajib (jika diminta) + thumbnail hook + `caption.txt` + paket inspeksi QA.
4. **Manager** ([agents/manager.md](./agents/manager.md)) — Mengelola proyek, melakukan **Pre-Render Sign-Off** (persetujuan konsep/hook teks sebelum render video), dan **Final Viewer Gate** dengan kacamata penonton biasa (*fresh eyes*).

---

## Alur Kerja Baku (Lean 4-Role Pipeline)

### Tahap 0 — Akuisisi & Fast Scan (Chat Utama, 0 Token Subagent)
1. Baca brief client. Cek folder `Asset/` dulu untuk watermark/asset yang diminta brief:
   - **Purely dari brief:** Tanpa permintaan watermark di brief → bersih tanpa watermark.
   - Jika sudah ada di `Asset/`, langsung pakai. Jika berupa link Drive baru (`gdrive readonly ls` / `download`), unduh ke `Asset/`.
   - Jika brief melampirkan video panduan penempatan watermark (YT Shorts), unduh & cek frame + transkripnya sekali saja.
2. Untuk sumber YouTube panjang: unduh **hanya `.info.json` + `.id.vtt`** dulu (`yt-dlp --skip-download --write-info-json --write-auto-subs --sub-langs id`), lalu jalankan:
   `python .agents/skills/clip-processor/scripts/scan_vtt.py --dir Draft/<Project> --top 10 --window 90`
   Setelah kandidat dipilih, unduh hanya segmen 2–3 menit terpilih dengan `yt-dlp --download-sections`.

### Tahap 1 — Pre-Production (Analyst → QA → Manager Pre-Render Sign-Off)
1. **Analyst:** Klasifikasikan video, pilih preset dari [presets/styles.json](./presets/styles.json), tentukan **durasi optimal platform** (jika brief tidak membatasi, Analyst/Manager berhak menentukan durasi terbaik, misal ~60 detik untuk Shorts/Reels/TikTok atau lebih panjang untuk story arc penuh), dan rangkum aturan brief → `Working/<Project>/01_analysis.json`.
2. **QA (Pre-Production — Whole-Video Story Arc):**
   - **Wajib merangkai Story Arc utuh (Multi-Beat Compilation):** Jangan hanya mengambil 1 potongan tunggal jika ceritanya terbentang di beberapa bagian video. Lacak **keseluruhan video** (tanpa batas mundur/maju berapa menit) untuk mengumpulkan semua beat yang masih satu tema (misal: *Awal Bintang 1 → Kerusuhan/Baku Tembak → Bintang 4 → Lolos/Masuk Portal → Kejadian di dalam Portal*).
   - Jalankan `transcribe.py` pada segmen-segmen terpilih, silangkan dengan `scan_vtt.py --slice-vtt` untuk membersihkan salah dengar/slang streamer (anti-halusinasi Whisper), lalu susun `02_qa_cutsheet.json` + `brief_production.json` dengan `segments: [{"start": ..., "end": ...}, ...]` yang padat, `target_lufs: -14.0`, watermark/outro sesuai brief, dan SFX/transisi yang bikin betah nonton.
3. **Manager (Pre-Render Sign-Off):** Review singkat pilihan momen, alur cerita (Setup → Eskalasi → Klimaks → Resolusi), judul hook, dan kesesuaian brief dalam bentuk teks *sebelum* Editor merender MP4 (mencegah render ulang yang boros).

### Tahap 2 — Eksekusi Editor (Script-First)
Jalankan 1 perintah batch langsung (atau lewat subagent ringan `Model: "flash"`):
`python .agents/skills/clip-processor/scripts/auto_clipper.py --brief Working/<Project>/brief_production.json`
*(Secara default sudah memakai `target_lufs: -14.0`, auto-subtitle `.ass`, SFX, watermark/outro brief, thumbnail, caption, dan `inspect_pack.py`.)*

### Tahap 3 — Audit Single-Pass & Promosi (QA → Manager → `Finish/`)
1. **QA (Post-Production):** Periksa `qa_manifest.json` + `qa_contact_sheet.jpg` per klip.
2. **Manager (Final Viewer Gate):** Tinjau dari sudut pandang penonton biasa ([agents/manager.md](./agents/manager.md)).
   - Jika ada klip yang kurang pas → kembalikan **hanya klip yang ditolak** melalui jalur ketat `Manager -> QA -> Editor -> QA -> Manager` (jangan merender/mengaudit ulang klip yang sudah `APPROVED`). Maksimal 3 putaran revisi.
3. **Promosi ke `Finish/`:** Salin 3 file bersih final per klip ke `Finish/<Nama-Project>/<Folder Klip>/`:
   - `<JUDUL KLIP>.mp4`
   - `thumbnail.jpg`
   - `caption.txt` — **Standar Wajib Clickbait (Judul maks 100 karakter termasuk hashtag):**
     ```text
     JUDUL CLICKBAIT + HASHTAG (TOTAL <= 100 KARAKTER)

     DESKRIPSI CLICKBAIT + HASHTAG
     ```

---

## 4 Preset Style Tersedia ([presets/styles.json](./presets/styles.json))
- `podcast-clean`: Podcast multi-orang / talkshow / brand collab (produk di meja tetap terlihat, kanvas blur + Top Title Bar + subtitle dinamis kuning).
- `comedy-punch`: Gaming / livestream / roasting / momen ngakak (jump-cut padat, hook 3 detik kuning-putih, subtitle dinamis hijau neon, SFX komedi; matikan `color_grade`/`allow_punch_zoom` jika brief melarang efek/filter).
- `cinematic-deeptalk`: Deep talk / motivasi / tips serius (slow zoom-in halus, tone moody, opsional BGM tipis dari `Asset/bgm/`, subtitle rapi elegan).
- `split-reaction`: Podcast 2 orang / debat (split-screen atas-bawah 50:50 + subtitle tepat di garis tengah).

## Scripts Pendukung
- [scripts/scan_vtt.py](./scripts/scan_vtt.py) — Scanner cepat `.vtt` & `.info.json` heatmap (0 token LLM) + `--slice-vtt` untuk membaca potongan 2–3 menit.
- [scripts/transcribe.py](./scripts/transcribe.py) — Auto-transcribe audio ke word-level JSON + SRT (`faster-whisper` lokal).
- [scripts/subtitle_builder.py](./scripts/subtitle_builder.py) — Generator subtitle dinamis `.ass` dengan active-word/keyword highlight & Safe Zone.
- [scripts/auto_clipper.py](./scripts/auto_clipper.py) — Engine render multi-segment jump-cut, 4 preset, loudnorm `-14.0 LUFS` bawaan, subtitle, SFX/BGM, watermark/outro brief, thumbnail, caption.
- [scripts/inspect_pack.py](./scripts/inspect_pack.py) — Pembuat `qa_contact_sheet.jpg` & `qa_manifest.json` untuk audit QA & Manager.
- [scripts/generate_starter_sfx.py](./scripts/generate_starter_sfx.py) — Generator paket SFX dasar di `Asset/sfx/`.
