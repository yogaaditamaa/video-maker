# AI Clipping Studio (`clip-processor`)

Skill Antigravity & pipeline produksi klip short-form (TikTok, Instagram Reels, YouTube Shorts) berbasis **Lean 4-Role Pipeline** (`Analyst -> QA -> Editor -> Manager`) dengan dukungan 4 preset style, *jump-cut* otomatis, subtitle dinamis `.ass`, audio *loudnorm* `-14.0 LUFS`, SFX tren, dan kepatuhan brief.

## Prasyarat di Device Baru
1. **Python 3.10+**
2. **FFmpeg & FFprobe** (pastikan ada di `PATH` sistem, atau set environment variable `FFMPEG_BIN` dan `FFPROBE_BIN`).
3. Install dependensi Python:
   ```bash
   pip install -r requirements.txt
   ```
4. *(Opsional)* Jika ingin memutar ulang atau menambah SFX starter:
   ```bash
   python .agents/skills/clip-processor/scripts/generate_starter_sfx.py
   ```

## Struktur Folder
- `.agents/skills/clip-processor/` — Skill utama, playbook 4 role (`agents/`), 4 preset (`presets/styles.json`), dan script Python (`scripts/`).
- `Asset/` — Folder aset lokal (`Asset/sfx/` berisi 6 SFX starter; watermark/outro per campaign otomatis disimpan di sini saat memproses brief).
- `Draft/` — Video sumber mentah (diabaikan Git).
- `Working/` — Area kerja sementara & paket inspeksi QA (diabaikan Git).
- `Finish/` — Hasil akhir siap upload (diabaikan Git).

## Cara Pakai di Antigravity
Buka folder repo ini di Antigravity, lalu tempel brief client langsung di chat (lihat template di `CARA_PAKAI_BRIEF.md`). **Jangan gunakan `/teamwork`** agar tetap hemat token dan berjalan langsung lewat `clip-processor`.
