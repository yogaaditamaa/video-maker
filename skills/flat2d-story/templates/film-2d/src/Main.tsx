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
import {Scene1, Scene2, Scene3} from './scenes';

// Semua baris dialog dari timing.json — satu <Sequence> + <Audio> per baris,
// jadi suara dan gambar sinkron persis. Jangan pasang audio manual di sini.
const ALL_LINES = Object.values(timing.scenes).flatMap((s) => s.lines);

// Daftar scene sesuai urutan di timing.json. Kalau film punya scene lebih
// banyak, tambahkan Scene4 dst. di scenes.tsx dan satu baris di daftar ini.
const SCENES: React.FC<{frame: number}>[] = [Scene1, Scene2, Scene3];

export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const sceneEntries = Object.values(timing.scenes);
  const activeIndex = sceneEntries.reduce(
    (acc, s, i) => (frame >= s.start ? i : acc),
    0,
  );
  const ActiveScene = SCENES[Math.min(activeIndex, SCENES.length - 1)];
  const activeScene = sceneEntries[activeIndex];
  // Setiap hold harus pelan maju: zoom-in pelan 1,00 -> 1,04
  // selama satu scene, supaya tidak ada shot yang terbaca beku di QA.
  const push = interpolate(
    frame,
    [activeScene.start, activeScene.end],
    [1, 1.04],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  return (
    <AbsoluteFill style={{background: '#FFF3E0', fontFamily: 'sans-serif'}}>
      {ALL_LINES.map((l) => (
        <Sequence key={l.id} from={l.start} durationInFrames={l.frames}>
          <Audio src={staticFile(`audio/${l.id}.mp3`)} />
        </Sequence>
      ))}
      <div
        style={{
          width: '100%',
          height: '100%',
          transform: `scale(${push})`,
          transformOrigin: '540px 960px',
        }}
      >
        <ActiveScene frame={frame} />
      </div>
    </AbsoluteFill>
  );
};
