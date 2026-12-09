import React from 'react';
import {AbsoluteFill, staticFile} from 'remotion';
import {H} from './hamdadi';
import thumb from './thumbnail.json';

// Thumbnail still 1080x1920 (BUKAN video) — cover TikTok / Shorts.
// Gaya: referensi thumbnail Tamayo 9 Des 2026 (contoh "RESTful API") —
// judul di kuas biru, pertanyaan di kuas putih (kata kunci MERAH),
// kartu foto "BUKTI", poin ceklis hijau, badge kuning, gelombang biru.
// Data dari src/thumbnail.json:
//   bigNumber + bigNumberLabel = angka hook raksasa (kuas biru)
//   title (maks 2 baris) = pertanyaan/judul hook (kuas putih)
//   highlight (opsional) = kata di title yang diwarnai merah
//   photo + photoCaption = kartu foto BUKTI (kosongkan photo kalau tidak ada)
//   points (opsional, maks 3) = poin ceklis hijau
//   badge (opsional) = teks badge kuning, mis. "Mudah Dipahami!"
// Render: npx remotion still src/index.ts Thumbnail output/thumbnail.jpg
// atau: bash <skill>/scripts/thumbnail.sh <project-dir> output/thumbnail.jpg
// Aturan: tanpa watermark, tanpa label bagian (HOOK dsb.), tanpa
// progress bar. Judul + angka harus kebaca di 270x480
// (cek output/thumbnail-small.jpg).
// Semua elemen STATIS (tanpa spring) — still di-render di frame 0, jadi
// komponen animasi (Pop, Counter, PhotoCardDark) TIDAK dipakai di sini.
const BLUE = '#1E7BFF';
const NAVY_TOP = '#050D1F';
const NAVY_BOTTOM = '#0A1E42';
const RED = '#E11D2E';
const GREEN = '#22C55E';

const renderLine = (line: string, highlight: string) => {
  if (!highlight || !line.includes(highlight)) {
    return <span>{line}</span>;
  }
  const parts = line.split(highlight);
  return (
    <span>
      {parts.map((part, i) => (
        <span key={i}>
          {part}
          {i < parts.length - 1 && <span style={{color: RED}}>{highlight}</span>}
        </span>
      ))}
    </span>
  );
};

export const Thumbnail: React.FC = () => {
  const photo = (thumb.photo || '').trim();
  const highlight = (thumb as {highlight?: string}).highlight || '';
  const points = ((thumb as {points?: string[]}).points || []).slice(0, 3);
  const badge = ((thumb as {badge?: string}).badge || '').trim();
  const kicker = ((thumb as {kicker?: string}).kicker || '').trim();
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${NAVY_TOP} 0%, ${NAVY_BOTTOM} 100%)`,
        fontFamily: "'Poppins', sans-serif",
        overflow: 'hidden',
      }}
    >
      {/* Font thumbnail (9 Des 2026 — disamakan dengan referensi Tamayo):
          display = Montserrat Black (miring untuk angka), body = Poppins.
          File di public/fonts/ (OFL, boleh didistribusikan), dimuat via
          @font-face — jangan ganti ke sans-serif generik. */}
      <style>{`
        @font-face { font-family: 'Montserrat'; src: url(${staticFile('fonts/Montserrat.ttf')}) format('truetype'); font-weight: 100 900; font-style: normal; }
        @font-face { font-family: 'Montserrat'; src: url(${staticFile('fonts/Montserrat-Italic.ttf')}) format('truetype'); font-weight: 100 900; font-style: italic; }
        @font-face { font-family: 'Poppins'; src: url(${staticFile('fonts/Poppins-Bold.ttf')}) format('truetype'); font-weight: 700; font-style: normal; }
        @font-face { font-family: 'Poppins'; src: url(${staticFile('fonts/Poppins-ExtraBold.ttf')}) format('truetype'); font-weight: 800; font-style: normal; }
      `}</style>
      {/* glow biru + garis diagonal */}
      <div
        style={{
          position: 'absolute',
          width: 900,
          height: 900,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(30,123,255,0.22) 0%, rgba(30,123,255,0) 70%)',
          right: -250,
          top: -150,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 700,
          height: 700,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(30,123,255,0.14) 0%, rgba(30,123,255,0) 70%)',
          left: -200,
          bottom: 100,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 1400,
          height: 26,
          background: 'rgba(255,255,255,0.04)',
          transform: 'rotate(-18deg)',
          left: -200,
          top: 420,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 1400,
          height: 14,
          background: 'rgba(255,255,255,0.03)',
          transform: 'rotate(-18deg)',
          left: -200,
          top: 470,
        }}
      />
      {/* baris atas (opsional — hanya kalau kicker diisi): label kategori
          kiri + ikon server kanan, seperti strip atas referensi */}
      {kicker ? (
        <div
          style={{
            position: 'absolute',
            top: 48,
            left: 60,
            right: 60,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              color: H.yellow,
              fontFamily: "'Poppins', sans-serif",
              fontSize: 30,
              fontWeight: 800,
              letterSpacing: 4,
            }}
          >
            {kicker}
          </div>
          <div style={{display: 'flex', flexDirection: 'column', gap: 5}}>
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  width: 54,
                  height: 16,
                  borderRadius: 4,
                  background: BLUE,
                  border: `2px solid rgba(255,255,255,0.35)`,
                  display: 'flex',
                  alignItems: 'center',
                  paddingLeft: 6,
                  gap: 4,
                }}
              >
                <div
                  style={{width: 6, height: 6, borderRadius: '50%', background: '#7DD3FC'}}
                />
                <div
                  style={{width: 6, height: 6, borderRadius: '50%', background: '#7DD3FC'}}
                />
              </div>
            ))}
          </div>
        </div>
      ) : null}
      {/* kuas biru: angka hook raksasa */}
      <div
        style={{
          position: 'absolute',
          top: 150,
          left: 55,
          right: 55,
          background: BLUE,
          borderRadius: '255px 18px 225px 18px / 18px 225px 18px 255px',
          transform: 'rotate(-1.2deg)',
          textAlign: 'center',
          padding: '30px 20px 26px',
        }}
      >
        <div
          style={{
            color: '#FFFFFF',
            fontFamily: "'Montserrat', 'Arial Black', Impact, sans-serif",
            fontSize: 260,
            fontWeight: 900,
            fontStyle: 'italic',
            lineHeight: 1,
          }}
        >
          {thumb.bigNumber}
        </div>
        <div
          style={{
            color: 'rgba(255,255,255,0.9)',
            fontFamily: "'Poppins', sans-serif",
            fontSize: 38,
            fontWeight: 800,
            letterSpacing: 3,
            marginTop: 14,
          }}
        >
          {thumb.bigNumberLabel}
        </div>
      </div>
      {/* garis kuas kuning di bawah kuas biru */}
      <div
        style={{
          position: 'absolute',
          top: 540,
          left: 120,
          right: 120,
          height: 18,
          background: H.yellow,
          borderRadius: '255px 15px 225px 15px / 15px 225px 15px 255px',
          transform: 'rotate(-1deg)',
        }}
      />
      {/* kuas putih: judul hook (kata highlight merah) */}
      <div
        style={{
          position: 'absolute',
          top: 590,
          left: 55,
          right: 55,
          background: '#FFFFFF',
          borderRadius: '18px 225px 18px 255px / 255px 18px 225px 18px',
          transform: 'rotate(0.8deg)',
          textAlign: 'center',
          padding: '26px 24px',
        }}
      >
        {thumb.title.map((line, i) => (
          <div
            key={i}
            style={{
              color: '#111111',
              fontFamily: "'Montserrat', 'Arial Black', Impact, sans-serif",
              fontSize: 64,
              fontWeight: 900,
              lineHeight: 1.2,
            }}
          >
            {renderLine(line, highlight)}
          </div>
        ))}
      </div>
      {/* kartu foto BUKTI (opsional) — crop lebar seperti baris ilustrasi
          referensi (foto 4:3 di-crop cover ke ~2:1) */}
      {photo ? (
        <div
          style={{
            position: 'absolute',
            top: 850,
            left: '50%',
            width: 780,
            transform: 'translateX(-50%)',
            background: '#131A2A',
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
            style={{
              width: '100%',
              height: 400,
              objectFit: 'cover',
              display: 'block',
              borderRadius: 12,
            }}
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
      {/* poin ceklis hijau */}
      <div style={{position: 'absolute', top: 1380, left: 60}}>
        {points.map((point, i) => (
          <div key={i} style={{display: 'flex', alignItems: 'center', marginBottom: 18}}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                background: GREEN,
                color: '#FFFFFF',
                fontSize: 30,
                fontWeight: 900,
                textAlign: 'center',
                lineHeight: '44px',
                marginRight: 16,
                flexShrink: 0,
              }}
            >
              ✓
            </div>
            <div style={{color: H.white, fontSize: 34, fontWeight: 800}}>{point}</div>
          </div>
        ))}
      </div>
      {/* badge kuning (opsional) */}
      {badge ? (
        <div
          style={{
            position: 'absolute',
            top: 1390,
            right: 55,
            background: H.yellow,
            borderRadius: '50%',
            transform: 'rotate(-4deg)',
            textAlign: 'center',
            padding: '26px 34px',
            maxWidth: 360,
            boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
          }}
        >
          <div style={{color: '#111111', fontSize: 34, fontWeight: 900, lineHeight: 1.15}}>
            {badge}
          </div>
        </div>
      ) : null}
      {/* gelombang biru bawah */}
      <svg
        style={{position: 'absolute', left: 0, right: 0, bottom: 0, width: '100%', height: 110}}
        viewBox="0 0 1080 110"
        preserveAspectRatio="none"
      >
        <path d="M0,60 Q270,0 540,50 T1080,40 V110 H0 Z" fill="#1D4ED8" opacity={0.9} />
      </svg>
    </AbsoluteFill>
  );
};
