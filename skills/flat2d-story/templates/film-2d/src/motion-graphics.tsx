import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

// Komponen pakai ulang untuk preset `tutorial-motion-graphics`
// (ala @malikifsaputra — "Cara Membuat Motion Graphic dengan Claude dan Remotion").
// Latar biru gelap, aksen cyan/kuning/merah muda, kartu UI putih.
// Semua masuk dengan spring/bounce — jangan pakai animasi CSS biasa,
// Remotion menghitung frame demi frame dari useCurrentFrame().

export const COLORS = {
  bg: '#0B1030',
  bg2: '#141B45',
  cyan: '#22D3EE',
  yellow: '#FACC15',
  pink: '#F472B6',
  white: '#FFFFFF',
  card: '#F4F4F5',
  cardText: '#111827',
  muted: '#C7CBE8',
};

// Header kecil konsisten di tiap scene, misal: "• CLAUDE × REMOTION" + @username.
export const Header: React.FC<{left: string; right: string}> = ({
  left,
  right,
}) => (
  <div
    style={{
      position: 'absolute',
      top: 64,
      left: 72,
      right: 72,
      display: 'flex',
      justifyContent: 'space-between',
      color: COLORS.muted,
      fontSize: 28,
      fontWeight: 700,
      letterSpacing: 2,
    }}
  >
    <span>{left}</span>
    <span>{right}</span>
  </div>
);

// Label langkah kuning tebal, misal "LANGKAH 1" atau "TIPS".
export const StepLabel: React.FC<{children: React.ReactNode}> = ({
  children,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 12, stiffness: 180}});
  return (
    <div
      style={{
        display: 'inline-block',
        background: COLORS.yellow,
        color: '#111827',
        fontSize: 44,
        fontWeight: 900,
        letterSpacing: 3,
        padding: '14px 28px',
        borderRadius: 12,
        transform: `scale(${s})`,
      }}
    >
      {children}
    </div>
  );
};

// Judul langkah besar, tebal, kapital, di tengah.
export const BigTitle: React.FC<{
  lines: string[];
  delay?: number;
}> = ({lines, delay = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{textAlign: 'center', lineHeight: 1.05}}>
      {lines.map((line, i) => {
        const s = spring({
          frame: frame - delay - i * 6,
          fps,
          config: {damping: 11, stiffness: 160},
        });
        return (
          <div
            key={line}
            style={{
              color: COLORS.white,
              fontSize: 96,
              fontWeight: 900,
              transform: `scale(${Math.max(s, 0)})`,
            }}
          >
            {line}
          </div>
        );
      })}
    </div>
  );
};

// Satu kata di-highlight kotak biru/kuning saat narasi menyebutkannya.
// `active` dihitung dari timing kata (lihat references/motion-graphics.md):
// jangan tebak — pakai timestamp kata dari audio, atau per baris kalau
// timestamp kata belum ada.
export const WordHighlight: React.FC<{
  word: string;
  active: boolean;
  color?: string;
}> = ({word, active, color = COLORS.cyan}) => (
  <span
    style={{
      background: active ? color : 'transparent',
      color: active ? '#111827' : COLORS.white,
      padding: '0 12px',
      borderRadius: 8,
      fontWeight: 900,
    }}
  >
    {word}
  </span>
);

// Kartu UI putih — mockup yang DIGAMBAR ULANG / disimulasikan,
// bukan rekaman layar asli. Isi bebas: baris chat, daftar file, dsb.
export const UICard: React.FC<{
  title?: string;
  children: React.ReactNode;
  delay?: number;
}> = ({title, children, delay = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({
    frame: frame - delay,
    fps,
    config: {damping: 14, stiffness: 140},
  });
  const y = interpolate(s, [0, 1], [60, 0]);
  const opacity = interpolate(s, [0, 1], [0, 1]);
  return (
    <div
      style={{
        background: COLORS.card,
        color: COLORS.cardText,
        borderRadius: 28,
        padding: 36,
        width: '86%',
        margin: '0 auto',
        opacity,
        transform: `translateY(${y}px)`,
      }}
    >
      {title ? (
        <div style={{fontSize: 32, fontWeight: 800, marginBottom: 20}}>
          {title}
        </div>
      ) : null}
      <div style={{fontSize: 34, lineHeight: 1.4}}>{children}</div>
    </div>
  );
};

// Chip info kecil, misal "9:16 · 30 FPS · 10 DETIK".
export const Chip: React.FC<{children: React.ReactNode}> = ({children}) => (
  <span
    style={{
      display: 'inline-block',
      background: COLORS.pink,
      color: '#FFFFFF',
      fontSize: 30,
      fontWeight: 800,
      padding: '10px 22px',
      borderRadius: 999,
      margin: 6,
    }}
  >
    {children}
  </span>
);

// Daftar centang penutup (checklist.md).
export const ChecklistCard: React.FC<{items: string[]}> = ({items}) => (
  <UICard title="checklist.md">
    {items.map((item) => (
      <div key={item} style={{display: 'flex', gap: 16, marginBottom: 12}}>
        <span style={{color: '#16A34A', fontWeight: 900}}>✓</span>
        <span>{item}</span>
      </div>
    ))}
  </UICard>
);
