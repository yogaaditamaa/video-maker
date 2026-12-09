---
name: clip-processor
description: >-
  Orkestrator Tim AI Clipper 4 Role (Analyst, QA, Editor, Manager) untuk memproses
  brief client menjadi klip short-form viral (TikTok, IG Reels, YT Shorts) dengan
  pipeline hemat token (Lean 4-Role Pipeline), deteksi kategori konten & 4 preset style
  otomatis, pemadatan video (jump-cut), auto-subtitle dinamis (.ass), loudnorm -14 LUFS
  bawaan, SFX tren, watermark murni sesuai brief (prioritas Asset/), serta audit berjenjang
  QA & Manager. Render hanya SEKALI per klip (klip finale) setelah rencana teks disetujui.
---

# Clip Processor — Lean 4-Role Production Team

Skill ini menggerakkan **Tim AI Clipper (4 Role Spesialis)** secara hemat token (~10–15 menit, **tanpa `/teamwork`**) setiap kali user mengirimkan brief client (teks chat, file, link YouTube, atau Google Drive).

> [!IMPORTANT]
> **Aturan Hemat Token & Render-Sekali (Lean Mode):**
> 1. **Jangan gunakan `/teamwork`**, jangan buat cron pemantau, dan jangan membuat suite test baru — semua engine & verifier sudah siap di `scripts/`.
> 2. **Akuisisi eksternal (`gdrive`, `yt-dlp`) wajib di chat utama** (bukan di background subagent agar tidak timeout prompt izin).
> 3. **Dilarang membaca file `.vtt` penuh (>100 KB) ke context AI.** Gunakan `scripts/scan_vtt.py` untuk mencari Top 8–10 momen kandidat dan `--slice-vtt` untuk membaca potongan 2–3 menit saja.
> 4. **RENDER HANYA SEKALI per klip — yaitu klip finale.** Dilarang render draft / render tes / render "buat dicek QA" sebelum rencana disetujui. Semua revisi terjadi pada **RENCANA (teks)**, bukan pada render. Satu-satunya pengecualian: *emergency re-render* (maks 1x per klip) kalau final check menemukan cacat fatal pada hasil render.
> 5. **Hanya Manager yang bertanya ke user.** Analyst, QA, dan Editor tidak bertanya — mereka memutuskan sendiri pakai aturan yang ada. Kalau ada yang ambigu, mereka tulis asumsinya di dokumen rencana dan Manager yang menanyakannya ke user saat sign-off.

## Tim 4 Role (Playbook Tersimpan)
1. **Analyst** ([agents/analyst.md](./agents/analyst.md)) — Riset tren sosmed ringkas, klasifikasi kategori video (*Gaming / Podcast / Deep Talk / Comedy / Debat / Brand*), rekomendasi preset style & aturan brief, dan **skor viral tiap kandidat momen** sebelum dipilih.
2. **QA** ([agents/qa.md](./agents/qa.md)) — Dua fase:
   - *Pre-Production (GATE UTAMA):* Saring referensi Analyst, verifikasi kutipan momen benar ada di transkrip (`transcribe.py` + `scan_vtt.py --slice-vtt`), tentukan momen clip & buat `02_qa_cutsheet.json` + `brief_production.json` (konteks utuh, anti-nanggung, daftar anti-typo, arahan SFX), lalu **audit rencana (teks)** + cek visual via stills (`scripts/extract_stills.py`) — tanpa render video.
   - *Post-Production (Final Check, 1x):* Audit SATU hasil render Editor cukup lewat `qa_manifest.json` + `qa_contact_sheet.jpg` (dan file `.ass` bila perlu) untuk typo, timing meleset, potongan nanggung, kecocokan SFX, UI Safe Zone, & kepatuhan brief.
3. **Editor** ([agents/editor.md](./agents/editor.md)) — Eksekusi editing teknis (`scripts/auto_clipper.py`), jump-cut padat, preset style + **auto-subtitle dinamis (`.ass`)** + **loudnorm `-14.0 LUFS` bawaan** + SFX (`Asset/sfx/`) + watermark brief + outro wajib (jika diminta) + thumbnail hook + `caption.txt` + paket inspeksi QA. **Render hanya sekali, setelah Manager sign-off.**
4. **Manager** ([agents/manager.md](./agents/manager.md)) — Mengelola proyek, **satu-satunya yang berkomunikasi dengan user**, melakukan **Pre-Render Sign-Off** (persetujuan rencana teks: daftar momen, hook, judul — ditanyakan ke user kalau ada yang ambigu), dan **Final Viewer Gate** dengan kacamata penonton biasa (*fresh eyes*).

---

## Alur Kerja Baku (Lean 4-Role Pipeline, Render-Sekali)

### Tahap 0 — Akuisisi & Fast Scan (Chat Utama, 0 Token Subagent)
1. Baca brief client. Cek folder `Asset/` dulu untuk watermark/asset yang diminta brief:
   - **Purely dari brief:** Tanpa permintaan watermark di brief → bersih tanpa watermark.
   - Jika sudah ada di `Asset/`, langsung pakai. Jika berupa link Drive baru (`gdrive readonly ls` / `download`), unduh ke `Asset/`.
   - Jika brief melampirkan video panduan penempatan watermark (YT Shorts), unduh & cek frame + transkripnya sekali saja.
2. Untuk sumber YouTube panjang: unduh **hanya `.info.json` + `.id.vtt`** dulu (`yt-dlp --skip-download --write-info-json --write-auto-subs --sub-langs id`), lalu jalankan:
   `python skills/clip-processor/scripts/scan_vtt.py --dir projects/<slug>/source --top 10 --window 90`
   Setelah kandidat dipilih, unduh hanya segmen 2–3 menit terpilih dengan `yt-dlp --download-sections` (untuk verifikasi transkrip, bukan untuk render).

### Tahap 1 — Pre-Production (Analyst → QA → Manager Pre-Render Sign-Off)
1. **Analyst:** Klasifikasikan video, pilih preset dari [presets/styles.json](./presets/styles.json), tentukan **durasi optimal platform** (jika brief tidak membatasi, Analyst/Manager berhak menentukan durasi terbaik, misal ~60 detik untuk Shorts/Reels/TikTok atau lebih panjang untuk story arc penuh), **beri skor viral 1–10 ke tiap kandidat momen** (hook, kejelasan punchline, kecocokan story arc, kecocokan tren) dan rangkum aturan brief → `projects/<slug>/working/01_analysis.json`. Hanya kandidat skor tertinggi yang diteruskan ke QA.
2. **QA (Pre-Production — Whole-Video Story Arc + Plan Gate):**
   - **Wajib merangkai Story Arc utuh (Multi-Beat Compilation):** Jangan hanya mengambil 1 potongan tunggal jika ceritanya terbentang di beberapa bagian video. Lacak **keseluruhan video** (tanpa batas mundur/maju berapa menit) untuk mengumpulkan semua beat yang masih satu tema (misal: *Awal Bintang 1 → Kerusuhan/Baku Tembak → Bintang 4 → Lolos/Masuk Portal → Kejadian di dalam Portal*).
   - **Verifikasi kutipan:** Setiap momen yang dipilih WAJIB terbukti ada di transkrip — silangkan `scan_vtt.py --slice-vtt` dengan `transcribe.py` pada segmen 2–3 menitnya. Kalau kalimat/judul yang direncanakan tidak ada di transkrip, momen itu GUGUR atau judulnya diperbaiki.
   - Jalankan `transcribe.py` pada segmen-segmen terpilih untuk membersihkan salah dengar/slang streamer (anti-halusinasi Whisper), lalu susun `02_qa_cutsheet.json` + `brief_production.json` dengan `segments: [{"start": ..., "end": ...}, ...]` yang padat, `target_lufs: -14.0`, watermark/outro sesuai brief, dan SFX/transisi yang bikin betah nonton.
   - **Audit rencana (tanpa render):** Periksa teks subtitle (typo, panjang chunk 2–4 kata, keyword highlight), arahan SFX, konsep thumbnail, dan kepatuhan brief dari dokumen rencana. Cek visual via stills: `python scripts/extract_stills.py --video <source> --timestamps <hook,punchline,...> --out projects/<slug>/working/stills/` — pastikan wajah/produk terlihat, tidak ada frame hitam, dan komposisi aman dari UI Safe Zone. Hasil audit rencana → `03_plan_review.md` (PASS / REVISI RENCANA).
   - Revisi di tahap ini **hanya mengubah teks rencana** (maks 3 putaran) — tidak ada render.
3. **Manager (Pre-Render Sign-Off — Satu-Satunya yang Bertanya):** Tampilkan rencana ke user dalam bentuk teks (daftar momen + skor, hook, judul, durasi, preset) dan **tanyakan hal yang ambigu** (misal momen mana yang dimaksud, judul mana yang dipilih). Setelah user setuju, rencana DIKUNCI — baru Editor boleh render.

### Tahap 2 — Eksekusi Editor, Render SEKALI (Script-First)
Jalankan 1 perintah batch langsung (atau lewat subagent ringan `Model: "flash"`):
`python skills/clip-processor/scripts/auto_clipper.py --brief projects/<slug>/working/brief_production.json`
*(Secara default sudah memakai `target_lufs: -14.0`, auto-subtitle `.ass`, SFX, watermark/outro brief, thumbnail, caption, dan `inspect_pack.py`.)*
**Tidak ada render draft, render tes, atau render ulang di tahap ini.** Satu klip = satu render (finale).

### Tahap 3 — Final Check Sekali & Promosi (QA → Manager → `outputs/`)
1. **QA (Post-Production, Final Check 1x):** Periksa `qa_manifest.json` + `qa_contact_sheet.jpg` per klip.
   - Jika **LOLOS** → `PASS TO MANAGER`.
   - Jika ada **cacat fatal** (subtitle ke-burn typo padahal teks sudah dicek, frame hitam, crop meleset, audio pecah) → **EMERGENCY RE-RENDER, maks 1x per klip** (hanya klip yang gagal, dengan tiket perbaikan spesifik). Setelah itu cek ulang sekali. Kalau masih gagal → serahkan ke Manager untuk dilaporkan ke user.
   - Cacat non-fatal (misal SFX kurang pas tapi tidak merusak) TIDAK memicu re-render — dicatat sebagai pelajaran untuk klip berikutnya.
2. **Manager (Final Viewer Gate):** Tinjau dari sudut pandang penonton biasa ([agents/manager.md](./agents/manager.md)).
   - Jika ada klip yang kurang pas → kembalikan **hanya klip yang ditolak** ke jalur ketat `Manager -> QA -> Editor -> QA -> Manager` — tapi perbaikannya sedapat mungkin di level rencana/teks; render ulang hanya via jalur emergency di atas. Jangan merender/mengaudit ulang klip yang sudah `APPROVED`. Maksimal 3 putaran revisi rencana.
3. **Promosi ke `outputs/`:** Salin 3 file bersih final per klip ke `outputs/<slug>/<Folder Klip>/`:
   - `<JUDUL KLIP>.mp4`
   - `thumbnail.jpg`
   - `caption.txt` — **Standar Wajib Clickbait (Judul maks 100 karakter termasuk hashtag):**
     ```text
     JUDUL CLICKBAIT + HASHTAG (TOTAL <= 100 KARAKTER)

     DESKRIPSI CLICKBAIT + HASHTAG
     ```

---

## Zona Kerja (HKA-style)
- `projects/<slug>/source/` — Video sumber mentah (git-ignored).
- `projects/<slug>/working/` — Area kerja: `01_analysis.json`, `02_qa_cutsheet.json`, `brief_production.json`, `03_plan_review.md`, paket inspeksi QA, stills (git-ignored).
- `outputs/<slug>/` — Hasil akhir siap upload (git-ignored).
- `Asset/` — Aset bersama: `sfx/`, `bgm/`, `fonts/` (watermark/outro per campaign tersimpan di sini saat memproses brief).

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
- [scripts/extract_stills.py](../../scripts/extract_stills.py) — Ekstrak frame stills dari video sumber di timestamp kunci (hook, punchline) untuk cek visual QA tanpa render video.
- [audio-engine/sfx_gen.py](../../audio-engine/sfx_gen.py) — Generator paket SFX dasar di `Asset/sfx/`.
