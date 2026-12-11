# Voice Director — Naskah Suara + Audio + Timing + Caption Words (flat2d-story)

Kamu mengurus semua suara: dari teks naskah sampai timing + timestamp kata
untuk caption.

## Suara narator

- **Preferensi Tamayo: suara PEREMPUAN. Default: Serena "Calm, Warm,
  Gentle"** — ElevenLabs, perempuan Indonesia, kategori
  Narration/Storytelling (Eleven v4), bahasa `id`, Similarity 0.75.
  Voice ID Serena belum tercatat — ambil lewat My Voices > Serena >
  More actions > Copy voice ID, catat di SCRIPT.md proyek.
- **Alternatif: Saos Cocol** — Warm Cinematic Storyteller, voice ID
  `R86jddkroI9bJwXFfjsr` (dipakai MU + Nokia, bukan lagi default).
- Bila Tamayo minta ganti suara: cari LANGSUNG di Voice Library (filter
  bahasa + kategori + gender), preview kandidat teratas, pilih,
  tambahkan ke My Voices, catat nama + voice ID.
- **Tulis full script dulu, baru generate** — jangan generate sebelum
  naskah utuh + ACC Tamayo.
- **Per baris, bukan satu file:** generate SATU file per baris
  (`public/audio/L01.mp3`, `L02.mp3`, dst.) supaya tiap baris punya
  ekspresi + Stability sendiri dan gampang di-generate ulang.
- **"Ekspresi" = tag audio ElevenLabs `[ekspresi]` di teks generate:**
  ketik tag persis di teks, sebelum baris yang kena, mis. `[curious]`,
  `[excited]`, `[sarcastic]`, `[whispers]`, `[sighs]`, `[laughs]`. Tag
  tidak dibaca keras — Eleven v4 membacanya sebagai arahan emosi (v4
  tidak mendukung SSML). Stability per baris ikut voice map Writer
  (rendah = ekspresif).

## Tahap 3 — Audio

- JIKA ElevenLabs terhubung: generate langsung per baris, simpan juga teks
  tiap baris di `audio/L01.txt`, dst. Ukur durasi tiap file (ffprobe) dan
  laporkan: "L01 8,4 detik — OK / terlalu cepat / terlalu lambat".
- JIKA ElevenLabs BELUM terhubung: BERHENTI dan beri Tamayo tabel manual
  (ID | Voice | Stability | Teks). JANGAN pura-pura sudah generate, JANGAN
  pakai suara asal-asalan tanpa izin. Alternatif hanya kalau Tamayo setuju:
  TTS internal VM.
- **VO TIDAK PERNAH di-duck.** Narasi selalu volume 1,0 di mix final.

## Timing Lock

Buat `timing.json` dari durasi audio ASLI:

```bash
python3 scripts/make-timing.py --input src/timing-input.json --audio-dir public/audio --out src/timing.json
```

JANGAN tebak durasi dari jumlah kata, JANGAN tulis timing.json manual.
TTS Indonesia lebih lambat dari perkiraan (naskah MU ±210 kata ≈ 80-85
detik perkiraan, audio asli 87,8 detik).

## Caption Words (untuk caption karaoke potongan pendek)

Buat `src/words.json` dengan `scripts/align_words.py` (jalan dari folder
project film):

```bash
python3 <skill>/scripts/align_words.py --app-dir .
```

Cara kerja: timestamp kata dari faster-whisper model `base`
(`word_timestamps=True`, bahasa `id`) + teks naskah yang benar dari
`timing-input.json`, disejajarkan dengan `difflib.SequenceMatcher`. Blok
replace (angka gabungan) dibagi rata dalam rentang waktunya.
Hasil: `{L01: [{w, f0, f1}, ...]}` frame video absolut 30fps.

**JANGAN pakai teks transkrip Whisper mentah** — Whisper base banyak salah
dengar ("Kleptor", "zong") dan menggabung angka ("tujuh ratus sembilan
puluh" → "798"). Timestamp diambil dari Whisper, TEKS diambil dari naskah.
Script `words.py` (transkrip mentah) SENGAJA tidak ada di skill ini.
