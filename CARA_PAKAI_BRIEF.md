# Panduan Penggunaan Tim AI Clipper (`clip-processor`)

Skill `clip-processor` menggunakan **Lean 4-Role Pipeline (Analyst → QA → Editor → Manager)**
yang cepat (~10–15 menit) dan hemat token (~85% lebih hemat dibanding `/teamwork`).

> [!IMPORTANT]
> **Jangan gunakan `/teamwork` saat meminta clip!**
> `/teamwork` adalah perintah bawaan sistem untuk proyek coding raksasa (memunculkan 25+ agen & cron pemantau). Cukup panggil **`clip-processor`** langsung di chat biasa agar yang bekerja murni Tim 4 Role buatan kita.

---

## Template Copy-Paste untuk Memulai Proyek Clip Baru

Buka chat baru di workspace `D:\PROJECT PRIBADI\video-maker`, lalu tempel format berikut:

```text
Tolong proses brief ini pakai skill clip-processor:
- Target: 5 klip
- Platform: Instagram & YouTube (atau TikTok / keduanya)
- Sumber: pilih otomatis dari stream di brief (atau sebut file di Draft/)

[TEMPEL BRIEF CLIENT DI SINI]
```

---

## Ringkasan Alur Kerja Otomatis (Lean 4-Role)
1. **Akuisisi & Fast Scan:** Unduh asset Drive/YouTube di chat utama, lalu `scripts/scan_vtt.py` menyaring Top kandidat momen dari transkrip tanpa membebani token AI.
2. **Analyst + QA + Manager Pre-Render Sign-Off:** Menentukan kategori konten, preset style (`podcast-clean`, `comedy-punch`, `cinematic-deeptalk`, `split-reaction`), momen anti-nanggung, dan kamus anti-typo sebelum video dirender.
3. **Editor (`auto_clipper.py`):** Render 1 batch langsung dengan jump-cut, subtitle dinamis `.ass`, audio *loudnorm* `-14.0 LUFS` bawaan, SFX ringan (`Asset/sfx/`), watermark/outro murni sesuai brief (prioritas `Asset/`), thumbnail hook, dan `caption.txt`.
4. **QA & Manager Final Gate:** Audit cepat lewat `qa_manifest.json` + `qa_contact_sheet.jpg`, lalu hasil bersih masuk ke `Finish/<Nama-Project>/<Folder Klip>/`.

---

## Catatan Struktur Repo

- Skill tinggal di `skills/clip-processor/` (source of truth). Perintah script dari root repo:
  `python skills/clip-processor/scripts/scan_vtt.py`, `python skills/clip-processor/scripts/auto_clipper.py`, dst.
- Habis update skill, jalankan dulu `powershell -ExecutionPolicy Bypass -File scripts\sync-skills.ps1`
  biar salinan di `.agents/skills/` (yang dibaca Antigravity) ikut ke-update.
- `Asset/` (sfx/bgm/fonts), `Draft/`, `Working/`, `Finish/` tidak ikut ke-update pas skill diganti.
