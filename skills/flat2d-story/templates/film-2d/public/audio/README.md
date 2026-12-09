# public/audio — Audio per baris dialog

Isi folder ini dengan SATU file MP3 per baris dialog, sesuai `timing-input.json`:

- `L01.mp3` — baris pertama (lihat kolom `id` di timing-input.json)
- `L02.mp3`, `L03.mp3`, dst.

## Dari mana audionya

- **ElevenLabs (utama):** AI generate langsung per baris kalau akun ElevenLabs
  sudah terhubung. Kalau belum terhubung, AI BERHENTI di Tahap 3 dan memberi
  tabel teks + suara untuk di-generate manual di dashboard ElevenLabs.
  Jangan pura-pura sudah generate.
- **TTS internal VM (fallback, sudah terbukti):** `/opt/hatch/bin/tts`
  `--text "..." --language id --voice <voice-id> --output L01.mp3`.
  Suara yang dipakai di video contoh: Tamayo `avocado_v2:MAI_03`,
  Claude `avocado_v2:NoSugar`, Investor `avocado_v2:magnus`.
- **Rekaman sendiri:** boleh, asal satu file per baris dan format MP3.

## Setelah audio terisi

Jalankan dari folder project film:

```bash
python3 <path-ke-skill>/scripts/make-timing.py \
  --input src/timing-input.json --audio-dir public/audio --out src/timing.json
```

Script itu membaca durasi ASLI tiap MP3 dengan ffprobe dan menulis
`src/timing.json`. Jangan tulis timing.json manual — durasi TTS Indonesia
lebih lambat dari perkiraan naskah (contoh nyata: naskah 55 detik jadi
93,5 detik), jadi tebak-tebakan durasi pasti meleset.

Folder ini sengaja kosong di template — file MP3 tidak ikut masuk skill.
