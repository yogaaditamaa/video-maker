import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import timing from './timing.json';
import wordsData from './words.json';
import {
  BarRow,
  BigNumberDark,
  Counter,
  Cursor,
  FlowDiagram,
  FloatChip,
  GoldBox,
  H,
  KVRow,
  ManagerSlot,
  Panel,
  PhotoCardDark,
  Pop,
  SceneHeader,
  StadiumCutaway,
  Stamp,
  Toggle,
  TrophyRow,
} from './hamdadi';

// Rebuild MU Glazer gaya `hamdadi-dark-motion` (ala @hamdadi.ngoprek).
// Naskah + angka + audio SAMA seperti v1 diorama (SCRIPT.md) — yang
// berubah hanya visualnya. Caption kata-per-kata di bawah berasal dari
// words.json (timestamp Whisper, teks naskah) dan di-render global di
// Main.tsx, bukan per scene.

const S = timing.scenes;
const WORDS = wordsData as unknown as Record<string, {w: string; f0: number; f1: number}[]>;
const zonkAt =
  WORDS.L07.find((w) => w.w.replace(/[.,?!]/g, '') === 'hasilnya')?.f0 ?? S.S6.lines[0].start + 280;

// ---------------- SCENE 1 — HOOK: counter 13 + trofi kosong + foto udara ----------------
export const Scene1: React.FC<{frame: number}> = ({frame}) => {
  const [l1] = S.S1.lines;
  void frame;
  return (
    <>
      <SceneHeader lines={['13 TAHUN PUASA GELAR,', 'SALAH SIAPA?']} at={S.S1.start} />
      <div
        style={{
          position: 'absolute',
          top: 470,
          left: 0,
          right: 0,
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'center',
          gap: 26,
        }}
      >
        <Counter to={13} start={l1.start + 10} end={l1.start + 90} fontSize={250} color={H.yellow} />
        <span style={{color: H.white, fontSize: 90, fontWeight: 900}}>TAHUN</span>
      </div>
      <div style={{position: 'absolute', top: 750, left: 0, right: 0}}>
        <TrophyRow at={l1.start + 70} />
      </div>
      <PhotoCardDark
        src="photos/old-trafford-aerial.jpg"
        caption="Old Trafford — dari udara"
        top={890}
        width={460}
        at={l1.start + 100}
      />
    </>
  );
};

// ---------------- SCENE 2 — TAKEOVER 2005: kwitansi + counter + foto Glazer ----------------
export const Scene2: React.FC<{frame: number}> = ({frame}) => {
  const [l2] = S.S2.lines;
  void frame;
  return (
    <>
      <SceneHeader lines={['GLAZER BELI UNITED,', '£790 JUTA']} at={S.S2.start} />
      <div style={{position: 'absolute', top: 470, left: 72, right: 72}}>
        <Pop at={l2.start} dy={30}>
          <Panel title="KWITANSI PEMBELIAN KLUB">
            <KVRow k="PEMBELI" v="KELUARGA GLAZER" at={l2.start + 10} />
            <KVRow k="TAHUN" v="2005" at={l2.start + 20} />
            <KVRow
              k="HARGA"
              v={
                <Counter
                  to={790}
                  start={l2.start + 30}
                  end={l2.start + 120}
                  prefix="£"
                  suffix=" JT"
                  fontSize={84}
                  color={H.yellow}
                />
              }
              at={l2.start + 30}
              big
            />
            <Pop at={l2.start + 130} dy={16}>
              <div style={{textAlign: 'center', marginTop: 24}}>
                <span
                  style={{
                    display: 'inline-block',
                    background: H.yellow,
                    color: '#111111',
                    fontSize: 40,
                    fontWeight: 900,
                    letterSpacing: 2,
                    padding: '16px 44px',
                    borderRadius: 14,
                  }}
                >
                  BELI SEKARANG
                </span>
              </div>
            </Pop>
          </Panel>
        </Pop>
      </div>
      <div style={{position: 'absolute', top: 826, right: 60, zIndex: 3}}>
        <Stamp text="LUNAS ✓" at={l2.start + 150} color={H.green} rotate={-8} fontSize={40} />
      </div>
      <Cursor
        from={[880, 1150]}
        to={[540, 800]}
        moveAt={l2.start + 120}
        clickAt={l2.start + 150}
        hideAt={l2.start + 190}
      />
      <PhotoCardDark
        src="photos/glazer-brothers.webp"
        caption="Joel & Avram Glazer"
        top={890}
        width={540}
        at={l2.start + 110}
      />
    </>
  );
};

// ---------------- SCENE 3 — MEKANISME LBO: LBO + diagram alir + bar utang ----------------
export const Scene3: React.FC<{frame: number}> = ({frame}) => {
  const [l3] = S.S3.lines;
  void frame;
  return (
    <>
      <SceneHeader lines={['UTANG DITEMPEL', 'KE KLUB SENDIRI']} at={S.S3.start} />
      <div style={{position: 'absolute', top: 470, left: 0, right: 0}}>
        <BigNumberDark
          value="LBO"
          label="LEVERAGED BUYOUT — BELI PAKAI UTANG"
          at={l3.start + 6}
          color={H.white}
          fontSize={150}
        />
      </div>
      <div style={{position: 'absolute', top: 710, left: 72, right: 72}}>
        <FlowDiagram at={l3.start + 20} />
      </div>
      <div style={{position: 'absolute', top: 990, left: 72, right: 72}}>
        <BarRow label="UTANG YANG DITEMPEL KE KLUB" value="£600 JT" pct={88} at={l3.start + 50} color={H.red} />
      </div>
      <div style={{position: 'absolute', top: 1140, left: 72, right: 72}}>
        <GoldBox at={l3.start + 70}>UTANG DITEMPEL KE KLUB — BUKAN KE PEMBELI</GoldBox>
      </div>
    </>
  );
};

// ---------------- SCENE 4 — BUNGA MENCEKIK: 14,25% + bar + kartu cicilan ----------------
export const Scene4: React.FC<{frame: number}> = ({frame}) => {
  const [l4] = S.S4.lines;
  void frame;
  return (
    <>
      <SceneHeader lines={['BUNGA 14,25%,', 'UTANG MEMBENGKAK']} at={S.S4.start} />
      <div style={{position: 'absolute', top: 470, left: 0, right: 0}}>
        <BigNumberDark
          value="14,25%"
          label="BUNGA PINJAMAN PIK / TAHUN"
          at={l4.start + 6}
          color={H.yellow}
          fontSize={150}
        />
      </div>
      <div style={{position: 'absolute', top: 700, left: 72, right: 72}}>
        <BarRow label="UTANG KLUB" value="£600 JT → £700 JT+" pct={96} at={l4.start + 30} color={H.red} />
      </div>
      <div style={{position: 'absolute', top: 900, left: 72, right: 72}}>
        <Pop at={l4.start + 60} dy={30}>
          <Panel title="CICILAN PEMBELIAN">
            <KVRow k="YANG BAYAR" v="UNITED" at={l4.start + 70} vColor={H.red} />
            <KVRow k="BUAT DIBELI" v="SENDIRI" at={l4.start + 80} />
            <Pop at={l4.start + 100} dy={16}>
              <div style={{textAlign: 'center', marginTop: 22}}>
                <span
                  style={{
                    display: 'inline-block',
                    background: H.red,
                    color: '#FFFFFF',
                    fontSize: 38,
                    fontWeight: 900,
                    letterSpacing: 2,
                    padding: '14px 40px',
                    borderRadius: 14,
                  }}
                >
                  BAYAR CICILAN
                </span>
              </div>
            </Pop>
          </Panel>
        </Pop>
      </div>
      <Cursor
        from={[880, 1250]}
        to={[540, 1130]}
        moveAt={l4.start + 100}
        clickAt={l4.start + 130}
        hideAt={l4.start + 170}
      />
      <div style={{position: 'absolute', top: 1220, left: 72, right: 72}}>
        <GoldBox at={l4.start + 110}>UNITED BAYAR CICILAN BUAT DIBELI SENDIRI</GoldBox>
      </div>
    </>
  );
};

// ---------------- SCENE 5 — DUIT KELUAR (L05+L06): counter + grafik batang + gold box ----------------
export const Scene5: React.FC<{frame: number}> = ({frame}) => {
  const [l5, l6] = S.S5.lines;
  void frame;
  return (
    <>
      <SceneHeader lines={['BUNGA £1 M+,', 'DIVIDEN £166 JT']} at={S.S5.start} />
      <div style={{position: 'absolute', top: 470, left: 0, right: 0, textAlign: 'center'}}>
        <Counter
          to={1000}
          start={l5.start + 6}
          end={l5.start + 120}
          prefix="£"
          suffix=" JT"
          fontSize={120}
          color={H.red}
        />
        <Pop at={l5.start + 6} dy={10}>
          <div style={{color: H.muted, fontSize: 32, fontWeight: 800, letterSpacing: 2, marginTop: 10}}>
            BUNGA DIBAYAR DALAM 20 TAHUN
          </div>
        </Pop>
        <FloatChip x={110} y={560} phase={0} at={l5.start + 6} />
        <FloatChip x={880} y={520} phase={20} at={l5.start + 6} />
        <FloatChip x={170} y={610} phase={40} at={l5.start + 6} />
        <FloatChip x={830} y={600} phase={60} at={l5.start + 6} />
        {/* y chip dibatasi ≤610: titik terendah chip (container top 470 +
            y + tinggi 56) harus tetap di atas GoldBox (top 1150), supaya
            chip tidak menutupi teks GoldBox saat melayang — ketemu di QA
            varian no-sub, still @71,62 dtk: chip menutupi kata "YANG". */}
      </div>
      <div style={{position: 'absolute', top: 700, left: 72, right: 72}}>
        <Pop at={l5.start} dy={30}>
          <Panel title="UANG KELUAR DARI KLUB">
            <BarRow label="BUNGA 20 TAHUN" value="> £1 M" pct={100} at={l5.start + 6} color={H.red} />
            <BarRow label="DIVIDEN KE GLAZER" value="£166 JT" pct={17} at={l6.start + 6} color={H.red} />
            <BarRow label="TOTAL KELUAR" value="> £1,1 M" pct={100} at={l6.start + 16} color={H.maroonBright} strong />
            <Pop at={l6.start + 30} dy={10}>
              <div style={{textAlign: 'center', color: H.muted2, fontSize: 24, fontWeight: 700, marginTop: 6}}>
                Sumber: laporan keuangan klub • Swiss Ramble • Kieran Maguire
              </div>
            </Pop>
          </Panel>
        </Pop>
      </div>
      <div style={{position: 'absolute', top: 1150, left: 72, right: 72}}>
        <GoldBox at={l6.start + 40}>SATU-SATUNYA KLUB PREMIER LEAGUE YANG RAJIN BAGI DIVIDEN</GoldBox>
      </div>
    </>
  );
};

// ---------------- SCENE 6 — DI LAPANGAN: 8 manajer + 2 kartu stat + foto ----------------
export const Scene6: React.FC<{frame: number}> = ({frame}) => {
  const [l7] = S.S6.lines;
  void frame;
  return (
    <>
      <SceneHeader lines={['GELAR TERAKHIR 2013', '8 MANAJER • £1,275 M']} at={S.S6.start} />
      <div
        style={{
          position: 'absolute',
          top: 470,
          left: 72,
          right: 72,
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 14,
        }}
      >
        {Array.from({length: 8}, (_, i) => (
          <ManagerSlot key={i} n={i + 1} at={l7.start + 6 + i * 8} />
        ))}
      </div>
      <div
        style={{
          position: 'absolute',
          top: 800,
          left: 72,
          right: 72,
          display: 'flex',
          gap: 16,
        }}
      >
        <div style={{flex: 1}}>
          <Pop at={l7.start + 80} dy={20}>
            <Panel>
              <div style={{textAlign: 'center'}}>
                <div style={{color: H.yellow, fontSize: 84, fontWeight: 900, lineHeight: 1}}>2013</div>
                <div style={{color: H.muted, fontSize: 26, fontWeight: 800, marginTop: 10, letterSpacing: 1}}>
                  GELAR LIGA TERAKHIR
                </div>
              </div>
            </Panel>
          </Pop>
        </div>
        <div style={{flex: 1, position: 'relative'}}>
          <Pop at={l7.start + 100} dy={20}>
            <Panel>
              <div style={{textAlign: 'center'}}>
                <div style={{color: H.white, fontSize: 84, fontWeight: 900, lineHeight: 1}}>£1,275 M</div>
                <div style={{color: H.muted, fontSize: 26, fontWeight: 800, marginTop: 10, letterSpacing: 1}}>
                  BELANJA PEMAIN
                </div>
              </div>
            </Panel>
          </Pop>
          <div style={{position: 'absolute', top: -22, right: -6, zIndex: 3}}>
            <Stamp text="ZONK" at={zonkAt} color={H.red} rotate={-10} fontSize={40} />
          </div>
        </div>
      </div>
      <PhotoCardDark
        src="photos/players-dejected.jpg"
        caption="Usai kalah di final"
        top={990}
        width={380}
        at={l7.start + 30}
      />
    </>
  );
};

// ---------------- SCENE 7 — STADION BOBROK: potongan stadion + hujan bocor + 2006 ----------------
export const Scene7: React.FC<{frame: number}> = ({frame}) => {
  const [l8] = S.S7.lines;
  void frame;
  return (
    <>
      <SceneHeader lines={['ATAP BOCOR,', 'TANPA RENOVASI']} at={S.S7.start} />
      <div style={{position: 'absolute', top: 470, left: 72, right: 72}}>
        <Pop at={l8.start} dy={30}>
          <Panel title="OLD TRAFFORD — POTONGAN STADION">
            <StadiumCutaway at={l8.start + 20} />
          </Panel>
        </Pop>
      </div>
      <div style={{position: 'absolute', top: 1000, left: 0, right: 0}}>
        <BigNumberDark value="2006" label="TERAKHIR RENOVASI BESAR" at={l8.start + 6} color={H.white} fontSize={110} />
      </div>
      <div style={{position: 'absolute', top: 1180, left: 72, right: 72}}>
        <Pop at={l8.start + 40} dy={14}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
            <div style={{textAlign: 'center'}}>
              <div style={{width: 22, height: 22, borderRadius: '50%', background: H.yellow, margin: '0 auto'}} />
              <div style={{color: H.white, fontSize: 30, fontWeight: 900, marginTop: 8}}>2006</div>
            </div>
            <div style={{flex: 1, height: 4, background: H.border, borderRadius: 2}} />
            <div style={{textAlign: 'center'}}>
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  border: `3px solid ${H.muted}`,
                  margin: '0 auto',
                }}
              />
              <div style={{color: H.muted, fontSize: 30, fontWeight: 900, marginTop: 8}}>SEKARANG</div>
            </div>
          </div>
          <div style={{textAlign: 'center', color: H.muted, fontSize: 28, fontWeight: 800, marginTop: 12, letterSpacing: 2}}>
            TANPA RENOVASI BESAR
          </div>
        </Pop>
      </div>
    </>
  );
};

// ---------------- SCENE 8 — PENUTUP (L09+L10): pemilik + toggle + foto + kartu penutup ----------------
export const Scene8: React.FC<{frame: number}> = ({frame}) => {
  const [l9, l10] = S.S8.lines;
  const closing = frame >= l10.start + 10;
  const closingOpacity = interpolate(frame, [l10.start + 10, l10.start + 25], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <>
      <SceneHeader lines={['RATCLIFFE 25%,', 'GLAZER TETAP BOS']} at={S.S8.start} />
      <div style={{position: 'absolute', top: 470, left: 72, right: 72, display: 'flex', gap: 16}}>
        <div style={{flex: 1}}>
          <Pop at={l9.start + 6} dy={24}>
            <Panel accent={H.maroonBright}>
              <div style={{color: H.white, fontSize: 54, fontWeight: 900, lineHeight: 1.05}}>GLAZER</div>
              <div style={{color: H.muted, fontSize: 28, fontWeight: 700, marginTop: 8}}>PEMILIK MAYORITAS</div>
              <div style={{color: H.red, fontSize: 32, fontWeight: 900, marginTop: 10}}>TETAP BOS</div>
            </Panel>
          </Pop>
        </div>
        <div style={{flex: 1}}>
          <Pop at={l9.start + 22} dy={24}>
            <Panel accent={H.yellow}>
              <div style={{color: H.white, fontSize: 54, fontWeight: 900, lineHeight: 1.05}}>RATCLIFFE</div>
              <div style={{color: H.muted, fontSize: 28, fontWeight: 700, marginTop: 8}}>INEOS</div>
              <div style={{color: H.yellow, fontSize: 32, fontWeight: 900, marginTop: 10}}>25% • PEGANG SEPAK BOLA</div>
            </Panel>
          </Pop>
        </div>
      </div>
      <div style={{position: 'absolute', top: 700, left: 72, right: 72}}>
        <Pop at={l9.start + 40} dy={16}>
          <div
            style={{
              display: 'flex',
              height: 56,
              borderRadius: 14,
              overflow: 'hidden',
              border: `2px solid ${H.border}`,
            }}
          >
            <div
              style={{
                width: '25%',
                background: H.yellow,
                color: '#111111',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 30,
                fontWeight: 900,
              }}
            >
              25%
            </div>
            <div
              style={{
                width: '75%',
                background: '#2A2A30',
                color: H.white,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 28,
                fontWeight: 800,
              }}
            >
              SISANYA 75% — GLAZER TETAP MAYORITAS
            </div>
          </div>
        </Pop>
      </div>
      <div style={{position: 'absolute', top: 800, left: 72, right: 72}}>
        <Pop at={l9.start + 55} dy={20}>
          <Panel>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <div>
                <div style={{color: H.white, fontSize: 36, fontWeight: 900}}>URUSAN SEPAK BOLA</div>
                <div style={{color: H.muted, fontSize: 28, fontWeight: 700, marginTop: 6}}>
                  DIPEGANG RATCLIFFE / INEOS
                </div>
              </div>
              <Toggle on at={l9.start + 60} />
            </div>
          </Panel>
        </Pop>
      </div>
      <Cursor
        from={[880, 1100]}
        to={[920, 861]}
        moveAt={l9.start + 60}
        clickAt={l9.start + 90}
        hideAt={l9.start + 140}
      />
      <div
        style={{
          opacity: interpolate(frame, [l10.start + 10, l10.start + 25], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        <PhotoCardDark
          src="photos/fans-protest.jpg"
          caption="Protes hijau-emas"
          top={950}
          width={480}
          at={l9.start + 40}
        />
      </div>
      {closing ? (
        <div
          style={{
            position: 'absolute',
            top: 470,
            left: 72,
            right: 72,
            opacity: closingOpacity,
            // Outro blur-zoom (v3): kartu masuk dari blur + scale 1,1
            filter: `blur(${(1 - closingOpacity) * 10}px)`,
            transform: `scale(${1.1 - 0.1 * closingOpacity})`,
            transformOrigin: '50% 30%',
            zIndex: 3,
          }}
        >
          <div
            style={{
              border: `3px solid ${H.gold}`,
              background: '#141417',
              borderRadius: 24,
              padding: '44px 36px',
              boxShadow: '0 16px 40px rgba(0,0,0,0.6)',
            }}
          >
            <div style={{color: H.gold, fontSize: 30, fontWeight: 900, letterSpacing: 4}}>KESIMPULAN</div>
            <div style={{color: H.white, fontSize: 58, fontWeight: 900, lineHeight: 1.15, marginTop: 20}}>
              BUKAN CERITA KLUB YANG KALAH DI LAPANGAN.
            </div>
            <div style={{height: 3, background: H.border, margin: '28px 0'}} />
            <div style={{color: H.white, fontSize: 44, fontWeight: 800, lineHeight: 1.3}}>
              INI CERITA KLUB YANG DIBELI PAKAI UTANGNYA SENDIRI.
            </div>
            <div style={{color: H.yellow, fontSize: 38, fontWeight: 900, marginTop: 28, letterSpacing: 1}}>
              UTANG MASIH ADA • GELAR MASIH PUASA.
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
};
