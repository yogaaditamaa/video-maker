import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

// ============================================================
// Komponen diorama 2.5D isometrik untuk preset `diorama-3d-edu`.
// Semua visual dari SVG/CSS — TANPA Three.js / WebGL.
// Proyeksi isometrik 2:1 (30°): gx ke kanan, gy ke kiri-dalam, gz ke atas.
// Kanvas 1080x1920. Zona aman: atas 220px, bawah 440px.
// Layout baku: header y 240-420, diorama y 430-1230, baris angka y 1260-1460.
// ============================================================

export const COLORS = {
  bg: '#FBF3E4',
  bg2: '#F3E7CE',
  ground: '#D9C7A7',
  grass: '#9CCB8E',
  grassDark: '#7FB377',
  wall: '#FFF6E5',
  wallSide: '#E5CF9F',
  wallBack: '#F0DFC0',
  floor: '#E8C99A',
  roof: '#C96F4A',
  roofSide: '#A85438',
  roofDark: '#96452F',
  wood: '#B08954',
  woodDark: '#8A6D3B',
  oldWall: '#B8A88F',
  oldRoof: '#8A7B66',
  money: '#16A34A',
  moneyDark: '#15803D',
  cost: '#F97316',
  yellow: '#FACC15',
  text: '#1F2937',
  muted: '#6B7280',
  card: '#FFFFFF',
  laundry: '#7DD3FC',
  laundryDark: '#0C4A6E',
  shop: '#FDE68A',
  steel: '#64748B',
  steelDark: '#475569',
  red: '#EF4444',
  redLight: '#FCA5A5',
};

// Ukuran proyeksi isometrik (px).
export const TW = 170; // lebar 1 tile
export const TH = 85; // tinggi 1 tile (= TW / 2)
export const WALL = 110; // tinggi 1 lantai
export const CX = 540; // tengah layar
export const BASE_Y = 880; // y layar titik depan tanah (z = 0)

// gx, gy: koordinat grid (boleh pecahan). z: tinggi dalam px.
export const iso = (gx: number, gy: number, z: number): [number, number] => [
  CX + (gx - gy) * (TW / 2),
  BASE_Y + (gx + gy) * (TH / 2) - z,
];

type Pt = [number, number];
const poly = (pts: Pt[]) =>
  pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

// ---------------- Primitif ----------------

// Kotak isometrik: alas di (x, y, z), ukuran w x d tile, tinggi h px.
// Yang digambar: atas + 2 sisi depan (sisi x+w dan sisi y+d).
export const IsoBox: React.FC<{
  x: number;
  y: number;
  w: number;
  d: number;
  z?: number;
  h?: number;
  top?: string;
  left?: string;
  right?: string;
}> = ({
  x,
  y,
  w,
  d,
  z = 0,
  h = 60,
  top = '#FFFFFF',
  left = '#EEEEEE',
  right = '#DDDDDD',
}) => {
  const A = iso(x, y, z + h);
  const B = iso(x + w, y, z + h);
  const C = iso(x + w, y + d, z + h);
  const D = iso(x, y + d, z + h);
  const B0 = iso(x + w, y, z);
  const C0 = iso(x + w, y + d, z);
  const D0 = iso(x, y + d, z);
  return (
    <g strokeLinejoin="round">
      <polygon points={poly([D, C, C0, D0])} fill={left} />
      <polygon points={poly([B, C, C0, B0])} fill={right} />
      <polygon points={poly([A, B, C, D])} fill={top} />
    </g>
  );
};

// Dinding belakang sebuah ruangan (2 dinding jauh, supaya interior terlihat).
// Ruangan di (x, y) ukuran w x d, lantai di z, tinggi dinding wh px.
export const IsoRoomWalls: React.FC<{
  x: number;
  y: number;
  w: number;
  d: number;
  z?: number;
  wh?: number;
  back?: string;
  side?: string;
}> = ({x, y, w, d, z = 0, wh = WALL, back = COLORS.wallBack, side = COLORS.wallSide}) => {
  // Dinding belakang sepanjang gx (di gy = y).
  const p1 = iso(x, y, z);
  const p2 = iso(x + w, y, z);
  const p3 = iso(x + w, y, z + wh);
  const p4 = iso(x, y, z + wh);
  // Dinding belakang sepanjang gy (di gx = x).
  const q1 = iso(x, y, z);
  const q2 = iso(x, y + d, z);
  const q3 = iso(x, y + d, z + wh);
  const q4 = iso(x, y, z + wh);
  return (
    <g>
      <polygon points={poly([p1, p2, p3, p4])} fill={back} />
      <polygon points={poly([q1, q2, q3, q4])} fill={side} />
    </g>
  );
};

// AC menempel di dinding belakang (kotak putih datar di bidang dinding).
export const IsoAC: React.FC<{gx: number; gy: number; z?: number}> = ({gx, gy, z = 88}) => {
  const [sx, sy] = iso(gx, gy, z);
  return (
    <g>
      <rect x={sx - 26} y={sy - 22} width={52} height={22} rx={5} fill="#FFFFFF" stroke="#CBD5E1" strokeWidth={2} />
      <line x1={sx - 18} y1={sy - 8} x2={sx + 18} y2={sy - 8} stroke="#CBD5E1" strokeWidth={3} />
    </g>
  );
};

// Label melayang (pil kecil) di atas satu titik iso — misal "LAUNDRY".
export const FloatLabel: React.FC<{gx: number; gy: number; z: number; children: React.ReactNode}> = ({
  gx,
  gy,
  z,
  children,
}) => {
  const [sx, sy] = iso(gx, gy, z);
  return (
    <g>
      <rect
        x={sx - 78}
        y={sy - 66}
        width={156}
        height={40}
        rx={20}
        fill={COLORS.text}
        opacity={0.92}
      />
      <text
        x={sx}
        y={sy - 38}
        textAnchor="middle"
        fontSize={24}
        fontWeight={900}
        fill="#FFFFFF"
        fontFamily="sans-serif"
      >
        {children}
      </text>
    </g>
  );
};

// Bungkus kemunculan: pop (scale + naik sedikit + fade) dengan spring.
export const Pop: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - at, fps, config: {damping: 13, stiffness: 160}});
  const v = Math.max(0, Math.min(1, s));
  if (v <= 0) {
    return null;
  }
  return (
    <g
      style={{
        transform: `translateY(${(1 - v) * 36}px) scale(${0.6 + 0.4 * v})`,
        transformBox: 'fill-box',
        transformOrigin: '50% 100%',
        opacity: v,
      }}
    >
      {children}
    </g>
  );
};

// ---------------- Rumah kos (diorama utama) ----------------

export type HouseTimes = {
  old: number; // rumah tua muncul (scene 1)
  rooms: number; // sekat kamar + AC + isi (scene 2)
  floor2: number; // lantai 2 (scene 4)
  roof: number; // atap (ikut lantai 2)
  parking: number; // parkiran + mobil (scene 5)
  gate: number; // gerbang kartu (scene 5)
  laundry: number; // laundry koin (scene 6)
  shop: number; // toko jajan (scene 6)
};

// Satu kamar kos: lantai + dinding belakang + kasur + AC + meja + toilet kecil.
const Room: React.FC<{x: number; y: number; z?: number}> = ({x, y, z = 0}) => (
  <g>
    <IsoBox x={x} y={y} w={1} d={1} z={z} h={10} top={COLORS.floor} left={COLORS.wood} right={COLORS.woodDark} />
    <IsoRoomWalls x={x} y={y} w={1} d={1} z={z + 10} wh={WALL - 10} />
    {/* kasur */}
    <IsoBox x={x + 0.12} y={y + 0.1} w={0.58} d={0.45} z={z + 10} h={24} top="#DBEAFE" left={COLORS.wood} right={COLORS.woodDark} />
    <IsoBox x={x + 0.14} y={y + 0.12} w={0.2} d={0.3} z={z + 34} h={10} top="#FFFFFF" left="#E5E7EB" right="#D1D5DB" />
    {/* meja kecil */}
    <IsoBox x={x + 0.72} y={y + 0.6} w={0.22} d={0.25} z={z + 10} h={26} top={COLORS.wood} left={COLORS.woodDark} right={COLORS.woodDark} />
    {/* toilet kecil di sudut */}
    <IsoBox x={x + 0.74} y={y + 0.08} w={0.2} d={0.22} z={z + 10} h={28} top="#FFFFFF" left="#E5E7EB" right="#D1D5DB" />
    <IsoAC gx={x + 0.55} gy={y + 0.02} z={z + 96} />
  </g>
);

const Tree: React.FC<{x: number; y: number}> = ({x, y}) => {
  const [tx, ty] = iso(x, y, 0);
  const [cx1, cy1] = iso(x, y, 62);
  return (
    <g>
      <IsoBox x={x - 0.05} y={y - 0.05} w={0.1} d={0.1} z={0} h={42} top={COLORS.woodDark} left={COLORS.woodDark} right={COLORS.woodDark} />
      <circle cx={cx1} cy={cy1} r={36} fill={COLORS.grass} />
      <circle cx={tx - 16} cy={ty - 84} r={24} fill={COLORS.grassDark} />
      <circle cx={tx + 18} cy={ty - 78} r={22} fill={COLORS.grass} />
    </g>
  );
};

export const KosHouse: React.FC<{t: HouseTimes; reno: number}> = ({t, reno}) => {
  const oldOpacity = Math.max(0, 1 - reno);
  const newOpacity = Math.max(0, Math.min(1, reno));
  return (
    <g>
      {/* tanah + rumput */}
      <IsoBox x={-1} y={-0.5} w={6} d={4} z={0} h={14} top={COLORS.grass} left={COLORS.ground} right="#C4AE82" />
      <Tree x={-0.65} y={2.4} />
      <Tree x={4.75} y={2.9} />

      {/* --- rumah tua (scene 1): balok kusam + atap kusam --- */}
      <g opacity={oldOpacity}>
        <IsoBox x={0} y={0} w={4} d={2} z={14} h={WALL} top={COLORS.oldWall} left="#A2937A" right="#94836A" />
        <IsoBox x={-0.2} y={-0.2} w={4.4} d={2.4} z={14 + WALL} h={40} top={COLORS.oldRoof} left="#6E6350" right="#5D5344" />
      </g>

      {/* --- rumah baru (setelah renovasi) --- */}
      <g opacity={newOpacity}>
        {/* lantai 1: 4 kamar belakang */}
        <Pop at={t.rooms}>
          <g>
            <Room x={0} y={0} />
            <Room x={1} y={0} />
            <Room x={2} y={0} />
            <Room x={3} y={0} />
          </g>
        </Pop>

        {/* lantai 1 depan: laundry + toko jajan */}
        <Pop at={t.laundry}>
          <g>
            <IsoBox x={0} y={1} w={2} d={1} z={0} h={10} top={COLORS.floor} left={COLORS.wood} right={COLORS.woodDark} />
            <IsoRoomWalls x={0} y={1} w={2} d={1} z={10} wh={WALL - 10} />
            {[0.25, 0.85, 1.45].map((mx) => {
              const [cx, cy] = iso(mx + 0.22, 1.5, 52);
              return (
                <g key={mx}>
                  <IsoBox x={mx} y={1.25} w={0.44} d={0.44} z={10} h={42} top={COLORS.laundry} left="#38BDF8" right="#0284C7" />
                  <ellipse cx={cx} cy={cy} rx={13} ry={7} fill={COLORS.laundryDark} />
                </g>
              );
            })}
            <FloatLabel gx={1} gy={1.5} z={150}>LAUNDRY</FloatLabel>
          </g>
        </Pop>
        <Pop at={t.shop}>
          <g>
            <IsoBox x={2} y={1} w={2} d={1} z={0} h={10} top={COLORS.floor} left={COLORS.wood} right={COLORS.woodDark} />
            <IsoRoomWalls x={2} y={1} w={2} d={1} z={10} wh={WALL - 10} />
            <IsoBox x={2.25} y={1.25} w={0.5} d={0.5} z={10} h={66} top={COLORS.shop} left="#FBBF24" right="#D97706" />
            <IsoBox x={3.05} y={1.3} w={0.75} d={0.35} z={10} h={40} top="#FECACA" left="#F87171" right="#DC2626" />
            <FloatLabel gx={3} gy={1.5} z={150}>JAJAN 24 JAM</FloatLabel>
          </g>
        </Pop>

        {/* balkon lantai 2 depan */}
        <Pop at={t.floor2}>
          <IsoBox x={0} y={1} w={4} d={1} z={WALL} h={10} top={COLORS.floor} left={COLORS.wood} right={COLORS.woodDark} />
        </Pop>

        {/* lantai 2: 4 kamar */}
        <Pop at={t.floor2}>
          <g>
            <Room x={0} y={0} z={WALL} />
            <Room x={1} y={0} z={WALL} />
            <Room x={2} y={0} z={WALL} />
            <Room x={3} y={0} z={WALL} />
          </g>
        </Pop>

        {/* tangga luar sisi kanan */}
        <Pop at={t.floor2}>
          <g>
            {[0, 1, 2, 3].map((i) => (
              <IsoBox key={i} x={4.15 + i * 0.18} y={0.25} w={0.18} d={0.5} z={14 + i * 26} h={26} top={COLORS.floor} left={COLORS.wood} right={COLORS.woodDark} />
            ))}
          </g>
        </Pop>

        {/* atap — z = 220 = puncak dinding lantai 2 (dulu 234, melayang 14px) */}
        <Pop at={t.roof}>
          <IsoBox x={-0.2} y={-0.2} w={4.4} d={2.4} z={WALL * 2} h={46} top={COLORS.roof} left={COLORS.roofSide} right={COLORS.roofDark} />
        </Pop>

        {/* parkiran berkanopi + mobil */}
        <Pop at={t.parking}>
          <g>
            <IsoBox x={0.1} y={2.2} w={2.5} d={1.1} z={14} h={8} top="#9CA3AF" left="#6B7280" right="#4B5563" />
            {[[0.2, 2.3], [2.4, 2.3], [0.2, 3.1], [2.4, 3.1]].map(([px, py]) => (
              <IsoBox key={`${px}-${py}`} x={px} y={py} w={0.08} d={0.08} z={22} h={88} top={COLORS.steel} left={COLORS.steelDark} right={COLORS.steelDark} />
            ))}
            <IsoBox x={0.05} y={2.15} w={2.7} d={1.25} z={110} h={8} top={COLORS.steel} left={COLORS.steelDark} right="#374151" />
            {/* mobil */}
            <IsoBox x={0.5} y={2.45} w={1.4} d={0.7} z={22} h={26} top={COLORS.red} left="#B91C1C" right="#991B1B" />
            <IsoBox x={0.8} y={2.55} w={0.75} d={0.5} z={48} h={22} top={COLORS.redLight} left="#F87171" right="#EF4444" />
          </g>
        </Pop>

        {/* gerbang kunci kartu */}
        <Pop at={t.gate}>
          <g>
            <IsoBox x={0.8} y={3.45} w={0.14} d={0.14} z={14} h={72} top={COLORS.steel} left={COLORS.steelDark} right={COLORS.steelDark} />
            <IsoBox x={3.0} y={3.45} w={0.14} d={0.14} z={14} h={72} top={COLORS.steel} left={COLORS.steelDark} right={COLORS.steelDark} />
            <line
              x1={iso(0.87, 3.52, 82)[0]}
              y1={iso(0.87, 3.52, 82)[1]}
              x2={iso(3.07, 3.52, 82)[0]}
              y2={iso(3.07, 3.52, 82)[1]}
              stroke={COLORS.steelDark}
              strokeWidth={9}
              strokeLinecap="round"
            />
          </g>
        </Pop>
      </g>
    </g>
  );
};

// ---------------- Kamera ----------------

export type Cam = {scale: number; tx: number; ty: number};

export const camBetween = (
  frame: number,
  start: number,
  end: number,
  from: Cam,
  to: Cam,
): Cam => ({
  scale: interpolate(frame, [start, end], [from.scale, to.scale], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  }),
  tx: interpolate(frame, [start, end], [from.tx, to.tx], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  }),
  ty: interpolate(frame, [start, end], [from.ty, to.ty], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  }),
});

// Pembungkus diorama: zoom + pan halus. transformOrigin di tengah layar.
export const DioramaStage: React.FC<{cam: Cam; children: React.ReactNode}> = ({cam, children}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      top: 0,
      width: 1080,
      height: 1920,
      transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.scale})`,
      transformOrigin: '540px 960px',
    }}
  >
    {children}
  </div>
);

// ---------------- Teks & angka ----------------

// Label langkah kuning tebal, misal "LANGKAH 1".
export const StepTag: React.FC<{children: React.ReactNode}> = ({children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 12, stiffness: 180}});
  const v = Math.max(0, Math.min(1, s));
  return (
    <div
      style={{
        display: 'inline-block',
        background: COLORS.yellow,
        color: COLORS.text,
        fontSize: 42,
        fontWeight: 900,
        letterSpacing: 3,
        padding: '12px 26px',
        borderRadius: 12,
        transform: `scale(${v})`,
      }}
    >
      {children}
    </div>
  );
};

// Judul besar di header (1-2 baris).
export const DioramaTitle: React.FC<{lines: string[]}> = ({lines}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{lineHeight: 1.08, marginTop: 22}}>
      {lines.map((line, i) => {
        const s = spring({frame: frame - i * 6, fps, config: {damping: 11, stiffness: 160}});
        const v = Math.max(0, Math.min(1, s));
        return (
          <div key={line} style={{color: COLORS.text, fontSize: 84, fontWeight: 900, transform: `scale(${v})`, transformOrigin: 'left center'}}>
            {line}
          </div>
        );
      })}
    </div>
  );
};

// Angka Rp besar — pop saat narasi menyebutkannya.
export const BigNumber: React.FC<{value: string; label: string; at: number; color?: string}> = ({
  value,
  label,
  at,
  color = COLORS.moneyDark,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - at, fps, config: {damping: 10, stiffness: 150}});
  const v = Math.max(0, Math.min(1, s));
  return (
    <div style={{textAlign: 'center', transform: `scale(${0.7 + 0.3 * v})`, opacity: v}}>
      <div style={{color, fontSize: 118, fontWeight: 900, lineHeight: 1}}>{value}</div>
      <div style={{color: COLORS.muted, fontSize: 36, fontWeight: 800, marginTop: 10, letterSpacing: 1}}>{label}</div>
    </div>
  );
};

// Satu baris di kartu hitungan.
export const CostRow: React.FC<{label: string; value: string; at: number; strong?: boolean; color?: string}> = ({
  label,
  value,
  at,
  strong = false,
  color = COLORS.text,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - at, fps, config: {damping: 12, stiffness: 160}});
  const v = Math.max(0, Math.min(1, s));
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        padding: '10px 4px',
        borderBottom: strong ? 'none' : '2px solid #F1F5F9',
        opacity: v,
        transform: `translateY(${(1 - v) * 18}px)`,
      }}
    >
      <span style={{fontSize: 34, fontWeight: strong ? 900 : 700, color: COLORS.text}}>{label}</span>
      <span style={{fontSize: strong ? 44 : 36, fontWeight: 900, color}}>{value}</span>
    </div>
  );
};

// Kartu putih daftar hitungan (biaya operasional / laba).
export const MoneyCard: React.FC<{title: string; children: React.ReactNode}> = ({title, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame, fps, config: {damping: 14, stiffness: 140}});
  const v = Math.max(0, Math.min(1, s));
  const y = interpolate(v, [0, 1], [50, 0]);
  return (
    <div
      style={{
        background: COLORS.card,
        borderRadius: 28,
        padding: '28px 34px',
        width: '88%',
        margin: '0 auto',
        boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
        opacity: v,
        transform: `translateY(${y}px)`,
      }}
    >
      <div style={{fontSize: 32, fontWeight: 900, color: COLORS.text, marginBottom: 8}}>{title}</div>
      {children}
    </div>
  );
};

// Bar pemasukan vs biaya (lebar proporsional, skala: 30 jt = 100%).
export const ProfitBar: React.FC<{income: number; cost: number; at: number}> = ({income, cost, at}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame - at, fps, config: {damping: 12, stiffness: 150}});
  const v = Math.max(0, Math.min(1, s));
  const pct = (n: number) => Math.max(4, Math.min(100, (n / 30) * 100));
  return (
    <div style={{width: '88%', margin: '0 auto', opacity: v}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 30, fontWeight: 800, color: COLORS.text, marginBottom: 8}}>
        <span>Pemasukan</span>
        <span style={{color: COLORS.moneyDark}}>Rp{income} jt/bln</span>
      </div>
      <div style={{height: 26, borderRadius: 13, background: '#E5E7EB', overflow: 'hidden', marginBottom: 16}}>
        <div style={{width: `${pct(income) * v}%`, height: '100%', background: COLORS.money, borderRadius: 13}} />
      </div>
      <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 30, fontWeight: 800, color: COLORS.text, marginBottom: 8}}>
        <span>Biaya operasional</span>
        <span style={{color: COLORS.cost}}>−Rp{cost} jt/bln</span>
      </div>
      <div style={{height: 26, borderRadius: 13, background: '#E5E7EB', overflow: 'hidden'}}>
        <div style={{width: `${pct(cost) * v}%`, height: '100%', background: COLORS.cost, borderRadius: 13}} />
      </div>
    </div>
  );
};

// Catatan kecil wajib di scene hitungan.
export const Footnote: React.FC = () => (
  <div style={{textAlign: 'center', color: COLORS.muted, fontSize: 28, fontWeight: 700, marginTop: 18}}>
    Semua angka ilustrasi — harga tiap kota beda.
  </div>
);
