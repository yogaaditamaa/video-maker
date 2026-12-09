# Glazer Bikin MU Puasa Gelar 13 Tahun — REBUILD gaya hamdadi

Gaya: `hamdadi-dark-motion` (ala @hamdadi.ngoprek — motion graphics 2D flat,
latar GELAP, pil kuning STEP, caption kata-per-kata highlight merah-marun,
mockup UI digambar, kursor putih). Rebuild dari v1 diorama
(`projects/mu-glazer/`, 8 Des 2026) atas ACC Tamayo — naskah, angka, audio,
dan foto SAMA, yang berubah hanya visualnya. Detail gaya:
`references/hamdadi-dark-motion.md`, komponen: `app/src/hamdadi.tsx`.
Format: 1080x1920, 30fps. Narator: 1 suara — Saos Cocol (ElevenLabs, VO tetap Tamayo).
Judul ACC Tamayo 8 Des 2026. Angle: bobroknya Glazer → puasa gelar → terpuruk tahun ke tahun.
Visual: tiap scene 3-6 visual beat (counter animasi, kartu, grafik batang,
foto bukti, stempel, kursor klik) yang muncul berurutan mengikuti narasi —
bukan satu mockup + teks saja (permintaan Tamayo 8 Des 2026).
Caption kata-per-kata di bawah dari `app/src/words.json` (timestamp Whisper
+ teks naskah — JANGAN pakai transkrip Whisper mentah).

## Angka kunci (dicek dari sumber sebelum naskah — jangan ubah tanpa cek ulang)

- Beli 2005: **£790 jt** (Glazer, leveraged buyout — sebagian besar pinjaman, utang ditempel ke klub)
- Utang yang dibebankan ke klub: **~£600 jt** (awal; sempat memuncak ~£700 jt+)
- Bunga pinjaman PIK: **14,25%** per tahun
- Bunga total dibayar klub 2005–2025: **> £1 M** (hitungan Kieran Maguire dari laporan keuangan klub)
- Dividen ke pemegang saham: **£166 jt** (Swiss Ramble 2005–2023); United satu-satunya klub Premier League yang bayar dividen rutin
- Gelar liga terakhir: **2013** (era Ferguson berakhir) → 13 musim puasa gelar liga (2013–14 s.d. 2025–26)
- Manajer permanen pasca-Ferguson: **8 orang**
- Belanja pemain (gross) pasca-Ferguson: **£1,275 M**
- Stadion: tanpa renovasi besar sejak **2006**; atap bocor
- Ratcliffe/INEOS: Feb 2024, beli **25%** ($1,3 M + $300 jt injeksi), pegang urusan sepak bola; Glazer tetap pemilik mayoritas

## Naskah per baris (narasi, 1 suara — FULL SCRIPT dengan ekspresi)

Teks diucapkan bersih (tanpa arahan panggung di dalam teks). Ekspresi &
intonasi adalah arahan buat suara Saos Cocol saat generate — bukan teks
yang dibaca. Stability per baris diatur di ElevenLabs (Similarity tetap 0.75).

| ID | Ekspresi / Emosi | Intonasi | Teks untuk ElevenLabs |
| L01 | Penasaran, menohok, hook | Naik di "Salah siapa?" — jeda sebelum pertanyaan | Manchester United — klub tersukses Inggris. Tapi sudah tiga belas tahun nggak juara liga. Salah siapa? |
| L02 | Datar, faktual, sinis tipis | Tenang, tekan di "keluarga Glazer" | Jawabannya: keluarga Glazer. Tahun dua ribu lima, mereka beli United seharga tujuh ratus sembilan puluh juta pound. |
| L03 | Menjelaskan trik, nada "ketahuan" | Pelan, tekan di "ditempel ke klubnya sendiri" | Triknya begini — sebagian besar uang belinya itu pinjaman. Dan utangnya ditempel ke klubnya sendiri. |
| L04 | Geram terkendali, ironis | Tekan di "United yang bayar cicilan buat dibeli" | Jadi United yang bayar cicilan buat dibeli. Bunga pinjamannya empat belas koma dua lima persen — utangnya membengkak sampai ratusan juta pound. |
| L05 | Tidak percaya, menekankan angka | Jeda sebelum "Satu miliar", lalu pelan & berat | Dalam dua puluh tahun, United sudah bayar bunga lebih dari satu miliar pound. Satu miliar — buat utang yang bukan mereka yang bikin. |
| L06 | Sinis, "belum selesai" | "Belum selesai." — jeda, lalu datar sinis | Belum selesai. Keluarga Glazer juga ambil dividen lebih dari seratus enam puluh juta pound. United jadi satu-satunya klub Premier League yang rajin bagi-bagi dividen. |
| L07 | Retoris lalu kecewa | "Sementara di lapangan?" naik, sisanya datar kecewa | Sementara di lapangan? Gelar liga terakhir tahun dua ribu tiga belas. Delapan manajer permanen silih berganti. Belanja pemain satu koma dua tujuh miliar pound — hasilnya tetap zonk. |
| L08 | Prihatin, pelan | Turun di akhir kalimat, berat | Stadionnya bocor, nggak direnovasi besar sejak dua ribu enam. Uang yang harusnya buat stadion, habis buat bayar bunga. |
| L09 | Netral, faktual, harapan lalu dipatahkan | Datar, tekan di "tetap pemilik mayoritas" | Februari dua ribu dua puluh empat, Ratcliffe masuk beli dua puluh lima persen dan pegang urusan sepak bola. Tapi Glazer tetap pemilik mayoritas. |
| L10 | Penutup, pelan, pahit | Lambat, turun di "gelarnya masih puasa" | Jadi ini bukan cerita klub yang kalah di lapangan. Ini cerita klub yang dibeli pakai utangnya sendiri — dan dua puluh tahun kemudian, utangnya masih ada, gelarnya masih puasa. |

Estimasi durasi: ±210 kata ≈ 80–85 detik (150 kata/menit). Durasi final =
durasi audio asli Saos Cocol.

## Voice map

| Karakter | Sifat suara | Voice | Stability per baris | Similarity | Catatan |
| Narator | Cowok, hangat, storyteller | ElevenLabs **Saos Cocol** (ID R86jddkroI9bJwXFfjsr, Eleven v4) | L01 0.50, L02 0.60, L03 0.45, L04 0.45, L05 0.40, L06 0.45, L07 0.50, L08 0.55, L09 0.55, L10 0.50 | 0.75 | VO TETAP — satu suara untuk SEMUA baris. Stability rendah = lebih ekspresif (L05 paling ekspresif), tinggi = lebih stabil/faktual (L02). |

## Elemen visual gaya hamdadi + angka di layar (per baris)

| ID | Visual beat (berurutan mengikuti narasi) | Angka di layar | Foto asli (public/photos/) |
| L01 | Counter 13 TAHUN + 13 trofi kosong + foto udara | 13 tahun | old-trafford-aerial.jpg (kartu, maks ~700px — resolusi 600x450) |
| L02 | Kwitansi pembelian + counter £790 jt + tombol BELI + kursor klik + stempel LUNAS + foto Glazer | £790 jt | glazer-brothers.webp (kartu) |
| L03 | Huruf LBO + diagram alir pinjaman→Glazer→klub + bar utang £600 jt + GoldBox | £600 jt | — |
| L04 | BigNumber 14,25% + bar utang £600→£700 jt+ + kartu cicilan + kursor klik BAYAR + GoldBox | 14,25% | — |
| L05 | Counter £1.000 JT + chip £ melayang + grafik batang bunga | £1 M+ | — |
| L06 | Grafik batang dividen + total + GoldBox "satu-satunya klub PL bagi dividen" | £166 jt | — |
| L07 | Grid 8 slot manajer + kartu 2013 + kartu £1,275 M + stempel ZONK + foto pemain kecewa | 2013 • £1,275 M | players-dejected.jpg (kartu) |
| L08 | Potongan stadion + atap bocor (celah + tetesan hujan + genangan) + BigNumber 2006 + timeline 2006→sekarang | 2006 | — |
| L09 | Kartu Glazer vs Ratcliffe + bar 25%/75% + toggle sepak bola + kursor klik + foto protes fans | 25% | fans-protest.jpg (kartu) |
| L10 | Kartu kesimpulan emas (overlay): bukan cerita kalah di lapangan | — | — |

## Storyline (satu baris = satu scene, kecuali L09–L10 bisa digabung kalau timing mepet)

- Scene 1 — Hook (L01): counter 13 tahun, 13 trofi kosong, foto udara.
- Scene 2 — Takeover (L02): kwitansi pembelian, counter £790 jt, stempel LUNAS.
- Scene 3 — Mekanisme LBO (L03): LBO, diagram alir, bar utang, GoldBox.
- Scene 4 — Bunga mencekik (L04): 14,25%, bar utang naik, kartu cicilan.
- Scene 5 — Duit keluar (L05–L06): counter £1.000 JT, grafik batang bunga + dividen + total.
- Scene 6 — Di lapangan (L07): 8 slot manajer, kartu 2013, kartu £1,275 M, stempel ZONK.
- Scene 7 — Stadion bobrok (L08): potongan stadion, atap bocor menetes, 2006, timeline.
- Scene 8 — Penutup (L09–L10): dua pemilik, bar 25%, toggle, kartu kesimpulan.

## Catatan produksi

- Komponen: pakai `app/src/hamdadi.tsx`
  (StepPill, SceneTitle, Caption, GoldBox, PhotoCardDark, Cursor, Panel,
  KVRow, BigNumberDark, Counter, BarRow, ManagerSlot, TrophyRow, Toggle,
  Stamp, FloatChip, FlowDiagram, StadiumCutaway) — SEMUA visual dari
  SVG/CSS, tanpa Three.js / WebGL.
- Caption kata-per-kata: `app/src/words.json` (timestamp Whisper + teks
  naskah, dibuat `align_words.py` + `words.py`) — di-render global di
  `Main.tsx`, bukan per scene.
- JANGAN pakai logo/crest resmi MU, jangan gambar wajah Glazer/Ratcliffe
  persis — pakai figur generik (siluet manajer bernomor, kartu nama pemilik)
  + foto asli sebagai kartu "BUKTI".
- Slot manajer dibuat generik bernomor (MANAJER 1-8) TANPA nama — jumlah 8
  orang terverifikasi di naskah, tapi sumber berbeda soal mana yang dihitung
  permanen vs interim; nama sengaja tidak ditulis supaya tidak salah.
- Frame muncul tiap bagian diambil dari `timing.json` — jangan tulis angka manual.
- Detail grammar gaya ini: `references/hamdadi-dark-motion.md`.
- Angka di layar HARUS sama dengan yang diucapkan; semua angka di atas
  sudah dicek dari sumber (lihat "Angka kunci") — jangan ganti angka tanpa cek.
- Cek judul terpanjang di still FULL-RES sebelum delivery (pelajaran v1:
  font full-res lebih lebar dari preview 0,5x).
