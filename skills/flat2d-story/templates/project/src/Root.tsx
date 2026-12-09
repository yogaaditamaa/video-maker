import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';
import timing from './timing.json';

// Satu komposisi per film. ID komposisi = judul film tanpa spasi.
// Durasi diambil dari timing.json — jangan tulis angka frame manual di sini,
// karena durasi berasal dari durasi audio asli (lihat scripts/make-timing.py).
export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="TemplateFilm"
      component={Main}
      durationInFrames={timing.totalFrames}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
