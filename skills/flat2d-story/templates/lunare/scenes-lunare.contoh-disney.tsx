import React from 'react';
import {interpolate, staticFile, useCurrentFrame, Video} from 'remotion';
import {
  Background,
  BigNum,
  Card,
  CardProgress,
  CheckIcon,
  CheckRow,
  Chip,
  Counter,
  CursorL,
  FONT_MONO,
  FONT_SCRIPT,
  L,
  MacWindow,
  Pop,
  SceneHead,
  StampL,
  TopPill,
} from './lunare';

// ============================================================
// Scene gaya @lunareaii (rebuild 11 Des 2026). Timing, audio,
// words TIDAK berubah — beat di-anchor ke frame kata dari
// words.json (lihat SCRIPT.md storyboard v3). Layout: pil atas
// y78, header y232, kartu y560, caption pil bawah (di MainLunare).
// ============================================================

const CardZone: React.FC<{children: React.ReactNode; top?: number}> = ({children, top = 560}) => (
  <div
    style={{
      position: 'absolute',
      top,
      left: 64,
      right: 64,
      zIndex: 4,
      display: 'flex',
      flexDirection: 'column',
      gap: 36,
    }}
  >
    {children}
  </div>
);

// Inset klip video rounded di dalam kartu (muted, loop).
const ClipInset: React.FC<{src: string; from: number; dur: number; height?: number}> = ({
  src,
  from,
  dur,
  height = 260,
}) => (
  <div
    style={{
      borderRadius: 24,
      overflow: 'hidden',
      height,
      border: `2px solid ${L.cardBorder}`,
      background: '#0B1226',
    }}
  >
    <Video
      src={staticFile(src)}
      startFrom={from}
      volume={0}
      style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}}
    />
  </div>
);

// Area angka besar dengan ruang tetap (tidak menggeser layout
// saat angka pop mengikuti kata narasi).
const BigSlot: React.FC<{children: React.ReactNode; minHeight?: number}> = ({
  children,
  minHeight = 224,
}) => (
  <div
    style={{
      minHeight,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    {children}
  </div>
);

const Divider: React.FC = () => (
  <div style={{height: 2, background: '#EDF2F9', margin: '10px 0'}} />
);

// ---- S1 HOOK (0–450, L01) ----
export const Scene1L: React.FC = () => (
  <>
    <Background watermark="TOY STORY" scriptMark="Meledak" />
    <TopPill text="BAB 01 • TOY STORY" at={4} />
    <SceneHead
      eyebrow="TAHUN 1995 • FILM PERTAMA 100% CGI"
      lines={[[{t: 'Toy Story '}, {t: 'Meledak.', script: true}]]}
      at={10}
      fontSize={96}
    />
    <CardZone top={540}>
      <div style={{position: 'relative'}}>
        <MacWindow title="toy-story-1995.mov" at={30} pad={40}>
          <ClipInset src="clips/cinema-7233647.mp4" from={30} dur={420} height={252} />
          <div style={{height: 30}} />
          <BigSlot minHeight={216}>
            <BigNum
              value={<Counter to={373} start={197} end={287} prefix="$" suffix=" JT" fontSize={138} />}
              label="BOX OFFICE DUNIA • 1995"
              at={197}
              fontSize={138}
            />
          </BigSlot>
          <CheckRow label="Tahun rilis" value="1995" at={60} />
          <CheckRow label="Film" value="TOY STORY" at={106} />
          <CheckRow label="Teknologi" value="100% CGI" at={173} valueColor={L.teal} last />
        </MacWindow>
        <div style={{position: 'absolute', bottom: -34, right: 36, transform: 'rotate(-3deg)'}}>
          <Chip text="DISNEY KETAR-KETIR" at={400} bg={L.red} fontSize={34} />
        </div>
      </div>
    </CardZone>
  </>
);

// ---- S2 RAJA LAMA (450–912, L02) ----
export const Scene2L: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      <Background watermark="DISNEY" scriptMark="70 Tahun" />
      <TopPill text="BAB 02 • RAJA LAMA" at={454} />
      <SceneHead
        eyebrow="SEJAK 1937 • ERA KEEMASAN"
        lines={[[{t: 'Raja Animasi '}, {t: '70 Tahun.', script: true, pill: L.teal}]]}
        at={460}
        fontSize={84}
      />
      <CardZone top={540}>
        <MacWindow title="timeline-disney" at={480} pad={40}>
          <ClipInset src="clips/steamboat-willie-1928.mp4" from={480} dur={432} height={252} />
          <div style={{height: 26}} />
          <CheckRow label="1937" value="SNOW WHITE" at={556} />
          <CheckRow label="Era 90-an" value="MASA KEEMASAN" at={644} valueColor={L.teal} />
          <CheckRow
            label="2000-an"
            value="FILM 2D FLOP"
            at={762}
            icon="cross"
            valueColor={L.red}
            strike={frame >= 824}
            last
          />
        </MacWindow>
      </CardZone>
    </>
  );
};

// ---- S3 ANAK KECIL (912–1350, L03) ----
export const Scene3L: React.FC = () => (
  <>
    <Background watermark="PIXAR" scriptMark="$10 Juta" />
    <TopPill text="BAB 03 • ANAK KECIL" at={916} />
    <SceneHead
      eyebrow="1986 • DARI LUCASFILM"
      lines={[[{t: 'Dibeli Cuma '}, {t: '$10 Juta.', script: true}]]}
      at={922}
      fontSize={88}
    />
    <CardZone top={560}>
      <MacWindow title="pixar-1986" at={942}>
        <BigSlot>
          <BigNum
            value={<Counter to={10} start={1088} end={1178} prefix="$" suffix=" JT" fontSize={150} />}
            label="HARGA BELI DIVISI GRAFIS"
            at={1088}
            fontSize={150}
          />
        </BigSlot>
        <CheckRow label="Dibeli Steve Jobs" value="1986" at={1064} />
        <CheckRow label="Rugi" value="9 TAHUN" at={1145} icon="cross" valueColor={L.red} />
        <CheckRow
          label="Bakar duit sendiri"
          value="$50 JT+"
          at={1277}
          icon="none"
          valueColor={L.red}
          last
        />
        <CardProgress at={1277} dur={55} pct={100} label="9 tahun rugi, Jobs tetap bakar duit" />
      </MacWindow>
    </CardZone>
  </>
);

// ---- S4 TIDAK ADIL (1350–1805, L04) ----
const SplitBar: React.FC<{at: number}> = ({at}) => {
  const frame = useCurrentFrame();
  const w = interpolate(frame, [at, at + 55], [0, 12.5], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  if (frame < at) {
    return null;
  }
  return (
    <div>
      <div
        style={{
          display: 'flex',
          height: 64,
          borderRadius: 20,
          overflow: 'hidden',
          border: `2px solid ${L.cardBorder}`,
        }}
      >
        <div
          style={{
            width: `${w}%`,
            background: `linear-gradient(90deg, ${L.blue}, ${L.teal})`,
          }}
        />
        <div style={{flex: 1, background: '#E8EEF7'}} />
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginTop: 14,
          fontSize: 30,
          fontWeight: 800,
          letterSpacing: 2,
        }}
      >
        <span style={{color: L.blue}}>PIXAR 12,5%</span>
        <span style={{color: L.muted2}}>DISNEY SISANYA</span>
      </div>
    </div>
  );
};

export const Scene4L: React.FC = () => (
  <>
    <Background watermark="KONTRAK" scriptMark="12,5%" />
    <TopPill text="BAB 04 • KONTRAK" at={1354} />
    <SceneHead
      eyebrow="TOY STORY • $373 JUTA"
      lines={[[{t: 'Pixar Cuma '}, {t: '12,5%.', script: true, pill: L.teal}]]}
      at={1360}
      fontSize={92}
    />
    <CardZone top={560}>
      <Card at={1380}>
        <BigSlot>
          <BigNum value="12,5%" label="BAGIAN PIXAR DARI TIKET" at={1608} color={L.teal} />
        </BigSlot>
        <div style={{height: 34}} />
        <SplitBar at={1608} />
        <div style={{height: 26}} />
        <CheckRow label="Pixar dapat" value="$12 JT" at={1675} />
        <CheckRow label="Disney" value="SISANYA" at={1726} icon="none" valueColor={L.muted} last />
      </Card>
      <Chip text="SISANYA? PUNYA DISNEY." at={1739} />
    </CardZone>
  </>
);

// ---- S5 PERANG DINGIN (1805–2156, L05) ----
const MonoRow: React.FC<{
  k: string;
  v: string;
  at: number;
  vColor?: string;
  last?: boolean;
}> = ({k, v, at, vColor = '#E2E8F0', last = false}) => (
  <Pop at={at} dy={16}>
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'baseline',
        gap: 24,
        padding: '24px 4px',
        borderBottom: last ? 'none' : '2px solid #1E2A4A',
        fontFamily: FONT_MONO,
      }}
    >
      <span style={{fontSize: 34, color: '#7C8DB0'}}>{k}</span>
      <span style={{fontSize: 42, fontWeight: 700, color: vColor, textAlign: 'right'}}>{v}</span>
    </div>
  </Pop>
);

export const Scene5L: React.FC = () => (
  <>
    <Background watermark="CIRCLE 7" scriptMark="Balas Dendam" />
    <TopPill text="BAB 05 • PERANG DINGIN" at={1809} />
    <SceneHead
      eyebrow="2004 • PUTUS KONTRAK"
      lines={[[{t: 'Disney '}, {t: 'Balas Dendam.', script: true, pill: L.teal}]]}
      at={1815}
      fontSize={88}
    />
    <CardZone top={580}>
      <div style={{position: 'relative'}}>
        <MacWindow title="memo-internal.txt" at={1835} dark>
          <div
            style={{
              fontFamily: FONT_MONO,
              color: '#5EEAD4',
              fontSize: 32,
              fontWeight: 700,
              letterSpacing: 3,
              marginBottom: 18,
            }}
          >
            {'// STUDIO BARU'}
          </div>
          <MonoRow k="STUDIO:" v="CIRCLE 7" at={1999} vColor="#7DD3FC" />
          <MonoRow k="PROYEK:" v="TOY STORY 3" at={2048} />
          <MonoRow k="" v="MONSTERS INC. 2" at={2067} />
          <MonoRow k="" v="FINDING NEMO 2" at={2078} last />
        </MacWindow>
        <div style={{position: 'absolute', bottom: -42, left: 44}}>
          <StampL text="TANPA PIXAR" at={2086} />
        </div>
      </div>
    </CardZone>
  </>
);

// Placeholder harga S6: slot angka tidak kosong selama menunggu
// kata "tujuh koma empat" — tanda tanya pudar, diganti counter.
const PricePlaceholder: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame >= 2470) {
    return null;
  }
  return (
    <Pop at={2300}>
      <div style={{textAlign: 'center'}}>
        <div
          style={{
            color: '#C3D2E8',
            fontSize: 150,
            fontWeight: 800,
            lineHeight: 1.02,
            letterSpacing: -2,
          }}
        >
          $ ?,? M
        </div>
        <div
          style={{
            color: '#9DB4D0',
            fontSize: 30,
            fontWeight: 700,
            letterSpacing: 4,
            marginTop: 10,
          }}
        >
          HARGA BELI PIXAR • 2006
        </div>
      </div>
    </Pop>
  );
};

// ---- S6 PLOT TWIST (2156–2561, L06) ----
export const Scene6L: React.FC = () => (
  <>
    <Background watermark="AKUISISI" scriptMark="Beli Saja" />
    <TopPill text="BAB 06 • PLOT TWIST" at={2160} />
    <SceneHead
      eyebrow="BOS GANTI • 2006"
      lines={[[{t: 'Daripada Musuhan,'}], [{t: 'Beli Saja.', script: true}]]}
      at={2166}
      fontSize={92}
    />
    <CardZone top={680}>
      <MacWindow title="pergantian-bos" at={2186}>
        <CheckRow label="Eisner" value="OUT" at={2239} icon="cross" valueColor={L.red} />
        <CheckRow label="Iger" value="IN" at={2270} valueColor={L.green} last />
        <Divider />
        <BigSlot>
          <PricePlaceholder />
          <BigNum
            value={
              <Counter to={7.4} start={2470} end={2545} prefix="$" suffix=" M" decimals={1} />
            }
            label="HARGA BELI PIXAR • 2006"
            at={2470}
          />
        </BigSlot>
      </MacWindow>
    </CardZone>
    <CursorL from={[900, 1320]} to={[690, 1120]} moveAt={2436} clickAt={2470} hideAt={2560} />
  </>
);

// ---- S7 YANG KALAH MIMPIN (2561–3227, L07+L08) ----
const MiniCard: React.FC<{
  title: string;
  value: string;
  sub: string;
  at: number;
  color?: string;
}> = ({title, value, sub, at, color = L.blue}) => (
  <Pop at={at} dy={40} style={{flex: 1, display: 'flex'}}>
    <div
      style={{
        flex: 1,
        background: L.card,
        border: `2px solid ${L.cardBorder}`,
        borderRadius: 36,
        padding: '36px 30px',
        boxShadow: '0 28px 70px rgba(30,60,120,0.14)',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 12,
          color: L.muted,
          fontSize: 30,
          fontWeight: 800,
          letterSpacing: 3,
        }}
      >
        <CheckIcon size={34} />
        {title}
      </div>
      <div
        style={{
          color,
          fontSize: 88,
          fontWeight: 800,
          letterSpacing: -1.5,
          lineHeight: 1.1,
          marginTop: 16,
        }}
      >
        {value}
      </div>
      <div style={{color: L.muted2, fontSize: 30, fontWeight: 700, letterSpacing: 3, marginTop: 8}}>
        {sub}
      </div>
    </div>
  </Pop>
);

export const Scene7L: React.FC = () => (
  <>
    <Background watermark="FROZEN" scriptMark="Mimpin" />
    <TopPill text="BAB 07 • MIMPIN" at={2565} />
    <SceneHead
      eyebrow="PIMPINAN BARU • DISNEY ANIMATION"
      lines={[[{t: 'Bos Pixar '}, {t: 'Mimpin.', script: true, pill: L.teal}]]}
      at={2571}
      fontSize={92}
    />
    <CardZone top={560}>
      <Card at={2591}>
        <CheckRow label="Circle 7" value="DITUTUP" at={2629} icon="cross" valueColor={L.red} />
        <CheckRow label="Presiden Studio" value="ED CATMULL" at={2759} />
        <CheckRow label="Chief Creative" value="JOHN LASSETER" at={2784} valueColor={L.blue} last />
      </Card>
      <div style={{display: 'flex', gap: 32}}>
        <MiniCard title="FROZEN" value="$1,28 M" sub="2013" at={2957} color={L.blue} />
        <MiniCard title="TOY STORY 3" value="$1,07 M" sub="YANG ASLI" at={3123} color={L.teal} />
      </div>
    </CardZone>
  </>
);

// ---- S8 PENUTUP (3227–3814, L09+L10) ----
export const Scene8L: React.FC = () => {
  const frame = useCurrentFrame();
  const out = interpolate(frame, [3599, 3629], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const inP = interpolate(frame, [3609, 3649], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <>
      <Background watermark="SATU ATAP" scriptMark="Paling Kuat" />
      <div style={{opacity: out}}>
        <TopPill text="BAB 08 • SATU ATAP" at={3231} />
        <SceneHead
          eyebrow="2024 • INSIDE OUT 2"
          lines={[[{t: 'Inside Out 2 '}, {t: '$1,7 Miliar.', script: true}]]}
          at={3237}
          fontSize={80}
        />
        <CardZone top={560}>
          <Card at={3257}>
            <BigSlot>
              <BigNum value="$1,7 M" label="INSIDE OUT 2 • 2024" at={3350} />
            </BigSlot>
            <Divider />
            <CheckRow label="Disney" value="RAJA LAMA" at={3420} />
            <CheckRow label="Pixar" value="ANAK KECIL" at={3454} />
            <CheckRow label="Sekarang" value="SATU ATAP" at={3501} valueColor={L.teal} last />
          </Card>
        </CardZone>
      </div>
      {frame >= 3609 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '0 72px',
            opacity: inP,
            transform: `translateY(${(1 - inP) * 40}px) scale(${0.96 + 0.04 * inP})`,
            zIndex: 7,
          }}
        >
          <div
            style={{
              background: L.card,
              border: `2px solid ${L.cardBorder}`,
              borderRadius: 48,
              padding: '72px 64px',
              boxShadow: '0 40px 110px rgba(30,60,120,0.20)',
              textAlign: 'center',
              width: '100%',
            }}
          >
            <div
              style={{
                color: L.muted,
                fontSize: 30,
                fontWeight: 800,
                letterSpacing: 6,
                marginBottom: 30,
              }}
            >
              DISNEY HAMPIR BUNUH PIXAR
            </div>
            <div style={{fontSize: 64, fontWeight: 800, color: L.ink, lineHeight: 1.3}}>
              Yang menang bukan yang{' '}
              <span style={{color: L.red, textDecoration: 'line-through', textDecorationThickness: 7}}>
                paling besar
              </span>
              .
            </div>
            <div
              style={{
                fontFamily: FONT_SCRIPT,
                fontStyle: 'italic',
                fontWeight: 700,
                fontSize: 92,
                color: '#FFFFFF',
                background: L.blue,
                borderRadius: 32,
                padding: '10px 44px 24px',
                marginTop: 40,
                display: 'inline-block',
                boxShadow: '0 18px 44px rgba(37,99,235,0.32)',
              }}
            >
              Yang ceritanya paling kuat.
            </div>
            <div
              style={{
                marginTop: 48,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 26,
                fontSize: 40,
                fontWeight: 800,
                color: L.navy,
              }}
            >
              <span>
                1986: <span style={{color: L.blue}}>$10 JT</span>
              </span>
              <span style={{color: L.muted2}}>→</span>
              <span>
                2006: <span style={{color: L.teal}}>$7,4 M</span>
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
};
