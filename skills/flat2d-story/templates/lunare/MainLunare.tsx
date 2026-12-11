import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import timing from './timing.json';
import {CaptionL, FONT_SANS, useLunareFonts} from './lunare';
import {SFX_EVENTS} from './sfx';
import {
  Scene1L,
  Scene2L,
  Scene3L,
  Scene4L,
  Scene5L,
  Scene6L,
  Scene7L,
  Scene8L,
} from './scenes-lunare';

// Main gaya @lunareaii (template flat2d-story, dari rebuild
// "Disney Hampir Bunuh Pixar" 11 Des 2026).
// VO volume 1 (tidak pernah di-duck). Backsound: lagu sesuai
// TEMA video, volume STATIS kecil dari awal sampai akhir —
// TANPA ducking naik-turun, tanpa swell jeda/penutup (aturan
// Tamayo 11 Des 2026; fade ≤0,3 dtk di ujung akhir hanya
// anti-klik). Atur BG_VOL sampai musik ±15-17 dB di bawah VO
// (ukur mean_volume trek vs VO; contoh Disney: gain 0,18 pada
// trek "Carefree" = musik ±16,7 dB di bawah VO).
// SFX pop/ding lembut per beat visual (sfx.ts; karakter
// disamakan dengan referensi gaya — lihat SKILL.md).
// Transisi antar scene: crossfade cepat 10 frame + slide naik
// halus (TANPA wipe, TANPA flash) — elemen scene baru pop/spring
// stagger sendiri. TANPA progress bar / M:SS (referensi tidak
// punya). Caption karaoke pil gelap selalu tampil.
const ALL_LINES = Object.values(timing.scenes).flatMap((s) => s.lines);
const SCENES: React.FC[] = [
  Scene1L,
  Scene2L,
  Scene3L,
  Scene4L,
  Scene5L,
  Scene6L,
  Scene7L,
  Scene8L,
];
const TRANS = 10;

export const MainLunare: React.FC = () => {
  useLunareFonts();
  const frame = useCurrentFrame();
  const sceneEntries = Object.values(timing.scenes);
  const activeIndex = sceneEntries.reduce((acc, s, i) => (frame >= s.start ? i : acc), 0);
  const ActiveScene = SCENES[Math.min(activeIndex, SCENES.length - 1)];
  const activeScene = sceneEntries[activeIndex];
  const inTransition = activeIndex > 0 && frame < activeScene.start + TRANS;
  const transP = inTransition ? (frame - activeScene.start) / TRANS : 1;
  const PrevScene = inTransition ? SCENES[activeIndex - 1] : null;

  // Backsound STATIS: gain konstan dari awal sampai akhir,
  // tanpa ducking/swell. Satu-satunya pengecualian: fade out
  // 9 frame (0,3 dtk) di ujung paling akhir anti-klik.
  const BG_VOL = 0.1; // sesuaikan per trek: musik ±15-17 dB di bawah VO
  const bgVol =
    BG_VOL *
    interpolate(frame, [timing.totalFrames - 9, timing.totalFrames], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  const activeLine =
    ALL_LINES.find((l) => frame >= l.start && frame < l.start + l.frames) ??
    [...ALL_LINES]
      .reverse()
      .find((l) => frame >= l.start + l.frames && frame - (l.start + l.frames) <= 30);

  return (
    <AbsoluteFill style={{fontFamily: FONT_SANS, background: '#F2F7FE'}}>
      {ALL_LINES.map((l) => (
        <Sequence key={l.id} from={l.start} durationInFrames={l.frames}>
          <Audio src={staticFile(`audio/${l.id}.mp3`)} volume={1} />
        </Sequence>
      ))}
      <Sequence from={0} durationInFrames={timing.totalFrames}>
        <Audio src={staticFile('audio/backsound.mp3')} volume={bgVol} />
      </Sequence>
      {SFX_EVENTS.map((ev, i) => (
        <Sequence key={i} from={ev.frame} durationInFrames={ev.dur}>
          <Audio src={staticFile(ev.src)} volume={ev.vol} />
        </Sequence>
      ))}
      {PrevScene ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 1 - transP,
            transform: `translateY(${-26 * transP}px)`,
          }}
        >
          <PrevScene />
        </div>
      ) : null}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: inTransition ? transP : 1,
          transform: `translateY(${(1 - (inTransition ? transP : 1)) * 26}px)`,
        }}
      >
        <ActiveScene />
      </div>
      <CaptionL lineId={activeLine ? activeLine.id : null} frame={frame} />
    </AbsoluteFill>
  );
};
