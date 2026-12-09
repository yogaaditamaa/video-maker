# audio-engine

Shared audio generation code (pola HKA-web/Remotion: `audio-engine/` di root repo).

- `sfx_gen.py` — Generate starter synthesized SFX files ke `Asset/sfx/` (repo-relative,
  jalan dari root repo). Dijalankan sekali saat setup atau saat mau nambah SFX starter:
  ```bash
  python audio-engine/sfx_gen.py
  ```
  File yang sudah ada tidak ditimpa. User bisa replace/tambah file `.mp3` / `.wav`
  sendiri di `Asset/sfx/` kapan saja.

SFX yang dipakai clip-processor saat render diambil dari `Asset/sfx/` (prioritas brief),
bukan dari folder ini.
