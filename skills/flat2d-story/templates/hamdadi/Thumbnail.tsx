import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {H} from './hamdadi';
import thumb from './thumbnail.json';

// Thumbnail still 1080x1920 (BUKAN video) — cover TikTok / Shorts.
// Data dari src/thumbnail.json (judul hook + angka terbesar + foto BUKTI).
// Render: npx remotion still src/index.ts Thumbnail output/thumbnail.jpg
// atau: bash <skill>/scripts/thumbnail.sh <project-dir> output/thumbnail.jpg
// Aturan (9 Des 2026): tanpa watermark, tanpa label bagian (HOOK dsb.),
// tanpa progress bar. Judul maks 2 baris, kata kunci kuning, harus kebaca
// di 270x480 (cek output/thumbnail-small.jpg).
// Semua elemen STATIS (tanpa spring) — still di-render di frame 0, jadi
// komponen animasi (Pop, Counter, PhotoCardDark) TIDAK dipakai di sini.
export const Thumbnail: React.FC = () => {
  const photo = (thumb.photo || '').trim();
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${H.bg} 0%, ${H.bg2} 100%)`,
        fontFamily: 'sans-serif',
      }}
    >
      {/* glow ambient statis */}
      <div
        style={{
          position: 'absolute',
          width: 800,
          height: 800,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(255,212,0,0.07) 0%, rgba(255,212,0,0) 70%)',
          left: -200,
          top: -150,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 900,
          height: 900,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(139,26,26,0.08) 0%, rgba(139,26,26,0) 70%)',
          right: -250,
          bottom: -200,
        }}
      />
      {/* angka hook raksasa */}
      <div style={{position: 'absolute', top: 190, left: 60, right: 60, textAlign: 'center'}}>
        <div style={{color: H.yellow, fontSize: 300, fontWeight: 900, lineHeight: 1}}>
          {thumb.bigNumber}
        </div>
        <div
          style={{
            color: H.muted,
            fontSize: 40,
            fontWeight: 800,
            letterSpacing: 3,
            marginTop: 16,
          }}
        >
          {thumb.bigNumberLabel}
        </div>
      </div>
      {/* judul hook, maks 2 baris */}
      <div style={{position: 'absolute', top: 760, left: 60, right: 60, textAlign: 'center'}}>
        {thumb.title.map((line, i) => (
          <div
            key={i}
            style={{color: H.white, fontSize: 76, fontWeight: 900, lineHeight: 1.15}}
          >
            {line}
          </div>
        ))}
      </div>
      {/* foto BUKTI (opsional — kosongkan photo di thumbnail.json kalau tidak ada) */}
      {photo ? (
        <div
          style={{
            position: 'absolute',
            top: 1100,
            left: '50%',
            width: 700,
            transform: 'translateX(-50%)',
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
            }}
          >
            BUKTI
          </div>
          <img
            src={staticFile(photo)}
            style={{width: '100%', display: 'block', borderRadius: 12}}
            alt={thumb.photoCaption || 'Bukti'}
          />
          {thumb.photoCaption ? (
            <div
              style={{
                textAlign: 'center',
                color: H.white,
                fontSize: 28,
                fontWeight: 800,
                marginTop: 10,
              }}
            >
              {thumb.photoCaption}
            </div>
          ) : null}
        </div>
      ) : null}
      {/* garis emas bawah */}
      <div
        style={{
          position: 'absolute',
          left: 60,
          right: 60,
          bottom: 72,
          height: 8,
          borderRadius: 4,
          background: H.gold,
        }}
      />
    </AbsoluteFill>
  );
};
