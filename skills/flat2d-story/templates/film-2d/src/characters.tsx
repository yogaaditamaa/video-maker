// Karakter 2D orisinal untuk template film-2d (gaya agentmorphy).
// Semua gambar digambar di kode (SVG). Bukan jiplakan logo atau karakter
// yang sudah ada. AI wajib mengganti / menambah karakter per film,
// tapi pola di bawah ini yang dipakai: varian ekspresi + mulut yang
// bergerak saat talking + goyangan kecil (bob) supaya tidak beku.
import React from 'react';

export const INK = '#2B2B2B';

const mouthRy = (talking: boolean, frame: number) =>
  talking ? 4 + 9 * Math.abs(Math.sin(frame * 0.6)) : 2.5;

// ---------------- ARI (manusia, tokoh utama) ----------------
export type AriVariant = 'neutral' | 'happy' | 'shocked';

export const Ari: React.FC<{
  variant?: AriVariant;
  talking?: boolean;
  frame: number;
  arm?: 'down' | 'point' | 'shrug';
}> = ({variant = 'neutral', talking = false, frame, arm = 'down'}) => {
  // Idle bob harus kelihatan bergerak (bukan cuma 1-2px pelan): kalau tidak,
  // QA melaporkan shot sebagai "beku" — lihat references/jebakan.md.
  const bob = talking ? Math.sin(frame * 0.5) * 3 : Math.sin(frame * 0.12) * 3;
  const ry = mouthRy(talking, frame);
  const eyes =
    variant === 'shocked' ? (
      <g>
        <circle cx="145" cy="130" r="18" fill="#fff" stroke={INK} strokeWidth={4} />
        <circle cx="215" cy="130" r="18" fill="#fff" stroke={INK} strokeWidth={4} />
        <circle cx="147" cy="132" r="5" fill={INK} />
        <circle cx="213" cy="132" r="5" fill={INK} />
      </g>
    ) : (
      <g>
        <circle cx="145" cy="130" r="14" fill="#fff" stroke={INK} strokeWidth={4} />
        <circle cx="215" cy="130" r="14" fill="#fff" stroke={INK} strokeWidth={4} />
        <circle cx="147" cy="132" r="6" fill={INK} />
        <circle cx="213" cy="132" r="6" fill={INK} />
      </g>
    );
  const mouth =
    variant === 'happy' ? (
      <path d="M150,180 Q180,206 210,180" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    ) : variant === 'shocked' ? (
      <ellipse cx="180" cy="188" rx="12" ry="16" fill="#7A3B2E" stroke={INK} strokeWidth={4} />
    ) : (
      <ellipse cx="180" cy="188" rx="16" ry={ry} fill="#7A3B2E" stroke={INK} strokeWidth={4} />
    );
  return (
    <svg viewBox="0 0 420 540" width="100%" height="100%">
      <g transform={`translate(0 ${bob})`}>
        <rect x="110" y="470" width="62" height="62" rx="10" fill="#3D405B" stroke={INK} strokeWidth={5} />
        <rect x="190" y="470" width="62" height="62" rx="10" fill="#3D405B" stroke={INK} strokeWidth={5} />
        <path
          d="M70,270 Q180,230 290,270 L300,520 L60,520 Z"
          fill="#2A9D8F"
          stroke={INK}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        {arm === 'point' ? (
          <g>
            <rect x="272" y="280" width="110" height="26" rx="13" fill="#2A9D8F" stroke={INK} strokeWidth={5} transform="rotate(-18 272 293)" />
            <circle cx="386" cy="248" r="15" fill="#F2C49B" stroke={INK} strokeWidth={5} />
          </g>
        ) : arm === 'shrug' ? (
          <g>
            <rect x="52" y="280" width="26" height="90" rx="13" fill="#2A9D8F" stroke={INK} strokeWidth={5} transform="rotate(24 65 290)" />
            <rect x="282" y="280" width="26" height="90" rx="13" fill="#2A9D8F" stroke={INK} strokeWidth={5} transform="rotate(-24 295 290)" />
          </g>
        ) : (
          <g>
            <rect x="56" y="280" width="26" height="130" rx="13" fill="#2A9D8F" stroke={INK} strokeWidth={5} />
            <rect x="278" y="280" width="26" height="130" rx="13" fill="#2A9D8F" stroke={INK} strokeWidth={5} />
          </g>
        )}
        <rect x="163" y="205" width="34" height="52" fill="#F2C49B" stroke={INK} strokeWidth={5} />
        <circle cx="180" cy="130" r="88" fill="#F2C49B" stroke={INK} strokeWidth={6} />
        <path
          d="M92,132 Q88,38 180,36 Q272,38 268,132 Q244,68 180,66 Q116,68 92,132 Z"
          fill="#3B2F2F"
          stroke={INK}
          strokeWidth={5}
          strokeLinejoin="round"
        />
        {eyes}
        <g stroke={INK} strokeWidth={5} strokeLinecap="round">
          <line x1="128" y1="102" x2="162" y2="98" />
          <line x1="198" y1="98" x2="232" y2="102" />
        </g>
        {mouth}
      </g>
    </svg>
  );
};

// ---------------- BOTO (maskot robot bulat, orisinal) ----------------
export type BotoVariant = 'neutral' | 'deadpan' | 'happy';

export const Boto: React.FC<{
  variant?: BotoVariant;
  talking?: boolean;
  frame: number;
}> = ({variant = 'neutral', talking = false, frame}) => {
  const bob = talking ? Math.sin(frame * 0.5) * 3 : Math.sin(frame * 0.12) * 4;
  const ry = mouthRy(talking, frame);
  return (
    <svg viewBox="0 0 320 360" width="100%" height="100%">
      <g transform={`translate(0 ${bob})`}>
        <line x1="42" y1="210" x2="14" y2="260" stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <line x1="278" y1="210" x2="306" y2="260" stroke={INK} strokeWidth={9} strokeLinecap="round" />
        <circle cx="14" cy="262" r="11" fill="#5B8DEF" stroke={INK} strokeWidth={4} />
        <circle cx="306" cy="262" r="11" fill="#5B8DEF" stroke={INK} strokeWidth={4} />
        <ellipse cx="160" cy="200" rx="126" ry="122" fill="#5B8DEF" stroke={INK} strokeWidth={6} />
        <ellipse cx="160" cy="248" rx="72" ry="52" fill="#8FB4F5" />
        <g>
          <circle cx="120" cy="150" r="26" fill="#fff" stroke={INK} strokeWidth={5} />
          <circle cx="200" cy="150" r="26" fill="#fff" stroke={INK} strokeWidth={5} />
          <circle cx="122" cy="154" r="11" fill={INK} />
          <circle cx="198" cy="154" r="11" fill={INK} />
          {variant === 'deadpan' && (
            <g>
              <rect x="94" y="118" width="52" height="14" fill="#5B8DEF" />
              <rect x="174" y="118" width="52" height="14" fill="#5B8DEF" />
            </g>
          )}
        </g>
        {variant === 'deadpan' && !talking ? (
          <line x1="146" y1="228" x2="174" y2="228" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        ) : variant === 'happy' ? (
          <path d="M132,222 Q160,246 188,222" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
        ) : (
          <ellipse cx="160" cy="228" rx="15" ry={ry} fill="#7A3B2E" stroke={INK} strokeWidth={4} />
        )}
        <ellipse cx="110" cy="322" rx="26" ry="12" fill="#3F6FBF" stroke={INK} strokeWidth={4} />
        <ellipse cx="210" cy="322" rx="26" ry="12" fill="#3F6FBF" stroke={INK} strokeWidth={4} />
      </g>
    </svg>
  );
};
