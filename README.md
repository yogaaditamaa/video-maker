# Video Maker (`video-maker`)

Repo studio untuk skill-skill video Tamayo — saat ini ada 2 skill: `clip-processor` dan `flat2d-story`.
Struktur repo: skill jadi unit mandiri di `skills/`, kode bersama di root, folder kerja di-ignore git.

> **Render-sekali:** tiap klip di-render HANYA SEKALI (klip finale), setelah rencana teks
> disetujui Manager. Semua revisi terjadi pada rencana (teks), bukan pada render.
> Satu-satunya pengecualian: *emergency re-render* (maks 1x per klip) kalau final check
> menemukan cacat fatal. Lihat `skills/clip-processor/SKILL.md`.

## 1. Prasyarat & Instalasi

- **Python 3.10+**
- **FFmpeg & FFprobe** — dicari urutannya: env var `FFMPEG_BIN`/`FFPROBE_BIN` →
  `PATH` → `tools/ffmpeg/bin/` (repo-relative). Di PC ini ffmpeg sudah ada di PATH
  (via WinGet), jadi tidak perlu setting apa-apa.
- Install dependensi Python:
  ```bash
  pip install -r requirements.txt
  ```
- *(Opsional)* Generate ulang SFX starter:
  ```bash
  python audio-engine/sfx_gen.py
  ```

## 2. Deskripsi Skills

```
skills/
├── clip-processor/   # klip short-form (TikTok, Reels, Shorts)
└── flat2d-story/     # video narasi motion-graphics 2D gelap (topik berat)
```

`clip-processor` — pipeline produksi klip short-form berbasis **Lean 4-Role Pipeline**
(`Analyst -> QA -> Editor -> Manager`) dengan 4 preset style, *jump-cut* otomatis,
subtitle dinamis `.ass`, audio *loudnorm* `-14.0 LUFS`, SFX tren, dan kepatuhan brief.
Analyst memberi **skor viral** ke tiap kandidat momen; QA memverifikasi kutipan di
transkrip dan mengaudit rencana (teks + stills) sebelum render.
Skill baru nantinya tinggal tambah folder sendiri di `skills/` (mis. `skills/nama-skill-baru/`).

`flat2d-story` — pipeline produksi video narasi motion-graphics 2D latar gelap
untuk topik berat / serius (bisnis, sejarah klub, skandal): naskah narasi 10 baris
satu suara (Saos Cocol), caption kata-per-kata (Whisper + naskah), storyboard
8 scene mockup UI + grafik + foto bukti, QA stills dulu, render final SEKALI.
Dibangun dari video "Glazer Bikin MU Puasa Gelar 13 Tahun". Aturan keras: VO
tidak pernah di-duck, TIDAK ADA transisi flash, tiap SFX wajib punya sebab visual.
Lihat `skills/flat2d-story/SKILL.md`.

## 3. Struktur Folder Workspace

Workspace dipisahkan jadi 3 zona — biar core skill tetap
bersih dan hasil video terkumpul di satu tempat:

```
video-maker/
├── skills/              # Source of truth skill (git-tracked)
│   ├── clip-processor/  #   SKILL.md, agents/, presets/, scripts/
│   └── flat2d-story/    #   SKILL.md, agents/, presets/, scripts/, templates/, references/
├── audio-engine/        # Kode audio bersama (sfx_gen.py)
├── scripts/             # Helper bersama: sync-skills.ps1, extract_stills.py
├── Asset/               # Aset bersama (jangan ikut ke-update pas update skill)
│   ├── sfx/             #   6 SFX starter (regenerasi: python audio-engine/sfx_gen.py)
│   ├── bgm/
│   └── fonts/           #   Font repo (Impact, Arial Black, ...); fallback %WINDIR%/Fonts
├── projects/            # Zona kerja per video <slug>/ (git-ignored)
│   └── <slug>/          #   source/ (video mentah) + working/ (analisis, cutsheet, brief, stills, QA)
├── outputs/             # Hasil akhir siap upload <slug>/<Folder Klip>/ (git-ignored)
├── tools/               # (Opsional, git-ignored) ffmpeg lokal di tools/ffmpeg/bin/
├── .agents/             # Salinan skill buat Antigravity, hasil sync (git-ignored)
├── requirements.txt
├── README.md
└── CARA_PAKAI_BRIEF.md
```

**Semua path di repo ini relatif** — tidak ada lagi path absolut ber-drive
(huruf drive + slash) di kode maupun dokumen skill. Path dihitung dari root repo

## 4. Cara Update Skill Tanpa Mengganggu yang Lain

1. **Ganti / edit hanya folder `skills/<nama-skill>/`** — mis. `skills/clip-processor/`.
   Jangan sentuh `Asset/`, `projects/`, `outputs/`, atau skill lain.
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
