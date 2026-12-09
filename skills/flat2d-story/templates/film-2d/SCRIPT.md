# SCRIPT.md — Template Naskah Film (salin ke folder tiap film baru)

Isi file ini di Tahap 1-2, dan JANGAN ubah dialog setelah ACC Tahap 2.
Gaya film ini: `agentmorphy-skit` (ganti ke `hai_zyyyy-explainer` kalau
gaya explainer — lihat `projects/contoh-explainer/SCRIPT.md`).

## Judul (pilih 1, sudah ACC)

**Judul:** [Tulis judul final di sini — clickbait tapi JUJUR, maks 60 karakter]
**Gaya:** agentmorphy-skit / hai_zyyyy-explainer (pilih satu)
**Durasi target:** [misal 30-60 detik]
**Karakter:** [nama + sifat + ciri visual singkat per karakter]

## Fakta & Sumber (isi kalau video berisi fakta — explainer / kisah nyata)

| Fakta | Sumber |
|---|---|
| [Fakta 1 yang diklaim di video] | [Sumbernya — buku / dokumen / situs resmi] |

Lelucon harus dari fakta nyata yang sudah diriset. Jangan mengarang fakta lucu.
Untuk skit fiksi murni (tanpa klaim fakta), tabel ini boleh dikosongkan dan
ditulis: "Fiksi — tidak ada klaim fakta."

## Storyline per Scene

| Scene | Beat | Isi video | Angle kamera | Gerakan kamera | Karakter + ekspresi | Latar / properti |
|---|---|---|---|---|---|---|
| S1 | Hook | [apa yang terjadi] | Medium Shot | Static | Ari sombong, Boto datar | Ruang kerja, laptop |
| S2 | Eskalasi | [apa yang terjadi] | Medium Shot | Zoom-in pelan | Ari senang | Laptop, centang |
| S3 | Punchline | [apa yang terjadi] | Close-Up | Freeze + zoom 1,05 | Boto deadpan, Ari kaget | Ruang kerja |

## Naskah Dialog (ElevenLabs-ready)

| ID | Karakter | Ekspresi / Emosi | Intonasi | Teks untuk ElevenLabs |
|---|---|---|---|---|
| L01 | Ari | sombong, santai | pelan, percaya diri | Gue bukan programmer biasa. Gue orang masa depan. |
| L02 | Boto | datar, deadpan | datar, tanpa emosi | Siap, Bos. |
| L03 | Ari | senang, nyuruh | cepat, antusias | Bikinin gue aplikasi sebelum makan siang. |
| L04 | Boto | datar, deadpan | datar, tanpa menoleh | Sudah jadi. Kamu tinggal ngetik tolong dengan percaya diri. |

Aturan: teks ucapan bersih — tanpa arahan panggung, tanpa "(sambil nyender)".
`[jeda]` / `[tertawa]` hanya di kolom Ekspresi. Estimasi durasi: ±150 kata/menit,
tapi durasi final = durasi audio asli (lihat `src/timing.json` setelah
`make-timing.py` dijalankan).

## Voice Map (1 karakter = 1 suara)

| Karakter | Sifat suara | Voice ElevenLabs (nama + voice_id) | Stability | Similarity | Catatan |
|---|---|---|---|---|---|
| Ari | cowok muda santai percaya diri | [isi setelah pilih suara] |  |  |  |
| Boto | datar deadpan | [isi setelah pilih suara] |  |  |  |

## Naskah Siap Voice-Over (bersih — copy-paste ke ElevenLabs / TTS)

Teks polos tanpa label beat, tanpa ekspresi, tanpa bullet. Satu baris per
kalimat yang diucapkan, dengan nama penutur di depan (format ini dipakai
`tts synthesize-script` dan dibaca manusia):

```text
Ari: Gue bukan programmer biasa. Gue orang masa depan.
Boto: Siap, Bos.
Ari: Bikinin gue aplikasi sebelum makan siang.
Boto: Sudah jadi. Kamu tinggal ngetik tolong dengan percaya diri.
```

## Checklist Gate (isi setelah tiap tahap ACC)

- [ ] Tahap 1 — Judul + storyline ACC
- [ ] Tahap 2 — Naskah + voice map ACC
- [ ] Tahap 3 — Audio didengar + karakter ACC, timing.json dari audio asli
- [ ] Tahap 4 — Render selesai, MP4 di `output/`
- [ ] Tahap 5 — QA PASS + LESSONS.md ditulis
