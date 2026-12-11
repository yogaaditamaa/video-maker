import React, {useEffect, useState} from 'react';
import {
  continueRender,
  delayRender,
  Easing,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import wordsData from './words.json';

// ============================================================
// Komponen gaya @lunareaii (template flat2d-story, dari rebuild
// "Disney Hampir Bunuh Pixar" 11 Des 2026 — Tamayo: "samakan
// saja, style kita yang lama dilupakan saja").
// Referensi: video TikTok @lunareaii 7711153440298126599
// (dianalisis frame-by-frame; grammar lengkap di
// references/lunareaii.md).
// Ciri: latar gradien biru muda sangat pucat + watermark teks
// raksasa sangat samar; pil kecil di atas (BAB 0X • TOPIK);
// eyebrow kapital kecil tracking lebar; judul sans extra-bold
// hitam/navy + 1 kata script miring putih di pil biru/teal;
// kartu putih rounded besar bayangan lembut (mockup jendela
// macOS), kartu gelap navy untuk memo; elemen pop/spring +
// slide naik stagger; caption karaoke di pil gelap bawah,
// kata aktif pil biru muda. TANPA progress bar, TANPA wipe.
// Font: Plus Jakarta Sans (sans) + Playfair Display Italic
// (script) — keduanya OFL, file di public/fonts (lihat NOTES.md).
// Kanvas 1080x1920. Layout: pil atas y~78, eyebrow y~238,
// judul y~285-500, kartu y~560-1460, caption pil y~1560-1720.
// ============================================================

export const L = {
  bgTop: '#E9F1FE',
  bgMid: '#F7FAFF',
  bgBot: '#E2EDFB',
  ink: '#0B1526',
  navy: '#12233F',
  muted: '#5B6B84',
  muted2: '#8A99B2',
  blue: '#2563EB',
  blueDeep: '#1D4ED8',
  blueSoft: '#DBEAFE',
  bluePill: '#C7E0FF',
  teal: '#0D9488',
  tealSoft: '#CCFBF1',
  card: '#FFFFFF',
  cardBorder: '#E1E9F4',
  dark: '#0B1226',
  dark2: '#131E3A',
  green: '#16A34A',
  greenSoft: '#DCFCE7',
  red: '#DC2626',
  redSoft: '#FEE2E2',
  amber: '#F59E0B',
};

export const FONT_SANS = "'Plus Jakarta Sans', sans-serif";
export const FONT_SCRIPT = "'Playfair Display', serif";
export const FONT_MONO = "'SF Mono', 'Cascadia Code', Consolas, monospace";

// Muat font lokal sekali (delayRender supaya still/render tidak
// memakai font fallback). File TTF di public/fonts (OFL).
let fontsPromise: Promise<void> | null = null;
const loadFonts = (): Promise<void> => {
  if (!fontsPromise) {
    const faces: Array<[string, string, string, string]> = [
      ['Plus Jakarta Sans', 'fonts/PlusJakartaSans-Regular.ttf', '400', 'normal'],
      ['Plus Jakarta Sans', 'fonts/PlusJakartaSans-SemiBold.ttf', '600', 'normal'],
      ['Plus Jakarta Sans', 'fonts/PlusJakartaSans-Bold.ttf', '700', 'normal'],
      ['Plus Jakarta Sans', 'fonts/PlusJakartaSans-ExtraBold.ttf', '800', 'normal'],
      ['Playfair Display', 'fonts/PlayfairDisplay-Italic-SemiBold.ttf', '600', 'italic'],
      ['Playfair Display', 'fonts/PlayfairDisplay-Italic-Bold.ttf', '700', 'italic'],
    ];
    fontsPromise = Promise.all(
      faces.map(async ([family, file, weight, style]) => {
        const face = new FontFace(family, `url(${staticFile(file)})`, {weight, style});
        await face.load();
        document.fonts.add(face);
      }),
    ).then(() => undefined);
  }
  return fontsPromise;
};

export const useLunareFonts = () => {
  const [handle] = useState(() => delayRender('Memuat font lunare'));
  useEffect(() => {
    let alive = true;
    loadFonts()
      .then(() => {
        if (alive) continueRender(handle);
      })
      .catch(() => {
        if (alive) continueRender(handle);
      });
    return () => {
      alive = false;
    };
  }, [handle]);
};

// Bungkus kemunculan: pop/spring + slide naik (gaya referensi:
// elemen masuk cepat dan snappy, stagger antar elemen).
export const Pop: React.FC<{
  at: number;
  children: React.ReactNode;
  dy?: number;
  style?: React.CSSProperties;
}> = ({at, children, dy = 36, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - at, fps, config: {damping: 14, stiffness: 170}});
  const v = Math.max(0, Math.min(1, s));
  if (v <= 0) {
    return null;
  }
  return (
    <div
      style={{
        opacity: v,
        transform: `translateY(${(1 - v) * dy}px) scale(${0.94 + 0.06 * v})`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// Latar: gradien biru muda pucat + glow lembut + watermark teks
// raksasa sangat samar (berganti tiap scene) + watermark script
// samar di bawah. Statis per scene — yang bergerak elemennya.
export const Background: React.FC<{watermark: string; scriptMark?: string}> = ({
  watermark,
  scriptMark,
}) => (
  <div
    style={{
      position: 'absolute',
      inset: 0,
      background: `linear-gradient(165deg, ${L.bgTop} 0%, ${L.bgMid} 46%, ${L.bgBot} 100%)`,
      overflow: 'hidden',
      fontFamily: FONT_SANS,
    }}
  >
    <div
      style={{
        position: 'absolute',
        width: 900,
        height: 900,
        borderRadius: '50%',
        background:
          'radial-gradient(circle, rgba(147,197,253,0.35) 0%, rgba(147,197,253,0) 70%)',
        left: -320,
        top: -260,
      }}
    />
    <div
      style={{
        position: 'absolute',
        width: 1000,
        height: 1000,
        borderRadius: '50%',
        background:
          'radial-gradient(circle, rgba(94,234,212,0.22) 0%, rgba(94,234,212,0) 70%)',
        right: -380,
        bottom: -320,
      }}
    />
    <div
      style={{
        position: 'absolute',
        top: 300,
        left: -30,
        fontSize: 330,
        fontWeight: 800,
        letterSpacing: -4,
        color: 'rgba(80,110,160,0.10)',
        whiteSpace: 'nowrap',
        lineHeight: 1,
      }}
    >
      {watermark}
    </div>
    {scriptMark ? (
      <div
        style={{
          position: 'absolute',
          bottom: 300,
          right: -20,
          fontFamily: FONT_SCRIPT,
          fontStyle: 'italic',
          fontWeight: 600,
          fontSize: 150,
          color: 'rgba(80,110,160,0.10)',
          whiteSpace: 'nowrap',
          lineHeight: 1,
        }}
      >
        {scriptMark}
      </div>
    ) : null}
  </div>
);

// Pil kecil di atas tengah (ala referensi: "01 TUTORIAL SKILL.MD").
// Di sini: "BAB 01 • TOY STORY" + garis aksen kecil di bawah teks.
export const TopPill: React.FC<{text: string; at: number}> = ({text, at}) => (
  <div
    style={{
      position: 'absolute',
      top: 78,
      left: 0,
      right: 0,
      display: 'flex',
      justifyContent: 'center',
      zIndex: 6,
    }}
  >
    <Pop at={at} dy={18}>
      <div
        style={{
          background: 'rgba(255,255,255,0.92)',
          border: `2px solid ${L.cardBorder}`,
          borderRadius: 999,
          padding: '14px 30px 12px',
          boxShadow: '0 10px 30px rgba(30,60,120,0.10)',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            color: L.navy,
            fontSize: 27,
            fontWeight: 800,
            letterSpacing: 3,
          }}
        >
          <span
            style={{width: 12, height: 12, borderRadius: '50%', background: L.blue}}
          />
          {text}
        </div>
        <div
          style={{
            height: 5,
            borderRadius: 3,
            marginTop: 8,
            background: `linear-gradient(90deg, ${L.blue}, ${L.teal})`,
            opacity: 0.85,
          }}
        />
      </div>
    </Pop>
  </div>
);

// Eyebrow: label kapital kecil tracking lebar abu-biru.
export const Eyebrow: React.FC<{text: string; at: number; color?: string}> = ({
  text,
  at,
  color = L.muted,
}) => (
  <Pop at={at} dy={16}>
    <div
      style={{
        textAlign: 'center',
        color,
        fontSize: 30,
        fontWeight: 700,
        letterSpacing: 6,
      }}
    >
      {text}
    </div>
  </Pop>
);

export type HeadSeg = {t: string; script?: boolean; pill?: string; color?: string};

// Judul besar extra-bold hitam/navy; segmen `script` dirender
// huruf script miring putih di atas pil biru/teal (ciri khas
// referensi: "Bingung Cara Pakainya?", "Semudah Itu.").
// `lines` = array baris; tiap baris array segmen.
export const Headline: React.FC<{
  lines: HeadSeg[][];
  at: number;
  fontSize?: number;
}> = ({lines, at, fontSize = 92}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{textAlign: 'center', lineHeight: 1.16, marginTop: 22}}>
      {lines.map((segs, li) => {
        const s = spring({
          frame: frame - at - li * 7,
          fps,
          config: {damping: 13, stiffness: 170},
        });
        const v = Math.max(0, Math.min(1, s));
        return (
          <div
            key={li}
            style={{
              opacity: v,
              transform: `translateY(${(1 - v) * 30}px) scale(${0.95 + 0.05 * v})`,
              fontSize,
              fontWeight: 800,
              letterSpacing: -1.5,
              color: L.ink,
              whiteSpace: 'nowrap',
            }}
          >
            {segs.map((seg, si) =>
              seg.script ? (
                <span
                  key={si}
                  style={{
                    display: 'inline-block',
                    fontFamily: FONT_SCRIPT,
                    fontStyle: 'italic',
                    fontWeight: 700,
                    letterSpacing: 0,
                    color: '#FFFFFF',
                    background: seg.pill ?? L.blue,
                    borderRadius: 26,
                    padding: '2px 34px 12px',
                    margin: '0 6px',
                    boxShadow: '0 14px 34px rgba(37,99,235,0.30)',
                    transform: 'translateY(4px)',
                  }}
                >
                  {seg.t}
                </span>
              ) : (
                <span key={si} style={seg.color ? {color: seg.color} : undefined}>
                  {seg.t}
                </span>
              ),
            )}
          </div>
        );
      })}
    </div>
  );
};

// Header scene: eyebrow + judul, terpusat. Posisi absolut.
export const SceneHead: React.FC<{
  eyebrow: string;
  lines: HeadSeg[][];
  at: number;
  fontSize?: number;
  eyebrowColor?: string;
}> = ({eyebrow, lines, at, fontSize, eyebrowColor}) => (
  <div style={{position: 'absolute', top: 232, left: 48, right: 48, zIndex: 5}}>
    <Eyebrow text={eyebrow} at={at} color={eyebrowColor} />
    <Headline lines={lines} at={at + 6} fontSize={fontSize} />
  </div>
);

// Kartu putih rounded besar, bayangan lembut, border abu tipis.
export const Card: React.FC<{
  children: React.ReactNode;
  at: number;
  style?: React.CSSProperties;
  pad?: number;
}> = ({children, at, style, pad = 44}) => (
  <Pop at={at} dy={48}>
    <div
      style={{
        background: L.card,
        border: `2px solid ${L.cardBorder}`,
        borderRadius: 40,
        padding: pad,
        boxShadow: '0 34px 90px rgba(30,60,120,0.16)',
        ...style,
      }}
    >
      {children}
    </div>
  </Pop>
);

// Mockup jendela macOS: tiga dot merah–kuning–hijau + judul file.
export const MacWindow: React.FC<{
  title: string;
  at: number;
  children: React.ReactNode;
  dark?: boolean;
  pad?: number;
}> = ({title, at, children, dark = false, pad = 44}) => (
  <Pop at={at} dy={48}>
    <div
      style={{
        background: dark ? L.dark : L.card,
        border: `2px solid ${dark ? '#1E2A4A' : L.cardBorder}`,
        borderRadius: 40,
        overflow: 'hidden',
        boxShadow: '0 34px 90px rgba(30,60,120,0.20)',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '26px 36px',
          borderBottom: `2px solid ${dark ? '#1E2A4A' : '#EDF2F9'}`,
          background: dark ? L.dark2 : '#FBFCFE',
        }}
      >
        <span style={{width: 22, height: 22, borderRadius: '50%', background: '#FF5F57'}} />
        <span style={{width: 22, height: 22, borderRadius: '50%', background: '#FEBC2E'}} />
        <span style={{width: 22, height: 22, borderRadius: '50%', background: '#28C840'}} />
        <span
          style={{
            marginLeft: 14,
            fontFamily: FONT_MONO,
            fontSize: 30,
            fontWeight: 600,
            color: dark ? '#93A5C4' : L.muted,
          }}
        >
          {title}
        </span>
      </div>
      <div style={{padding: pad}}>{children}</div>
    </div>
  </Pop>
);

// Ikon centang hijau dalam lingkaran.
export const CheckIcon: React.FC<{size?: number; color?: string; bg?: string}> = ({
  size = 44,
  color = '#FFFFFF',
  bg = L.green,
}) => (
  <span
    style={{
      width: size,
      height: size,
      borderRadius: '50%',
      background: bg,
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    }}
  >
    <svg width={size * 0.58} height={size * 0.58} viewBox="0 0 24 24">
      <path
        d="M4 12.5 L9.5 18 L20 6.5"
        fill="none"
        stroke={color}
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </span>
);

// Ikon silang merah dalam lingkaran.
export const CrossIcon: React.FC<{size?: number}> = ({size = 44}) => (
  <span
    style={{
      width: size,
      height: size,
      borderRadius: '50%',
      background: L.red,
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    }}
  >
    <svg width={size * 0.52} height={size * 0.52} viewBox="0 0 24 24">
      <path
        d="M5 5 L19 19 M19 5 L5 19"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
    </svg>
  </span>
);

// Baris checklist di dalam kartu: ikon + label kiri, nilai kanan.
// `strike` = coret merah pada nilai (beat flop, ala referensi
// "Prompt Panjang / Coding Manual" dicoret).
export const CheckRow: React.FC<{
  label: string;
  value: React.ReactNode;
  at: number;
  icon?: 'check' | 'cross' | 'none';
  valueColor?: string;
  strike?: boolean;
  last?: boolean;
}> = ({label, value, at, icon = 'check', valueColor = L.ink, strike = false, last = false}) => (
  <Pop at={at} dy={18}>
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 22,
        padding: '22px 4px',
        borderBottom: last ? 'none' : '2px solid #EDF2F9',
      }}
    >
      {icon === 'check' ? <CheckIcon /> : icon === 'cross' ? <CrossIcon /> : null}
      <span style={{fontSize: 38, fontWeight: 600, color: L.muted, flex: 1}}>{label}</span>
      <span
        style={{
          fontSize: 42,
          fontWeight: 800,
          color: valueColor,
          textAlign: 'right',
          position: 'relative',
        }}
      >
        {value}
        {strike ? (
          <span
            style={{
              position: 'absolute',
              left: -8,
              right: -8,
              top: '54%',
              height: 7,
              borderRadius: 4,
              background: L.red,
              transform: 'rotate(-2deg)',
            }}
          />
        ) : null}
      </span>
    </div>
  </Pop>
);

// Angka besar di dalam/di samping kartu (angka = yang diucapkan).
export const BigNum: React.FC<{
  value: React.ReactNode;
  label: string;
  at: number;
  color?: string;
  fontSize?: number;
}> = ({value, label, at, color = L.blue, fontSize = 150}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - at, fps, config: {damping: 11, stiffness: 160}});
  const v = Math.max(0, Math.min(1, s));
  if (v <= 0) {
    return null;
  }
  return (
    <div style={{textAlign: 'center', transform: `scale(${0.78 + 0.22 * v})`, opacity: v}}>
      <div
        style={{
          color,
          fontSize,
          fontWeight: 800,
          lineHeight: 1.02,
          letterSpacing: -2,
        }}
      >
        {value}
      </div>
      <div
        style={{
          color: L.muted,
          fontSize: 32,
          fontWeight: 700,
          letterSpacing: 4,
          marginTop: 14,
        }}
      >
        {label}
      </div>
    </div>
  );
};

// Angka menghitung naik (0 -> `to`) selama [start, end], easing
// keluar. Format Indonesia: desimal koma (7,4).
export const Counter: React.FC<{
  to: number;
  start: number;
  end: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  fontSize?: number;
  color?: string;
}> = ({to, start, end, prefix = '', suffix = '', decimals = 0, fontSize = 150, color = L.blue}) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [start, end], [0, to], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  const text =
    decimals > 0 ? v.toFixed(decimals).replace('.', ',') : Math.round(v).toLocaleString('id-ID');
  return (
    <span
      style={{
        color,
        fontSize,
        fontWeight: 800,
        lineHeight: 1.02,
        letterSpacing: -2,
      }}
    >
      {prefix}
      {text}
      {suffix}
    </span>
  );
};

// Progress bar di dalam kartu (terisi mengikuti frame).
export const CardProgress: React.FC<{
  at: number;
  dur?: number;
  pct?: number;
  color?: string;
  label?: string;
}> = ({at, dur = 60, pct = 100, color = L.red, label}) => {
  const frame = useCurrentFrame();
  const w = interpolate(frame, [at, at + dur], [0, pct], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  if (frame < at) {
    return null;
  }
  return (
    <div style={{marginTop: 18}}>
      <div
        style={{
          height: 26,
          borderRadius: 13,
          background: '#E8EEF7',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${w}%`,
            height: '100%',
            borderRadius: 13,
            background: `linear-gradient(90deg, ${color}, #F87171)`,
          }}
        />
      </div>
      {label ? (
        <div style={{color: L.muted2, fontSize: 28, fontWeight: 600, marginTop: 12}}>
          {label}
        </div>
      ) : null}
    </div>
  );
};

// Chip pil kecil (mis. "DISNEY KETAR-KETIR", "SISANYA? PUNYA DISNEY.").
export const Chip: React.FC<{
  text: string;
  at: number;
  bg?: string;
  color?: string;
  fontSize?: number;
}> = ({text, at, bg = L.dark, color = '#FFFFFF', fontSize = 36}) => (
  <Pop at={at} dy={20}>
    <div style={{display: 'flex', justifyContent: 'center'}}>
      <span
        style={{
          background: bg,
          color,
          fontSize,
          fontWeight: 800,
          letterSpacing: 1.5,
          padding: '18px 38px',
          borderRadius: 999,
          boxShadow: '0 16px 40px rgba(11,18,38,0.25)',
        }}
      >
        {text}
      </span>
    </div>
  </Pop>
);

// Stempel miring (mis. "TANPA PIXAR" di kartu memo gelap).
export const StampL: React.FC<{
  text: string;
  at: number;
  color?: string;
  rotate?: number;
  fontSize?: number;
}> = ({text, at, color = '#F87171', rotate = -7, fontSize = 52}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - at, fps, config: {damping: 9, stiffness: 210}});
  const v = Math.max(0, Math.min(1, s));
  if (v <= 0) {
    return null;
  }
  return (
    <div
      style={{
        display: 'inline-block',
        border: `6px solid ${color}`,
        color,
        fontSize,
        fontWeight: 800,
        letterSpacing: 4,
        padding: '12px 30px',
        borderRadius: 16,
        transform: `rotate(${rotate}deg) scale(${v})`,
        background: 'rgba(220,38,38,0.08)',
      }}
    >
      {text}
    </div>
  );
};

// Kursor panah (putih, outline gelap) + cincin klik biru.
export const CursorL: React.FC<{
  from: [number, number];
  to: [number, number];
  moveAt: number;
  moveDur?: number;
  clickAt: number;
  hideAt?: number;
}> = ({from, to, moveAt, moveDur = 34, clickAt, hideAt}) => {
  const frame = useCurrentFrame();
  if (frame < moveAt) {
    return null;
  }
  if (hideAt !== undefined && frame > hideAt) {
    return null;
  }
  const ease = Easing.inOut(Easing.cubic);
  const x = interpolate(frame, [moveAt, moveAt + moveDur], [from[0], to[0]], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });
  const y = interpolate(frame, [moveAt, moveAt + moveDur], [from[1], to[1]], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });
  const clicking = frame >= clickAt && frame < clickAt + 12;
  const ring = clicking ? interpolate(frame, [clickAt, clickAt + 12], [0, 1]) : 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        zIndex: 8,
        transform: `scale(${clicking ? 0.82 : 1})`,
        filter: 'drop-shadow(0 6px 14px rgba(11,18,38,0.35))',
      }}
    >
      {clicking ? (
        <div
          style={{
            position: 'absolute',
            left: -20,
            top: -20,
            width: 68,
            height: 68,
            borderRadius: '50%',
            border: `4px solid ${L.blue}`,
            opacity: 1 - ring,
            transform: `scale(${0.55 + ring})`,
          }}
        />
      ) : null}
      <svg width="52" height="52" viewBox="0 0 24 24">
        <polygon
          points="4,2 4,20 9,15 12,22 15,20.5 12,14 18,14"
          fill="#FFFFFF"
          stroke="#0B1526"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

// ---------------- Caption karaoke (gaya referensi) ----------------
// Karaoke potongan pendek: seluruh potongan tampil utuh (maks
// 2 baris), kata aktif di-highlight bergerak mengikuti ucapan.
// Di gaya lunareaii caption di dalam pil gelap navy di bawah
// (ala referensi), teks putih tebal, kata aktif = pil biru
// muda teks biru tua. Tabel CHUNKS di bawah adalah CONTOH
// Disney (38 potongan) — WAJIB dihitung ulang per video:
// maks ~73 karakter, maks 2 baris, font 38-46px, pecah hanya
// di batas antar kata, jangan pecah di tengah frasa angka
// atau setelah kata fungsi, jangan seberangi batas kalimat.
type Word = {w: string; f0: number; f1: number};
const WORDS = wordsData as unknown as Record<string, Word[]>;

const CHUNKS: Record<string, Array<[number, number, number]>> = {
  L01: [[0, 6, 46], [6, 12, 46], [12, 22, 42], [22, 31, 42]],
  L02: [[0, 3, 46], [3, 12, 46], [12, 18, 46], [18, 30, 42]],
  L03: [[0, 6, 46], [6, 15, 46], [15, 18, 46], [18, 29, 46]],
  L04: [[0, 8, 46], [8, 19, 46], [19, 28, 46], [28, 29, 46], [29, 31, 46]],
  L05: [[0, 7, 46], [7, 12, 46], [12, 22, 46]],
  L06: [[0, 4, 46], [4, 8, 46], [8, 18, 42], [18, 19, 46], [19, 24, 46]],
  L07: [[0, 4, 46], [4, 10, 46], [10, 19, 46]],
  L08: [[0, 1, 46], [1, 3, 46], [3, 11, 46], [11, 24, 42]],
  L09: [[0, 6, 46], [6, 15, 46], [15, 20, 46], [20, 26, 46]],
  L10: [[0, 7, 46], [7, 12, 46]],
};

export const CaptionL: React.FC<{lineId: string | null; frame: number}> = ({lineId, frame}) => {
  if (!lineId) {
    return null;
  }
  const ws = WORDS[lineId];
  if (!ws || ws.length === 0) {
    return null;
  }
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
  const chunks = CHUNKS[lineId] ?? [[0, ws.length, 46]];
  const chunk = chunks.find(([s, e]) => activeIdx >= s && activeIdx < e) ?? chunks[0];
  const [cStart, cEnd, chunkFont] = chunk;
  const fontSize = chunkFont - 2;
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 196,
        left: 0,
        right: 0,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 10,
        padding: '0 44px',
      }}
    >
      <div
        style={{
          background: 'rgba(11,18,38,0.94)',
          borderRadius: 44,
          padding: '26px 44px',
          boxShadow: '0 24px 60px rgba(11,18,38,0.35)',
          maxWidth: 992,
          textAlign: 'center',
          fontSize,
          fontWeight: 800,
          lineHeight: 1.42,
          color: '#FFFFFF',
          fontFamily: FONT_SANS,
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
                    ? {
                        background: L.bluePill,
                        color: L.blueDeep,
                        borderRadius: 14,
                        padding: '1px 14px 4px',
                        margin: '0 -4px',
                        boxDecorationBreak: 'clone',
                        WebkitBoxDecorationBreak: 'clone',
                      }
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
