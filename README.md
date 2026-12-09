# Video Maker (`video-maker`)

Repo studio untuk skill-skill video Tamayo — saat ini baru ada 1 skill: `clip-processor`.
Strukturnya ngikutin pola [HKA-web/Remotion](https://github.com/HKA-web/Remotion):
skill jadi unit mandiri di `skills/`, aset bersama di root, folder kerja di-ignore git.

## 1. Prasyarat & Instalasi

- **Python 3.10+**
- **FFmpeg & FFprobe** (pastikan ada di `PATH` sistem, atau set environment variable
  `FFMPEG_BIN` dan `FFPROBE_BIN`).
- Install dependensi Python:
  ```bash
  pip install -r requirements.txt
  ```
- *(Opsional)* Jika ingin memutar ulang atau menambah SFX starter:
  ```bash
  python skills/clip-processor/scripts/generate_starter_sfx.py
  ```

## 2. Deskripsi Skills

```
skills/
└── clip-processor/   # klip short-form (TikTok, Reels, Shorts)
```

`clip-processor` — pipeline produksi klip short-form berbasis **Lean 4-Role Pipeline**
(`Analyst -> QA -> Editor -> Manager`) dengan 4 preset style, *jump-cut* otomatis,
subtitle dinamis `.ass`, audio *loudnorm* `-14.0 LUFS`, SFX tren, dan kepatuhan brief.
Skill baru nantinya tinggal tambah folder sendiri di `skills/` (mis. `skills/remotion-animator/`).

## 3. Struktur Folder Workspace

Workspace dipisahkan jadi 3 zona, kayak Remotion repo di atas — biar core skill tetap
bersih dan hasil video terkumpul di satu tempat:

```
video-maker/
├── skills/              # Source of truth skill (git-tracked)
│   └── clip-processor/  #   SKILL.md, agents/, presets/, scripts/
├── Asset/               # Aset bersama (jangan ikut ke-update pas update skill)
│   ├── sfx/             #   6 SFX starter
│   ├── bgm/
│   └── fonts/
├── scripts/             # Helper bersama (mis. sync-skills.ps1)
├── Draft/               # Video sumber mentah (git-ignored)
├── Working/             # Area kerja sementara & paket inspeksi QA (git-ignored)
├── Finish/              # Hasil akhir siap upload (git-ignored)
├── .agents/             # Salinan skill buat Antigravity, hasil sync (git-ignored)
├── requirements.txt
├── README.md
└── CARA_PAKAI_BRIEF.md
```

## 4. Cara Update Skill Tanpa Mengganggu yang Lain

1. **Ganti / edit hanya folder `skills/<nama-skill>/`** — mis. `skills/clip-processor/`.
   Jangan sentuh `Asset/`, `Draft/`, `Working/`, `Finish/`, atau skill lain.
2. Sync ke Antigravity (dari root repo):
   ```powershell
   powershell -ExecutionPolicy Bypass -File scripts\sync-skills.ps1
   ```
   Script ini nyalin `skills/` ke `.agents/skills/` (yang dibaca Antigravity).
   **Jangan edit file di `.agents/` langsung** — isinya ketimpa tiap sync.
3. Cek `git status` — yang berubah cuma folder skill itu.
4. Commit + push seperti biasa.

## 5. Cara Pakai di Antigravity

Buka folder repo ini di Antigravity, lalu tempel brief client langsung di chat
(lihat template di `CARA_PAKAI_BRIEF.md`). **Jangan gunakan `/teamwork`** agar tetap
hemat token dan berjalan langsung lewat `clip-processor`.
