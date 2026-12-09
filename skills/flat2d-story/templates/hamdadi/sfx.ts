// Daftar event SFX versi FINAL (v3 — blend house style).
//
// Aturan SFX (arahan Tamayo 8 Des 2026): HANYA SFX familiar/mainstream
// yang umum di video explainer/TikTok — pop lembut, whoosh halus,
// ding/chime singkat, shutter, thud pendek, sub-drop, braam. TIDAK BOLEH
// SFX meme/cringe (vine boom, airhorn, sad trombone, boing, suara kentut,
// teriakan, efek kartun lebay). Kalau ragu di satu momen, lebih baik
// tidak pakai. Karena itu: pop dipakai hanya di beat BESAR (panel, kartu,
// grafik, GoldBox), BUKAN tiap sub-elemen — 8 slot manajer dan 13 trofi
// hanya dapat SATU pop di awal grupnya (pop tiap 4-8 frame akan terdengar
// seperti mesin ketik). Narasi di-duck -6 dB (volume 0,5) selama jendela
// `duck` tiap event.
//
// REVISI v2 (8 Des 2026, arahan Tamayo: "VO JANGAN KECIL, SFX JANGAN
// SAMPAI MENUTUPI VO"): aturan di atas DIBALIK — narasi TIDAK PERNAH
// di-duck (selalu volume 1 di Main.tsx). Yang di-duck adalah BACKSOUND
// (0,5x) selama jendela `duck`; volume SFX sendiri juga diturunkan
// (whoosh 0,25, pop/ding/shutter 0,22, impact 0,28, sub-drop/braam 0,25).
// Alasan (terukur): narasi mentah mean -22,4 dB / max -5,0 dB, SFX
// mentah max -1,0 dB — di v3, narasi yang di-duck -6 dB kalah ~4 dB
// dari SFX, jadi VO tenggelam. Di v2, puncak SFX ~-13..-17 dBFS,
// mean ~6 dB di bawah narasi — SFX terdengar tapi tidak menutupi
// satu kata pun.
//
// Semua file di public/sfx/ — sumber + lisensi di NOTES.md.
// `frame` = frame video absolut (30fps). `dur` = panjang file dalam frame.
// `duck` = berapa frame narasi di-duck setelah event mulai.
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
const zonkAt =
  WORDS.L07.find((w) => w.w.replace(/[.,?!]/g, '') === 'hasilnya')?.f0 ?? S.S6.lines[0].start + 280;

const POP = 'sfx/pop.wav';
const WHOOSH = 'sfx/whoosh.wav';
const DING = 'sfx/ding.wav';
const SHUTTER = 'sfx/shutter-camera.wav';
const IMPACT = 'sfx/impact-short.mp3';
const SUBDROP = 'sfx/sub-drop-cinematic.mp3';
const BRAAM = 'sfx/braam-norm.mp3';

// dur file (frame @30fps): pop 0,15 dtk=5, whoosh 0,6=18, ding 0,5=15,
// shutter 0,34=11, impact-short 0,8=24, sub-drop 3,41=102, braam 8,35=250.
export const SFX_EVENTS: SfxEvent[] = [
  // ---- S1 HOOK (L01 mulai frame 24) ----
  {frame: 0, src: SUBDROP, vol: 0.25, dur: 102, duck: 45}, // drop pembuka
  {frame: S.S1.lines[0].start + 10, src: DING, vol: 0.22, dur: 15, duck: 12}, // counter 13 TAHUN
  {frame: S.S1.lines[0].start + 70, src: POP, vol: 0.2, dur: 5, duck: 8}, // baris trofi
  {frame: S.S1.lines[0].start + 100, src: SHUTTER, vol: 0.22, dur: 11, duck: 12}, // foto udara
  // ---- S2 TAKEOVER (L02 mulai 280) ----
  {frame: S.S2.start, src: WHOOSH, vol: 0.25, dur: 18, duck: 15}, // transisi scene
  {frame: S.S2.lines[0].start, src: POP, vol: 0.25, dur: 5, duck: 8}, // panel kwitansi
  {frame: S.S2.lines[0].start + 110, src: SHUTTER, vol: 0.22, dur: 11, duck: 12}, // foto Glazer
  {frame: S.S2.lines[0].start + 130, src: POP, vol: 0.22, dur: 5, duck: 8}, // tombol BELI
  {frame: S.S2.lines[0].start + 150, src: IMPACT, vol: 0.28, dur: 24, duck: 20}, // stempel LUNAS + klik
  // ---- S3 LBO (L03 mulai 543) ----
  {frame: S.S3.start, src: WHOOSH, vol: 0.25, dur: 18, duck: 15},
  {frame: S.S3.lines[0].start + 6, src: DING, vol: 0.22, dur: 15, duck: 12}, // LBO raksasa
  {frame: S.S3.lines[0].start + 20, src: POP, vol: 0.22, dur: 5, duck: 8}, // diagram alir
  {frame: S.S3.lines[0].start + 50, src: POP, vol: 0.22, dur: 5, duck: 8}, // bar utang
  {frame: S.S3.lines[0].start + 70, src: POP, vol: 0.22, dur: 5, duck: 8}, // GoldBox
  // ---- S4 BUNGA (L04 mulai 792) ----
  {frame: S.S4.start, src: WHOOSH, vol: 0.25, dur: 18, duck: 15},
  {frame: S.S4.lines[0].start + 6, src: DING, vol: 0.22, dur: 15, duck: 12}, // 14,25%
  {frame: S.S4.lines[0].start + 30, src: POP, vol: 0.22, dur: 5, duck: 8}, // bar utang
  {frame: S.S4.lines[0].start + 60, src: POP, vol: 0.25, dur: 5, duck: 8}, // panel cicilan
  {frame: S.S4.lines[0].start + 100, src: POP, vol: 0.22, dur: 5, duck: 8}, // tombol BAYAR
  {frame: S.S4.lines[0].start + 110, src: POP, vol: 0.22, dur: 5, duck: 8}, // GoldBox
  {frame: S.S4.lines[0].start + 130, src: POP, vol: 0.2, dur: 5, duck: 8}, // klik kursor
  // ---- S5 DUIT KELUAR (L05 mulai 1098, L06 mulai 1386) ----
  {frame: S.S5.start, src: WHOOSH, vol: 0.25, dur: 18, duck: 15},
  {frame: S.S5.lines[0].start + 6, src: DING, vol: 0.22, dur: 15, duck: 12}, // counter £1.000 JT
  {frame: S.S5.lines[1].start + 6, src: POP, vol: 0.22, dur: 5, duck: 8}, // bar dividen
  {frame: S.S5.lines[1].start + 40, src: POP, vol: 0.22, dur: 5, duck: 8}, // GoldBox
  // ---- S6 LAPANGAN (L07 mulai 1728) ----
  {frame: S.S6.start, src: WHOOSH, vol: 0.25, dur: 18, duck: 15},
  {frame: S.S6.lines[0].start + 6, src: POP, vol: 0.25, dur: 5, duck: 8}, // grid manajer (1x saja)
  {frame: S.S6.lines[0].start + 30, src: SHUTTER, vol: 0.22, dur: 11, duck: 12}, // foto pemain
  {frame: S.S6.lines[0].start + 80, src: POP, vol: 0.25, dur: 5, duck: 8}, // kartu 2013
  {frame: S.S6.lines[0].start + 100, src: POP, vol: 0.25, dur: 5, duck: 8}, // kartu £1,275 M
  {frame: zonkAt, src: IMPACT, vol: 0.28, dur: 24, duck: 20}, // stempel ZONK
  // ---- S7 STADION (L08 mulai 2133) ----
  {frame: S.S7.start, src: WHOOSH, vol: 0.25, dur: 18, duck: 15},
  {frame: S.S7.lines[0].start, src: POP, vol: 0.25, dur: 5, duck: 8}, // panel stadion
  {frame: S.S7.lines[0].start + 6, src: DING, vol: 0.22, dur: 15, duck: 12}, // 2006
  {frame: S.S7.lines[0].start + 20, src: POP, vol: 0.22, dur: 5, duck: 8}, // potongan + tetesan bocor
  {frame: S.S7.lines[0].start + 40, src: POP, vol: 0.22, dur: 5, duck: 8}, // timeline
  // ---- S8 PENUTUP (L09 mulai 2418, L10 mulai 2696) ----
  {frame: S.S8.start, src: WHOOSH, vol: 0.25, dur: 18, duck: 15},
  {frame: S.S8.lines[0].start + 6, src: POP, vol: 0.25, dur: 5, duck: 8}, // kartu GLAZER
  {frame: S.S8.lines[0].start + 22, src: POP, vol: 0.25, dur: 5, duck: 8}, // kartu RATCLIFFE
  {frame: S.S8.lines[0].start + 40, src: POP, vol: 0.22, dur: 5, duck: 8}, // bar 25/75
  {frame: S.S8.lines[0].start + 44, src: SHUTTER, vol: 0.22, dur: 11, duck: 12}, // foto protes
  {frame: S.S8.lines[0].start + 55, src: POP, vol: 0.22, dur: 5, duck: 8}, // panel toggle
  {frame: S.S8.lines[0].start + 90, src: POP, vol: 0.2, dur: 5, duck: 8}, // klik kursor
  {frame: S.S8.lines[1].start + 10, src: BRAAM, vol: 0.25, dur: 250, duck: 60}, // kartu KESIMPULAN
];
