# Video Maker (`video-maker`)

Repo studio untuk skill-skill video Tamayo — saat ini baru ada 1 skill: `clip-processor`.
Strukturnya ngikutin pola [HKA-web/Remotion](https://github.com/HKA-web/Remotion):
skill jadi unit mandiri di `skills/`, kode bersama di root, folder kerja di-ignore git.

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
└── clip-processor/   # klip short-form (TikTok, Reels, Shorts)
```

`clip-processor` — pipeline produksi klip short-form berbasis **Lean 4-Role Pipeline**
(`Analyst -> QA -> Editor -> Manager`) dengan 4 preset style, *jump-cut* otomatis,
subtitle dinamis `.ass`, audio *loudnorm* `-14.0 LUFS`, SFX tren, dan kepatuhan brief.
Analyst memberi **skor viral** ke tiap kandidat momen; QA memverifikasi kutipan di
transkrip dan mengaudit rencana (teks + stills) sebelum render.
Skill baru nantinya tinggal tambah folder sendiri di `skills/` (mis. `skills/remotion-animator/`).

## 3. Struktur Folder Workspace

Workspace dipisahkan jadi 3 zona, kayak Remotion repo di atas — biar core skill tetap
bersih dan hasil video terkumpul di satu tempat:

```
video-maker/
├── skills/              # Source of truth skill (git-tracked)
│   └── clip-processor/  #   SKILL.md, agents/, presets/, scripts/
├── audio-engine/        # Kode audio bersama (sfx_gen.py) — pola HKA audio-engine/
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

### Pemetaan ke HKA-web/Remotion

| HKA-web/Remotion | video-maker | Catatan |
| --- | --- | --- |
| `skills/` | `skills/` | Sama persis |
| `scripts/` | `scripts/` | Sama persis (shared helpers) |
| `audio-engine/` | `audio-engine/` | Sama persis (`sfx_gen.py`) |
| `projects/` + `outputs/` | `projects/` + `outputs/` | Sama persis (zona kerja, git-ignored) |
| `src/` (Remotion TS engine) | — | Tidak ada padanan Python; engine clip ada di `skills/clip-processor/scripts/` |
| `package.json` | `requirements.txt` | Padanan Python |
| `remotion.config.ts`, `SCRIPT.md` | — | Khusus Remotion; panduan pakai ada di `CARA_PAKAI_BRIEF.md` |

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
