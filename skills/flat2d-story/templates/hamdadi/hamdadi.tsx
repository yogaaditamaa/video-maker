import React from 'react';
import {interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import wordsData from './words.json';

// ============================================================
// Komponen gaya `hamdadi-dark-motion` (ala @hamdadi.ngoprek).
// Motion graphics 2D flat, latar GELAP, aksen kuning + merah-marun,
// teks sans-serif extra-bold ALL CAPS, dua lapis teks (judul adegan
// di atas, caption kata-per-kata di bawah), pil kuning STEP, kotak
// emas, mockup UI digambar (bukan screenshot), kursor putih.
// Kanvas 1080x1920. Zona aman: atas 220px, bawah 440px.
// Layout baku: header y 232-460, visual y 470-1300, caption y 1320-1470.
// ============================================================

export const H = {
  bg: '#0A0A0C',
  bg2: '#141417',
  panel: '#1B1B1F',
  panel2: '#232329',
  border: '#2E2E36',
  yellow: '#FFD400',
  maroon: '#8B1A1A',
  maroonBright: '#B91C1C',
  red: '#EF4444',
  white: '#FFFFFF',
  muted: '#9CA3AF',
  muted2: '#6B7280',
  green: '#22C55E',
  gold: '#C9A227',
  goldText: '#FDE68A',
  blue: '#7DD3FC',
};

// Bungkus kemunculan: pop (naik sedikit + scale + fade) dengan spring.
// `at` = frame video absolut. `style` diteruskan ke wrapper (mis. flex: 1).
export const Pop: React.FC<{
  at: number;
  children: React.ReactNode;
  dy?: number;
  style?: React.CSSProperties;
}> = ({at, children, dy = 30, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - at, fps, config: {damping: 13, stiffness: 160}});
  const v = Math.max(0, Math.min(1, s));
  if (v <= 0) {
    return null;
  }
  return (
    <div
      style={{
        opacity: v,
        transform: `translateY(${(1 - v) * dy}px) scale(${0.92 + 0.08 * v})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// Pil kuning "STEP n" + counter "n/8" + tag adegan.
export const StepPill: React.FC<{step: number; total?: number; tag: string}> = ({
  step,
  total = 8,
  tag,
}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
    <span
      style={{
        background: H.yellow,
        color: '#111111',
        fontSize: 40,
        fontWeight: 900,
        letterSpacing: 2,
        padding: '10px 24px',
        borderRadius: 12,
      }}
    >
      STEP {step}
    </span>
    <span
      style={{
        border: `2px solid ${H.border}`,
        color: H.muted,
        fontSize: 36,
        fontWeight: 800,
        padding: '8px 18px',
        borderRadius: 12,
      }}
    >
      {step}/{total}
    </span>
    <span style={{color: H.muted, fontSize: 36, fontWeight: 800, letterSpacing: 3}}>{tag}</span>
  </div>
);

// Judul adegan besar, putih, ALL CAPS, 1-2 baris, nowrap per baris.
// `at` = frame awal scene (untuk animasi pop per baris).
export const SceneTitle: React.FC<{lines: string[]; at: number; fontSize?: number}> = ({
  lines,
  at,
  fontSize = 64,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{lineHeight: 1.08, marginTop: 20}}>
      {lines.map((line, i) => {
        const s = spring({frame: frame - at - i * 6, fps, config: {damping: 11, stiffness: 160}});
        const v = Math.max(0, Math.min(1, s));
        return (
          <div
            key={line}
            style={{
              color: H.white,
              fontSize,
              fontWeight: 900,
              whiteSpace: 'nowrap',
              transform: `scale(${v})`,
              transformOrigin: 'left center',
            }}
          >
            {line}
          </div>
        );
      })}
    </div>
  );
};

// Header satu scene: judul saja. Posisi absolut, top 232.
// CATATAN 8 Des 2026: pil kuning "STEP n" + counter "n/8" DIHAPUS dari video
// ini atas arahan Tamayo — pil STEP berasal dari video referensi hamdadi
// yang isinya TUTORIAL (langkah 1-5), sedangkan video MU ini adalah
// pembahasan/cerita, bukan tutorial. Komponen StepPill dibiarkan ada untuk
// preset (tutorial), tapi tidak dipakai di sini.
// CATATAN 9 Des 2026: tag bagian (HOOK, PENUTUP, dst.) JUGA DIHAPUS dari
// layar atas arahan Tamayo — label seperti "HOOK" adalah penanda internal
// produksi (tetap ditulis di SCRIPT.md), BUKAN teks untuk penonton.
// SceneHeader tidak lagi menerima prop `tag`.
export const SceneHeader: React.FC<{
  lines: string[];
  at: number;
  fontSize?: number;
}> = ({lines, at, fontSize}) => (
  <div style={{position: 'absolute', top: 232, left: 72, right: 72}}>
    <SceneTitle lines={lines} at={at} fontSize={fontSize} />
  </div>
);

// Progress bar + waktu di atas (aturan 9 Des 2026): loading proses dari
// detik 0 sampai habis. Bar tipis kuning di zona mati atas + teks waktu
// "M:SS / M:SS" di kanan. Frame-driven dari frame/totalFrames — selalu
// tampil di semua komposisi (di-render di Main, di atas semua scene).
export const ProgressBar: React.FC<{frame: number; totalFrames: number; fps?: number}> = ({
  frame,
  totalFrames,
  fps = 30,
}) => {
  const p = totalFrames > 0 ? Math.min(1, Math.max(0, frame / totalFrames)) : 0;
  const fmt = (f: number) => {
    const s = Math.max(0, Math.floor(f / fps));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  };
  return (
    <div style={{position: 'absolute', top: 48, left: 60, right: 60, zIndex: 20}}>
      <div style={{display: 'flex', justifyContent: 'flex-end', marginBottom: 10}}>
        <span style={{color: H.white, fontSize: 28, fontWeight: 800, letterSpacing: 2}}>
          {fmt(frame)} / {fmt(totalFrames)}
        </span>
      </div>
      <div style={{height: 10, borderRadius: 5, background: H.border, overflow: 'hidden'}}>
        <div style={{width: `${p * 100}%`, height: '100%', background: H.yellow, borderRadius: 5}} />
      </div>
    </div>
  );
};

// Kotak instruksi berbingkai emas (ala hamdadi) — penegas satu kalimat.
export const GoldBox: React.FC<{children: React.ReactNode; at: number}> = ({children, at}) => (
  <Pop at={at}>
    <div
      style={{
        border: `3px solid ${H.gold}`,
        background: 'rgba(201,162,39,0.10)',
        borderRadius: 16,
        padding: '20px 28px',
        color: H.goldText,
        fontSize: 32,
        fontWeight: 800,
        lineHeight: 1.3,
        textAlign: 'center',
      }}
    >
      {children}
    </div>
  </Pop>
);

// Kartu foto asli berbingkai GELAP + tag "BUKTI" kuning di sudut.
export const PhotoCardDark: React.FC<{
  src: string;
  caption: string;
  top: number;
  width: number;
  at: number;
  label?: string;
}> = ({src, caption, top, width, at, label = 'BUKTI'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - at, fps, config: {damping: 13, stiffness: 150}});
  const v = Math.max(0, Math.min(1, s));
  if (v <= 0) {
    return null;
  }
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left: '50%',
        width,
        transform: `translateX(-50%) scale(${0.9 + 0.1 * v})`,
        opacity: v,
      }}
    >
      <div
        style={{
          position: 'relative',
          background: H.panel,
          border: `2px solid ${H.border}`,
          borderRadius: 20,
          padding: 12,
          paddingBottom: 10,
          boxShadow: '0 16px 40px rgba(0,0,0,0.6)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: -18,
            left: 20,
            background: H.yellow,
            color: '#111111',
            fontSize: 26,
            fontWeight: 900,
            letterSpacing: 2,
            padding: '6px 16px',
            borderRadius: 8,
            zIndex: 2,
          }}
        >
          {label}
        </div>
        <img
          src={staticFile(src)}
          style={{width: '100%', display: 'block', borderRadius: 12}}
          alt={caption}
        />
        <div
          style={{
            textAlign: 'center',
            color: H.white,
            fontSize: 28,
            fontWeight: 800,
            padding: '12px 0 4px',
          }}
        >
          {caption}
        </div>
      </div>
    </div>
  );
};

// Kursor panah putih: bergerak dari `from` ke `to`, lalu klik (denyut + cincin).
export const Cursor: React.FC<{
  from: [number, number];
  to: [number, number];
  moveAt: number;
  moveDur?: number;
  clickAt: number;
  hideAt?: number;
}> = ({from, to, moveAt, moveDur = 30, clickAt, hideAt}) => {
  const frame = useCurrentFrame();
  if (frame < moveAt) {
    return null;
  }
  if (hideAt !== undefined && frame > hideAt) {
    return null;
  }
  const x = interpolate(frame, [moveAt, moveAt + moveDur], [from[0], to[0]], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const y = interpolate(frame, [moveAt, moveAt + moveDur], [from[1], to[1]], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const clicking = frame >= clickAt && frame < clickAt + 12;
  const ring = clicking ? interpolate(frame, [clickAt, clickAt + 12], [0, 1]) : 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        zIndex: 5,
        transform: `scale(${clicking ? 0.8 : 1})`,
      }}
    >
      {clicking ? (
        <div
          style={{
            position: 'absolute',
            left: -16,
            top: -16,
            width: 56,
            height: 56,
            borderRadius: '50%',
            border: `3px solid ${H.yellow}`,
            opacity: 1 - ring,
            transform: `scale(${0.6 + ring})`,
          }}
        />
      ) : null}
      <svg width="44" height="44" viewBox="0 0 24 24">
        <polygon
          points="4,2 4,20 9,15 12,22 15,20.5 12,14 18,14"
          fill="#FFFFFF"
          stroke="#111111"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

// Panel gelap (mockup UI) — judul kecil + isi bebas.
export const Panel: React.FC<{
  title?: string;
  children: React.ReactNode;
  accent?: string;
}> = ({title, children, accent = H.yellow}) => (
  <div
    style={{
      background: H.panel,
      border: `2px solid ${H.border}`,
      borderRadius: 24,
      padding: '26px 30px',
      boxShadow: '0 16px 40px rgba(0,0,0,0.55)',
    }}
  >
    {title ? (
      <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18}}>
        <span style={{width: 14, height: 14, borderRadius: '50%', background: accent}} />
        <span style={{color: H.muted, fontSize: 30, fontWeight: 800, letterSpacing: 3}}>{title}</span>
      </div>
    ) : null}
    {children}
  </div>
);

// Satu baris label : nilai di dalam panel (pop mengikuti narasi).
export const KVRow: React.FC<{
  k: string;
  v: React.ReactNode;
  at: number;
  vColor?: string;
  big?: boolean;
}> = ({k, v, at, vColor = H.white, big = false}) => (
  <Pop at={at} dy={14}>
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        gap: 20,
        padding: '12px 0',
        borderBottom: `2px solid ${H.border}`,
      }}
    >
      <span style={{fontSize: 32, fontWeight: 700, color: H.muted}}>{k}</span>
      <span
        style={{
          fontSize: big ? 46 : 36,
          fontWeight: 900,
          color: vColor,
          textAlign: 'right',
        }}
      >
        {v}
      </span>
    </div>
  </Pop>
);

// Angka raksasa (pop saat narasi menyebutkannya).
export const BigNumberDark: React.FC<{
  value: string;
  label: string;
  at: number;
  color?: string;
  fontSize?: number;
}> = ({value, label, at, color = H.yellow, fontSize = 140}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - at, fps, config: {damping: 10, stiffness: 150}});
  const v = Math.max(0, Math.min(1, s));
  if (v <= 0) {
    return null;
  }
  return (
    <div style={{textAlign: 'center', transform: `scale(${0.7 + 0.3 * v})`, opacity: v}}>
      <div style={{color, fontSize, fontWeight: 900, lineHeight: 1}}>{value}</div>
      <div
        style={{
          color: H.muted,
          fontSize: 34,
          fontWeight: 800,
          marginTop: 12,
          letterSpacing: 2,
        }}
      >
        {label}
      </div>
    </div>
  );
};

// Angka yang menghitung naik (0 -> `to`) selama [start, end].
// Format Indonesia: ribuan pakai titik (1.000), desimal pakai koma (14,25).
export const Counter: React.FC<{
  to: number;
  start: number;
  end: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  fontSize?: number;
  color?: string;
}> = ({to, start, end, prefix = '', suffix = '', decimals = 0, fontSize = 120, color = H.yellow}) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [start, end], [0, to], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const text =
    decimals > 0 ? v.toFixed(decimals).replace('.', ',') : Math.round(v).toLocaleString('id-ID');
  return (
    <span style={{color, fontSize, fontWeight: 900, lineHeight: 1}}>
      {prefix}
      {text}
      {suffix}
    </span>
  );
};

// Satu baris grafik batang horizontal (lebar animasi mengikuti frame).
export const BarRow: React.FC<{
  label: string;
  value: string;
  pct: number;
  at: number;
  color?: string;
  strong?: boolean;
}> = ({label, value, pct, at, color = H.red, strong = false}) => {
  const frame = useCurrentFrame();
  const w = interpolate(frame, [at, at + 45], [0, pct], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  if (frame < at) {
    return null;
  }
  return (
    <div style={{marginBottom: 22}}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          marginBottom: 8,
        }}
      >
        <span style={{fontSize: 32, fontWeight: strong ? 900 : 700, color: H.white}}>{label}</span>
        <span style={{fontSize: strong ? 44 : 38, fontWeight: 900, color}}>{value}</span>
      </div>
      <div style={{height: 24, borderRadius: 12, background: '#2A2A30', overflow: 'hidden'}}>
        <div style={{width: `${w}%`, height: '100%', background: color, borderRadius: 12}} />
      </div>
    </div>
  );
};

// Satu slot manajer: siluet generik + nomor + tanda X merah.
// Nama TIDAK ditulis — jumlah 8 orang sudah terverifikasi di naskah,
// tapi pembedaan permanen vs interim antar sumber berbeda, jadi
// slot dibuat generik bernomor (lihat NOTES.md).
export const ManagerSlot: React.FC<{n: number; at: number}> = ({n, at}) => (
  <Pop at={at} dy={20}>
    <div
      style={{
        background: H.panel,
        border: `2px solid ${H.border}`,
        borderRadius: 16,
        padding: '14px 6px 10px',
        textAlign: 'center',
      }}
    >
      <div style={{position: 'relative', width: 72, height: 72, margin: '0 auto'}}>
        <svg width="72" height="72" viewBox="0 0 72 72">
          <circle cx="36" cy="24" r="14" fill="#3F3F46" />
          <path d="M12 64 a24 18 0 0 1 48 0 z" fill="#3F3F46" />
        </svg>
        <div
          style={{
            position: 'absolute',
            top: -6,
            right: -2,
            width: 26,
            height: 26,
            borderRadius: '50%',
            background: H.red,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14">
            <line x1="2" y1="2" x2="12" y2="12" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <line x1="12" y1="2" x2="2" y2="12" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </div>
      </div>
      <div style={{color: H.white, fontSize: 26, fontWeight: 900, marginTop: 6}}>MANAJER {n}</div>
    </div>
  </Pop>
);

// Ikon trofi outline (kosong — 13 musim tanpa gelar).
const Trophy: React.FC<{size?: number}> = ({size = 56}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    stroke="#71717A"
    strokeWidth={3}
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M14 6h20v9a10 10 0 0 1-20 0z" />
    <path d="M14 9H7a7 7 0 0 0 7 8" />
    <path d="M34 9h7a7 7 0 0 1-7 8" />
    <path d="M24 25v7" />
    <path d="M16 38h16" />
    <path d="M19 32h10l2 6H17z" />
  </svg>
);

// Baris 13 trofi kosong + label merah "13 MUSIM • 0 GELAR LIGA".
export const TrophyRow: React.FC<{at: number}> = ({at}) => (
  <div style={{textAlign: 'center'}}>
    <div style={{display: 'flex', justifyContent: 'center', gap: 8}}>
      {Array.from({length: 13}, (_, i) => (
        <Pop key={i} at={at + i * 4} dy={16}>
          <Trophy size={54} />
        </Pop>
      ))}
    </div>
    <Pop at={at + 52} dy={10}>
      <div style={{color: H.red, fontSize: 34, fontWeight: 900, letterSpacing: 2, marginTop: 14}}>
        13 MUSIM • 0 GELAR LIGA
      </div>
    </Pop>
  </div>
);

// Toggle iOS-style (hijau = ON).
export const Toggle: React.FC<{on: boolean; at: number}> = ({on, at}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - at, fps, config: {damping: 12, stiffness: 170}});
  const v = Math.max(0, Math.min(1, s));
  if (v <= 0) {
    return null;
  }
  return (
    <div
      style={{
        width: 116,
        height: 62,
        borderRadius: 31,
        background: on ? H.green : '#3F3F46',
        position: 'relative',
        transform: `scale(${v})`,
        flexShrink: 0,
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 6,
          left: on ? 60 : 6,
          width: 50,
          height: 50,
          borderRadius: '50%',
          background: '#FFFFFF',
          boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
        }}
      />
    </div>
  );
};

// Stempel miring (mis. "LUNAS ✓", "ZONK") — pop dengan sedikit overshoot.
export const Stamp: React.FC<{
  text: string;
  at: number;
  color?: string;
  rotate?: number;
  fontSize?: number;
}> = ({text, at, color = H.red, rotate = -8, fontSize = 44}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - at, fps, config: {damping: 9, stiffness: 200}});
  const v = Math.max(0, Math.min(1, s));
  if (v <= 0) {
    return null;
  }
  return (
    <div
      style={{
        display: 'inline-block',
        border: `5px solid ${color}`,
        color,
        fontSize,
        fontWeight: 900,
        letterSpacing: 3,
        padding: '10px 22px',
        borderRadius: 12,
        transform: `rotate(${rotate}deg) scale(${v})`,
        background: 'rgba(0,0,0,0.25)',
      }}
    >
      {text}
    </div>
  );
};

// Chip "£" melayang ke atas (loop) — aksen uang keluar.
export const FloatChip: React.FC<{x: number; y: number; phase: number; at: number}> = ({
  x,
  y,
  phase,
  at,
}) => {
  const frame = useCurrentFrame();
  if (frame < at) {
    return null;
  }
  const cycle = 90;
  const p = ((frame - at + phase) % cycle) / cycle;
  const opacity = p < 0.6 ? 1 : Math.max(0, 1 - (p - 0.6) / 0.4);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y - p * 130,
        width: 56,
        height: 56,
        borderRadius: '50%',
        background: H.yellow,
        color: '#111111',
        fontSize: 34,
        fontWeight: 900,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity,
        boxShadow: '0 6px 18px rgba(0,0,0,0.5)',
      }}
    >
      £
    </div>
  );
};

// Diagram alir LBO: 3 kotak + panah (HTML, bukan SVG).
export const FlowDiagram: React.FC<{at: number}> = ({at}) => {
  const boxes = [
    {t: 'PINJAMAN BANK', s: 'DIPINJAM BUAT BELI', accent: H.yellow, border: H.border},
    {t: 'GLAZER', s: 'PEMBELI', accent: H.white, border: H.border},
    {t: 'UTANG → KLUB', s: 'DIBEBANKAN KE KLUB', accent: H.red, border: H.red},
  ];
  return (
    <div style={{display: 'flex', alignItems: 'stretch', gap: 10}}>
      {boxes.map((b, i) => (
        <React.Fragment key={b.t}>
          {i > 0 ? (
            <Pop at={at + i * 18} dy={0} style={{display: 'flex', alignItems: 'center'}}>
              <div
                style={{
                  color: H.yellow,
                  fontSize: 56,
                  fontWeight: 900,
                }}
              >
                →
              </div>
            </Pop>
          ) : null}
          <Pop at={at + i * 18} dy={24} style={{flex: 1, display: 'flex'}}>
            <div
              style={{
                flex: 1,
                background: H.panel2,
                border: `3px solid ${b.border}`,
                borderRadius: 18,
                padding: '22px 12px',
                textAlign: 'center',
                height: '100%',
              }}
            >
              <div style={{color: b.accent, fontSize: 33, fontWeight: 900, lineHeight: 1.15}}>
                {b.t}
              </div>
              <div style={{color: H.muted, fontSize: 24, fontWeight: 700, marginTop: 10}}>{b.s}</div>
            </div>
          </Pop>
        </React.Fragment>
      ))}
    </div>
  );
};

// Potongan stadion (digambar, gaya gelap): tribun + lapangan + atap
// berlubang + tetesan hujan bocor + genangan + label "ATAP BOCOR".
export const StadiumCutaway: React.FC<{at: number}> = ({at}) => {
  const frame = useCurrentFrame();
  const drops = [
    {x: 448, phase: 0},
    {x: 462, phase: 12},
    {x: 476, phase: 24},
    {x: 490, phase: 6},
    {x: 502, phase: 30},
  ];
  const cycle = 50;
  return (
    <svg width="876" height="400" viewBox="0 0 936 430" style={{display: 'block', margin: '0 auto'}}>
      {/* atap: dua balok dengan CELAH di tengah (sumber bocor) */}
      <polygon points="30,116 430,70 430,106 30,152" fill="#52525B" />
      <polygon points="906,116 506,70 506,106 906,152" fill="#52525B" />
      <rect x="30" y="106" width="400" height="12" fill="#71717A" />
      <rect x="506" y="106" width="400" height="12" fill="#71717A" />
      {/* label ATAP BOCOR di atas celah */}
      <rect x="356" y="18" width="224" height="46" rx="10" fill={H.yellow} />
      <text
        x="468"
        y="50"
        textAnchor="middle"
        fontSize="27"
        fontWeight="900"
        fill="#111111"
        fontFamily="sans-serif"
        letterSpacing="1"
      >
        ATAP BOCOR
      </text>
      {/* tribun kiri */}
      <polygon points="60,330 190,330 190,150 60,250" fill="#2A2A30" stroke="#3F3F46" strokeWidth="2" />
      {/* tribun kanan */}
      <polygon points="876,330 746,330 746,150 876,250" fill="#2A2A30" stroke="#3F3F46" strokeWidth="2" />
      {/* penonton (titik-titik) */}
      {[0, 1, 2].map((r) =>
        [0, 1, 2, 3, 4, 5].map((c) => (
          <React.Fragment key={`${r}-${c}`}>
            <circle cx={86 + c * 16} cy={272 - r * 26} r="5" fill="#52525B" />
            <circle cx={850 - c * 16} cy={272 - r * 26} r="5" fill="#52525B" />
          </React.Fragment>
        )),
      )}
      {/* lapangan */}
      <rect x="190" y="330" width="556" height="72" fill="#14532D" />
      <line x1="468" y1="330" x2="468" y2="402" stroke="#166534" strokeWidth="3" />
      <circle cx="468" cy="366" r="34" fill="none" stroke="#166534" strokeWidth="3" />
      {/* genangan di bawah celah */}
      <ellipse cx="468" cy="392" rx="72" ry="12" fill="#38BDF8" opacity="0.45" />
      {/* tetesan hujan dari celah atap */}
      {frame >= at
        ? drops.map((d) => {
            const p = ((frame - at + d.phase) % cycle) / cycle;
            const cy = 104 + p * 260;
            return (
              <ellipse
                key={d.x}
                cx={d.x}
                cy={cy}
                rx="4"
                ry="11"
                fill={H.blue}
                opacity={1 - p * 0.4}
              />
            );
          })
        : null}
    </svg>
  );
};

// ---------------- Caption karaoke potongan pendek ----------------

type Word = {w: string; f0: number; f1: number};
const WORDS = wordsData as unknown as Record<string, Word[]>;

// Caption bawah gaya karaoke (revisi Tamayo 10 Des 2026 di Nokia):
// seluruh POTONGAN tampil utuh (maks ~73 karakter, maks 2 baris,
// font 38-46px), kata aktif di-highlight kuning #FFD400 bergerak
// mengikuti ucapan, kata lain putih. BUKAN rolling-window jendela
// kata terakhir highlight marun (ditolak Tamayo), bukan kata-per-kata
// tampil satu-satu. Pecah potongan hanya di batas antar kata; jangan
// pecah di tengah frasa angka atau setelah kata fungsi
// (di/ke/dari/dan/yang); jangan seberangi batas kalimat.
// Tabel CHUNKS di bawah adalah CONTOH Nokia — WAJIB dihitung ulang
// per video (dynamic programming + verifikasi lebar piksel).
// Format: [indeks kata awal, indeks kata akhir (eksklusif), fontSize].
const CHUNKS: Record<string, Array<[number, number, number]>> = {
  // L01: [[0, 4, 46], [4, 17, 42], [17, 22, 46], [22, 24, 46]], // contoh Nokia
};

// Fallback bila CHUNKS baris ini belum dihitung: pecah otomatis
// per ~60 karakter di batas kata (tetap maks 2 baris di font 42).
const autoChunks = (ws: Word[]): Array<[number, number, number]> => {
  const chunks: Array<[number, number, number]> = [];
  let start = 0;
  let len = 0;
  for (let i = 0; i < ws.length; i++) {
    const wlen = ws[i].w.replace(/[.,?!:;—]/g, '').length + 1;
    if (len + wlen > 60 && i > start) {
      chunks.push([start, i, 42]);
      start = i;
      len = 0;
    }
    len += wlen;
  }
  chunks.push([start, ws.length, 42]);
  return chunks;
};

export const Caption: React.FC<{lineId: string | null; frame: number}> = ({lineId, frame}) => {
  if (!lineId) {
    return null;
  }
  const ws = WORDS[lineId];
  if (!ws || ws.length === 0) {
    return null;
  }
  // Kata yang sedang diucapkan; frame di jeda antar kata -> tahan
  // highlight di kata terakhir yang sudah mulai diucapkan.
  let activeIdx = -1;
  for (let i = 0; i < ws.length; i++) {
    if (frame >= ws[i].f0 && frame <= ws[i].f1) {
      activeIdx = i;
      break;
    }
    if (frame >= ws[i].f0) {
      activeIdx = i;
    }
  }
  const chunks = CHUNKS[lineId] ?? autoChunks(ws);
  const chunk =
    chunks.find(([s, e]) => activeIdx >= s && activeIdx < e) ?? chunks[0];
  const [cStart, cEnd, fontSize] = chunk;
  return (
    <div
      style={{
        position: 'absolute',
        top: 1320,
        left: 48,
        right: 48,
        minHeight: 140,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        textAlign: 'center',
        zIndex: 4,
      }}
    >
      <div
        style={{
          fontSize,
          fontWeight: 900,
          lineHeight: 1.35,
          textTransform: 'uppercase',
          color: H.white,
        }}
      >
        {ws.slice(cStart, cEnd).map((w, k) => {
          const i = cStart + k;
          const isActive = i === activeIdx;
          return (
            <React.Fragment key={`${w.f0}-${i}`}>
              <span
                style={
                  isActive
                    ? {color: H.yellow, textShadow: '0 0 18px rgba(255,212,0,0.45)'}
                    : undefined
                }
              >
                {w.w.replace(/[.,?!:;—]/g, '')}
              </span>
              {k < cEnd - cStart - 1 ? ' ' : null}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
