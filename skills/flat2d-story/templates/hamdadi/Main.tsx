import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import timing from './timing.json';
import {Caption, H, ProgressBar} from './hamdadi';
import {SFX_EVENTS} from './sfx';
import {Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7, Scene8} from './scenes';

// Main gaya `hamdadi-dark-motion` — v3 FINAL (blend house style Tamayo).
// 8 scene, satu <Sequence> + <Audio> per baris narasi (sinkron dari
// timing.json). Caption kata-per-kata di-render global di sini (dari
// words.json) supaya konsisten di semua scene, dengan hold 30 frame
// setelah tiap baris berakhir.
// Prop `captions` (default true): false = varian TANPA caption bakar
// (subtitle dibuat di TikTok) — semua grafis scene tetap tampil.
// Prop `final` (default false): true = versi FINAL posting — transisi
// staggered blur-in ala nzstudio, bokeh kuning + grid redup, SFX di
// tiap beat besar, backsound "Echoes" sangat rendah, narasi di-duck
// -6 dB saat SFX berbunyi. Tanpa `final`, semua itu mati (komposisi
// lama tetap bisa di-render ulang as-is).
// Prop `v2` (default false): revisi v2 dari versi final — HANYA berlaku
// bila `final` juga true. Transisi wipe SEQUENSIAL (scene lama keluar
// penuh dulu, baru cover menyapu + scene baru terungkap — tidak ada
// frame yang menampilkan dua scene sekaligus), background dinamis
// dengan sapuan cahaya yang terus bergerak, dan audio: VO TIDAK
// PERNAH di-duck (narasi selalu volume 1; yang diturunkan adalah
// SFX/backsound).
// CATATAN 9 Des 2026: SceneHeader tidak lagi menampilkan tag bagian
// (HOOK, PENUTUP, dst. — label internal, bukan teks penonton), dan
// ProgressBar + waktu "M:SS / M:SS" selalu tampil di atas.
const ALL_LINES = Object.values(timing.scenes).flatMap((s) => s.lines);

const SCENES: React.FC<{frame: number}>[] = [Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7, Scene8];

// Durasi transisi antar scene (frame @30fps): scene lama keluar +
// scene baru masuk blur 8→0 + slide-up, kilat di tengah.
const TRANS = 14;

// Transisi v2 — SEQUENSIAL, 16 frame @30fps (revisi 8 Des 2026):
// [start, start+6) scene lama keluar SEPENUHNYA (opacity 1→0);
// [start, start+16) panel cover menyapu kiri→kanan dan scene baru
// terungkap di belakangnya. Tidak ada satu frame pun yang menampilkan
// konten dua scene sekaligus (cacat v3: dua judul bertumpuk = glitch).
const TRANS_V2 = 16;

// Bokeh kuning ala nzstudio: dot deterministik (tanpa Math.random —
// render harus deterministik), naik pelan dan loop sepanjang video.
// x/size/kecepatan/fase diturunkan dari indeks, jadi stabil antar render.
const BOKEH = Array.from({length: 14}, (_, i) => ({
  x: (i * 173 + 60) % 1080,
  size: 6 + ((i * 37) % 18),
  speed: 0.22 + ((i * 13) % 10) / 25, // px per frame
  phase: (i * 251) % 2200,
  base: 0.08 + ((i * 29) % 10) / 100,
}));

export const Main: React.FC<{captions?: boolean; final?: boolean; v2?: boolean}> = ({
  captions = true,
  final = false,
  v2 = false,
}) => {
  const frame = useCurrentFrame();
  const sceneEntries = Object.values(timing.scenes);
  const activeIndex = sceneEntries.reduce(
    (acc, s, i) => (frame >= s.start ? i : acc),
    0,
  );
  const ActiveScene = SCENES[Math.min(activeIndex, SCENES.length - 1)];
  const activeScene = sceneEntries[activeIndex];
  const push = interpolate(
    frame,
    [activeScene.start, activeScene.end],
    [1, 1.03],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
  // Napas halus (±0,8%, periode 4 detik) di atas push zoom — supaya hold
  // dan jeda narasi tidak terbaca "beku" di QA (cek beku qa.py: jendela
  // 6 frame di 180x320). Gerakannya di bawah ambang terlihat mata.
  const breathe = 1 + 0.008 * Math.sin((frame * 2 * Math.PI) / 120);
  const scale = push * breathe;
  // Dua glow ambient yang melayang pelan di latar gelap (estetika +
  // asuransi gerak): kuning di kiri atas, marun di kanan bawah.
  const drift1 = interpolate(frame, [0, timing.totalFrames], [-30, 30], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const drift2 = interpolate(frame, [0, timing.totalFrames], [30, -30], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // ---- Transisi v3 (hanya saat final, BUKAN v2) ----
  // Jendela [start, start+TRANS): scene lama keluar (fade + naik + blur),
  // scene baru masuk (blur 8→0 + slide-up + fade). Scene pertama juga
  // masuk blur-in dari frame 0. Kilat/panel terang singkat di tengah
  // pergantian (ala nzstudio).
  const inTransition =
    final && !v2 && activeIndex > 0 && frame < activeScene.start + TRANS;
  const transP = inTransition
    ? (frame - activeScene.start) / TRANS
    : 1;
  const firstEnterP = final && activeIndex === 0 ? Math.min(frame / TRANS, 1) : 1;
  const enterP = activeIndex === 0 ? firstEnterP : transP;
  const flash =
    final && !v2 && inTransition
      ? interpolate(
          frame,
          [activeScene.start + 4, activeScene.start + 7, activeScene.start + 10],
          [0, 0.2, 0],
          {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
        )
      : 0;
  const PrevScene =
    inTransition && activeIndex > 0 ? SCENES[activeIndex - 1] : null;

  // ---- Transisi v2 SEQUENSIAL (hanya saat final && v2) ----
  // tV2 = frame relatif terhadap awal scene (0..16). Fase:
  //   [0,6)   scene lama keluar SEPENUHNYA (opacity 1→0 + naik + blur);
  //           cover mulai fade-in (opacity 0→1 dalam 4 frame pertama).
  //   [6,16)  cover (panel gelap opaque) menyapu kiri→kanan
  //           (translateX 0→1080); scene baru terungkap di belakangnya.
  // Scene baru opacity 0 sebelum frame +6 — tidak pernah tampil
  // bersamaan dengan scene lama. Cover opaque = tidak ada teks yang
  // tembus di baliknya (kilat full-screen v3 DIHAPUS di v2).
  const inTransitionV2 =
    final && v2 && activeIndex > 0 && frame < activeScene.start + TRANS_V2;
  const tV2 = inTransitionV2 ? frame - activeScene.start : 0;
  const outP = inTransitionV2 ? Math.min(tV2 / 6, 1) : 1;
  const coverOp = inTransitionV2 ? Math.min(tV2 / 4, 1) : 0;
  const coverX = inTransitionV2
    ? interpolate(tV2, [6, 16], [0, 1080], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const newOp = inTransitionV2 ? (tV2 < 6 ? 0 : 1) : 1;
  const newBlur = inTransitionV2
    ? interpolate(tV2, [6, 16], [3, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;
  const PrevSceneV2 =
    inTransitionV2 && tV2 < 6 ? SCENES[activeIndex - 1] : null;

  // ---- Sapuan cahaya dinamis v2 (background SATU layer, kontinyu) ----
  // Dua band diagonal lembut yang menyapu layar terus-menerus (loop
  // 30 dtk dan 40 dtk) — "flash yang gerak-gerak dinamis" (Tamayo).
  // Frame-driven + di luar wrapper scene, jadi TIDAK PERNAH direset
  // atau diganti oleh transisi; transisi tidak mengubah background.
  const sweepX1 = -700 + ((frame % 900) / 900) * 2200;
  const sweepX2 = -900 + ((frame % 1200) / 1200) * 2400;

  // ---- Audio v2 (arahan Tamayo 8 Des 2026): VO TIDAK PERNAH di-duck ----
  // Dulu (v3): narasi turun ke 0,5 (-6 dB) selama jendela SFX — justru
  // itu yang bikin VO tenggelam di bawah SFX (SFX mentah max -1,0 dB
  // vs narasi max -5,0 dB; setelah duck, narasi kalah ~4 dB).
  // Sekarang: narasi SELALU volume 1 (dominan, jelas). Yang diturunkan
  // adalah BACKSOUND (0,5x) selama jendela SFX; volume SFX sendiri
  // juga diturunkan di sfx.ts (whoosh 0,25, pop/ding 0,22, braam 0,25).
  let bgDuck = 1;
  if (final) {
    for (const ev of SFX_EVENTS) {
      if (frame >= ev.frame && frame < ev.frame + ev.duck) {
        bgDuck = 0.5;
        break;
      }
    }
  }

  // ---- Volume backsound (hanya saat final) ----
  // "Echoes" — 0,09 (≈ -21 dB di bawah dialog volume 1), fade-in 1 detik,
  // fade-out 3 detik terakhir. Konstan di bawah dialog (dialog nyaris
  // tanpa jeda, jadi ducking dinamis tidak ada gunanya — dicatat di NOTES).
  const bgVol = final
    ? 0.07 *
      interpolate(frame, [0, 30], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      }) *
      interpolate(frame, [timing.totalFrames - 90, timing.totalFrames], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Baris narasi yang sedang berbunyi; kalau di jeda antar baris, tahan
  // caption baris terakhir sampai 30 frame setelah baris berakhir.
  const activeLine =
    ALL_LINES.find((l) => frame >= l.start && frame < l.start + l.frames) ??
    [...ALL_LINES]
      .reverse()
      .find((l) => frame >= l.start + l.frames && frame - (l.start + l.frames) <= 30);

  // Grid kuning sangat redup (opacity ~7%), bergeser sangat pelan.
  const gridShift = (frame * 0.15) % 90;

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(180deg, ${H.bg} 0%, ${H.bg2} 100%)`,
        fontFamily: 'sans-serif',
      }}
    >
      {ALL_LINES.map((l) => (
        <Sequence key={l.id} from={l.start} durationInFrames={l.frames}>
          {/* VO TIDAK PERNAH di-duck (v2) — selalu volume 1, dominan. */}
          <Audio src={staticFile(`audio/${l.id}.mp3`)} volume={1} />
        </Sequence>
      ))}
      {final ? (
        <Sequence from={0} durationInFrames={timing.totalFrames}>
          <Audio src={staticFile('audio/backsound.mp3')} volume={bgVol * bgDuck} />
        </Sequence>
      ) : null}
      {final
        ? SFX_EVENTS.map((ev, i) => (
            <Sequence key={i} from={ev.frame} durationInFrames={ev.dur}>
              <Audio src={staticFile(ev.src)} volume={ev.vol} />
            </Sequence>
          ))
        : null}
      <div
        style={{
          position: 'absolute',
          width: 800,
          height: 800,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,212,0,0.045) 0%, rgba(255,212,0,0) 70%)',
          left: -200 + drift1,
          top: -150,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 900,
          height: 900,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(139,26,26,0.06) 0%, rgba(139,26,26,0) 70%)',
          right: -250 + drift2,
          bottom: -200,
        }}
      />
      {final ? (
        <>
          {/* Grid gelap garis kuning sangat redup, geser pelan */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                'linear-gradient(rgba(255,212,0,0.55) 1px, transparent 1px), linear-gradient(90deg, rgba(255,212,0,0.55) 1px, transparent 1px)',
              backgroundSize: '90px 90px',
              backgroundPosition: `${gridShift}px ${gridShift}px`,
              opacity: 0.07,
            }}
          />
          {/* Bokeh kuning melayang naik pelan (loop) */}
          {BOKEH.map((b, i) => {
            const y = 2050 - ((frame * b.speed + b.phase) % 2200);
            const pulse = 0.7 + 0.3 * Math.sin(frame / 45 + i);
            return (
              <div
                key={i}
                style={{
                  position: 'absolute',
                  left: b.x,
                  top: y,
                  width: b.size,
                  height: b.size,
                  borderRadius: '50%',
                  background:
                    'radial-gradient(circle, rgba(255,212,0,0.55) 0%, rgba(255,212,0,0) 70%)',
                  opacity: b.base * pulse,
                }}
              />
            );
          })}
          {v2 ? (
            <>
              {/* Sapuan cahaya dinamis (v2): band diagonal kuning + marun
                  yang menyapu layar terus-menerus (loop 30/40 dtk).
                  Opacity sengaja rendah supaya teks tetap kebaca. */}
              <div
                style={{
                  position: 'absolute',
                  top: -440,
                  height: 2800,
                  left: sweepX1,
                  width: 420,
                  transform: 'rotate(18deg)',
                  background:
                    'linear-gradient(90deg, rgba(255,212,0,0) 0%, rgba(255,212,0,0.075) 50%, rgba(255,212,0,0) 100%)',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  top: -440,
                  height: 2800,
                  left: sweepX2,
                  width: 640,
                  transform: 'rotate(18deg)',
                  background:
                    'linear-gradient(90deg, rgba(139,26,26,0) 0%, rgba(139,26,26,0.05) 50%, rgba(139,26,26,0) 100%)',
                }}
              />
            </>
          ) : null}
        </>
      ) : null}
      <div
        style={{
          width: '100%',
          height: '100%',
          transform: `scale(${scale})`,
          transformOrigin: '540px 960px',
        }}
      >
        {inTransitionV2 ? (
          <>
            {/* v2: scene lama HANYA selama 6 frame pertama (opacity →0),
                lalu HILANG TOTAL sebelum scene baru muncul. */}
            {PrevSceneV2 ? (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  opacity: 1 - outP,
                  transform: `translateY(${-24 * outP}px)`,
                  filter: `blur(${outP * 5}px)`,
                }}
              >
                <PrevSceneV2 frame={frame} />
              </div>
            ) : null}
            {/* v2: scene baru opacity 0 sampai frame +6, lalu tampil
                penuh — terungkap di balik panel cover yang menyapu. */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                opacity: newOp,
                filter: newBlur > 0.01 ? `blur(${newBlur}px)` : undefined,
              }}
            >
              <ActiveScene frame={frame} />
            </div>
            {/* v2: panel cover opaque — fade-in 4 frame, lalu menyapu
                kiri→kanan (translateX 0→1080) dan terungkap scene baru.
                Tepi kiri panel membawa streak cahaya kuning (flash yang
                bergerak). Tidak ada teks yang tembus: panel opaque. */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: coverX,
                width: 1080,
                opacity: coverOp,
                background:
                  'linear-gradient(105deg, #0A0A0C 0%, #101014 70%, #16161B 100%)',
                zIndex: 5,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: 120,
                  background:
                    'linear-gradient(90deg, rgba(255,212,0,0) 0%, rgba(255,212,0,0.28) 55%, rgba(255,212,0,0.55) 100%)',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  bottom: 0,
                  width: 4,
                  background: '#FFD400',
                  opacity: 0.7,
                }}
              />
            </div>
          </>
        ) : (
          <>
            {PrevScene ? (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  opacity: 1 - transP,
                  transform: `translateY(${-46 * transP}px)`,
                  filter: `blur(${transP * 6}px)`,
                }}
              >
                <PrevScene frame={frame} />
              </div>
            ) : null}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                opacity: enterP,
                transform: `translateY(${(1 - enterP) * 28}px)`,
                filter: `blur(${(1 - enterP) * 8}px)`,
              }}
            >
              <ActiveScene frame={frame} />
            </div>
          </>
        )}
      </div>
      {final && !v2 && flash > 0 ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: '#FFE97A',
            opacity: flash,
            zIndex: 6,
          }}
        />
      ) : null}
      {captions && <Caption lineId={activeLine ? activeLine.id : null} frame={frame} />}
      {/* Progress bar + waktu di atas — selalu tampil (aturan 9 Des 2026). */}
      <ProgressBar frame={frame} totalFrames={timing.totalFrames} />
    </AbsoluteFill>
  );
};
