// Daftar event SFX — Disney Hampir Bunuh Pixar (gaya @lunareaii).
// AUDIT ULANG 11 Des 2026 untuk rebuild gaya baru (sebelumnya
// gaya hamdadi-dark-motion, 31 event).
//
// Hasil audit terhadap beat visual gaya baru:
// - 7 whoosh di awal scene DIHAPUS: sebab visualnya dulu wipe
//   transisi 16 frame; gaya baru TANPA wipe (crossfade cepat +
//   elemen pop/spring), jadi whoosh tidak punya sebab visual.
//   Pop kartu di awal tiap scene sudah ada sebagai pengganti.
// - 1 pop DITAMBAH: chip merah "DISNEY KETAR-KETIR" pop f400 (S1).
// - 2 pop DIHAPUS: pop strip CUPLIKAN f556 (klip Steamboat Willie
//   sekarang inset di dalam kartu sejak f480, baris checklist
//   tidak dapat SFX sendiri) dan pop GoldBox f2407 (kalimatnya
//   jadi judul scene, tidak ada elemen baru di frame itu).
// - Event lain dipertahankan di frame yang sama (beat visual
//   baru di-anchor ke frame kata yang sama), sebab visual
//   diperbarui ke elemen gaya baru di komentar tiap event.
// Total: 23 event (31 - 7 whoosh - 2 pop + 1 pop).
//
// PENYESUAIAN KARAKTER AUDIO @lunareaii (11 Des 2026, analisis
// ref-lunareaii.mp4 — hanya karakter ditiru, TIDAK ada sampel
// audio referensi yang dipakai): referensi VO-dominan
// (-12,6 LUFS, LRA 2,3 dB), hampir tanpa bed musik kontinu
// (lubang nyaris senyap <-50 dB antarfrasa), SFX berupa hit UI
// lembut diskret (pop/thump ~100 Hz + ding/ping tonal
// ~1-2,8 kHz) di beat/transisi, TANPA sub-drop/braam/impact
// sinematik dan tanpa whoosh berat. Karena itu:
// - sub-drop pembuka f0 -> POP lembut (pil + judul pop).
// - impact stempel f2086 -> POP lebih tegas (stempel mendarat).
// - braam penutup f3609 -> DING lembut (kartu penutup pop).
// - +7 POP lembut (vol 0,15) di beat sekunder yang memang
//   pop di layar (baris checklist/memo penting), menaikkan
//   kepadatan 23 -> 30 event (0,24/dtk) mendekati referensi
//   tanpa men-SFX tiap baris.
// - Backsound saat itu diturunkan 0,07 -> 0,03 (referensi praktis
//   tanpa bed kontinu). ATURAN FINAL Tamayo (11 Des 2026): backsound
//   lagu sesuai tema ("Carefree" Kevin MacLeod CC BY 4.0), volume
//   STATIS kecil dari awal sampai akhir TANPA ducking, musik
//   ±16,7 dB di bawah VO, VO tidak pernah di-duck.
//
// Aturan SFX (arahan Tamayo 8 Des 2026): HANYA SFX familiar/
// mainstream — untuk gaya @lunareaii hanya pop lembut +
// ding/chime singkat (sub-drop/braam/impact sinematik TIDAK
// dipakai di video ini). TIDAK BOLEH SFX meme/cringe. Tiap SFX WAJIB
// punya sebab visual yang terlihat di layar pada frame itu.
// Pop HANYA di beat BESAR (kartu, angka besar, chip, stempel) —
// grup berulang (baris checklist) hanya satu SFX di awal grup.
//
// Audio: VO TIDAK PERNAH di-duck (volume 1 di MainLunare.tsx).
// Backsound statis tanpa ducking (field `duck` sisa format lama,
// tidak dipakai lagi); volume SFX pop/ding 0,15-0,28.
//
// File di public/sfx/ — sumber + lisensi di NOTES.md proyek.
// `frame` = frame video absolut (30fps). `dur` = panjang file
// dalam frame.
import timing from './timing.json';
import wordsData from './words.json';

export type SfxEvent = {
  frame: number;
  src: string;
  vol: number;
  dur: number;
  duck: number;
};

const S = timing.scenes;
const WORDS = wordsData as unknown as Record<string, {w: string; f0: number; f1: number}[]>;
const wordAt = (lineId: string, target: string, fallback: number) =>
  WORDS[lineId].find(
    (w) => w.w.replace(/[.,?!:;—]/g, '').toLowerCase() === target.toLowerCase(),
  )?.f0 ?? fallback;
const wordAtN = (lineId: string, target: string, n: number, fallback: number) =>
  WORDS[lineId].filter(
    (w) => w.w.replace(/[.,?!:;—]/g, '').toLowerCase() === target.toLowerCase(),
  )[n]?.f0 ?? fallback;

// Frame kata kunci (terverifikasi dari words.json, 11 Des 2026):
const tigaAt = wordAt('L01', 'tiga', 197); // counter $373 JT mulai hitung
const flopAt = wordAt('L02', 'flop', 824); // coret merah FILM 2D FLOP
const sepuluhAt = wordAt('L03', 'sepuluh', 1088); // counter $10 JT mulai hitung
const limaAt = wordAt('L03', 'lima', 1277); // baris BAKAR DUIT $50 JT+ + progress bar
const duaAt = wordAt('L04', 'dua', 1608); // angka besar 12,5% + split bar
const punyaAt = wordAt('L04', 'Punya', 1739); // chip SISANYA? PUNYA DISNEY.
const toyAt = wordAt('L05', 'Toy', 2048); // baris memo PROYEK: TOY STORY 3
const tanpaAt = wordAt('L05', 'tanpa', 2086); // stempel TANPA PIXAR
const tujuhAt = wordAt('L06', 'Tujuh', 2470); // counter $7,4 M + klik kursor
const satuAt = wordAt('L08', 'satu', 2957); // kartu mini FROZEN $1,28 M
const satu2At = wordAtN('L08', 'satu', 1, 3123); // kartu mini TOY STORY 3 $1,07 M
const satuAt9 = wordAt('L09', 'satu', 3350); // angka besar $1,7 M

const POP = 'sfx/pop.wav';
const DING = 'sfx/ding.wav';

// dur file (frame @30fps): pop 0,15 dtk=5, ding 0,5=15.
export const SFX_EVENTS: SfxEvent[] = [
  // ---- S1 HOOK (L01 mulai frame 24) ----
  {frame: 4, src: POP, vol: 0.25, dur: 5, duck: 8}, // pil BAB 01 + judul pop (pembuka lembut gaya referensi)
  {frame: 30, src: POP, vol: 0.22, dur: 5, duck: 8}, // kartu jendela macOS toy-story-1995.mov pop
  {frame: tigaAt, src: DING, vol: 0.22, dur: 15, duck: 12}, // counter $373 JT mulai hitung
  {frame: 400, src: POP, vol: 0.22, dur: 5, duck: 8}, // chip merah DISNEY KETAR-KETIR pop
  // ---- S2 RAJA LAMA (L02 mulai 474) ----
  {frame: S.S2.lines[0].start + 6, src: POP, vol: 0.25, dur: 5, duck: 8}, // kartu timeline-disney pop (f480)
  {frame: 556, src: POP, vol: 0.15, dur: 5, duck: 8}, // baris 1937 SNOW WHITE pop (beat sekunder lembut)
  {frame: flopAt, src: POP, vol: 0.22, dur: 5, duck: 8}, // coret merah FILM 2D FLOP + ikon silang
  // ---- S3 ANAK KECIL (L03 mulai 936) ----
  {frame: S.S3.lines[0].start + 6, src: POP, vol: 0.25, dur: 5, duck: 8}, // kartu macOS pixar-1986 pop (f942)
  {frame: sepuluhAt, src: DING, vol: 0.22, dur: 15, duck: 12}, // counter $10 JT mulai hitung
  {frame: 1145, src: POP, vol: 0.15, dur: 5, duck: 8}, // baris RUGI 9 TAHUN pop (beat sekunder lembut)
  {frame: limaAt, src: POP, vol: 0.22, dur: 5, duck: 8}, // baris BAKAR DUIT $50 JT+ + progress bar terisi
  // ---- S4 TIDAK ADIL (L04 mulai 1374) ----
  {frame: S.S4.lines[0].start + 6, src: POP, vol: 0.25, dur: 5, duck: 8}, // kartu kontrak pop (f1380)
  {frame: duaAt, src: DING, vol: 0.22, dur: 15, duck: 12}, // angka besar 12,5% + split bar terisi
  {frame: 1675, src: POP, vol: 0.15, dur: 5, duck: 8}, // baris Pixar dapat $12 JT pop (beat sekunder lembut)
  {frame: punyaAt, src: POP, vol: 0.22, dur: 5, duck: 8}, // chip SISANYA? PUNYA DISNEY. pop
  // ---- S5 PERANG DINGIN (L05 mulai 1829) ----
  {frame: S.S5.lines[0].start + 6, src: POP, vol: 0.25, dur: 5, duck: 8}, // kartu memo gelap pop (f1835)
  {frame: 1999, src: POP, vol: 0.15, dur: 5, duck: 8}, // baris memo STUDIO: CIRCLE 7 pop (beat sekunder lembut)
  {frame: toyAt, src: POP, vol: 0.25, dur: 5, duck: 8}, // baris memo PROYEK: TOY STORY 3 pop
  {frame: tanpaAt, src: POP, vol: 0.28, dur: 5, duck: 8}, // stempel TANPA PIXAR mendarat
  // ---- S6 PLOT TWIST (L06 mulai 2180) ----
  // Catatan audit: pop lama di beliAt (GoldBox "DARIPADA MUSUHAN,
  // BELI SAJA") DIHAPUS — di gaya baru kalimat itu jadi judul
  // scene (pop di awal scene, sudah ter-cover pop kartu f2186),
  // tidak ada elemen baru yang muncul di frame "beli" (f2407).
  {frame: S.S6.lines[0].start + 6, src: POP, vol: 0.25, dur: 5, duck: 8}, // kartu pergantian-bos pop (f2186)
  {frame: 2270, src: POP, vol: 0.15, dur: 5, duck: 8}, // baris Iger IN pop (beat sekunder lembut)
  {frame: tujuhAt, src: DING, vol: 0.22, dur: 15, duck: 12}, // counter $7,4 M mulai hitung + klik kursor
  // ---- S7 YANG KALAH MIMPIN (L07 mulai 2585, L08 mulai 2851) ----
  {frame: S.S7.lines[0].start + 6, src: POP, vol: 0.25, dur: 5, duck: 8}, // kartu pimpinan baru pop (f2591)
  {frame: 2629, src: POP, vol: 0.15, dur: 5, duck: 8}, // baris Circle 7 DITUTUP pop (beat sekunder lembut)
  {frame: satuAt, src: DING, vol: 0.22, dur: 15, duck: 12}, // kartu mini FROZEN $1,28 M pop
  {frame: satu2At, src: POP, vol: 0.22, dur: 5, duck: 8}, // kartu mini TOY STORY 3 $1,07 M pop
  // ---- S8 PENUTUP (L09 mulai 3251, L10 mulai 3599) ----
  {frame: S.S8.lines[0].start + 6, src: POP, vol: 0.25, dur: 5, duck: 8}, // kartu Inside Out 2 pop (f3257)
  {frame: satuAt9, src: DING, vol: 0.22, dur: 15, duck: 12}, // angka besar $1,7 M pop
  {frame: 3501, src: POP, vol: 0.15, dur: 5, duck: 8}, // baris Sekarang SATU ATAP pop (beat sekunder lembut)
  {frame: S.S8.lines[1].start + 10, src: DING, vol: 0.22, dur: 15, duck: 12}, // kartu penutup script pop (f3609)
];
