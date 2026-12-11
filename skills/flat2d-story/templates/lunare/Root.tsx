import React from 'react';
import {Composition} from 'remotion';
import {MainLunare} from './MainLunare';
import timing from './timing.json';

// Root gaya lunareaii (template flat2d-story).
// LunareFilm = komposisi render final: latar biru muda pucat + kartu
// putih + judul extra-bold kata italic di pil biru/teal, caption
// karaoke pil gelap, transisi crossfade+slide, TANPA progress bar.
// Durasi dari timing.json (durasi audio asli) — jangan tulis frame manual.
export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="LunareFilm"
      component={MainLunare}
      durationInFrames={timing.totalFrames}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
