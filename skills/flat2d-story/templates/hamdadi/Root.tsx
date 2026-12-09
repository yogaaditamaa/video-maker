import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';
import {Thumbnail} from './Thumbnail';
import timing from './timing.json';

// Satu komposisi per film. ID komposisi = judul film tanpa spasi.
// Durasi diambil dari timing.json — jangan tulis angka frame manual di sini,
// karena durasi berasal dari durasi audio asli (lihat scripts/make-timing.py).
// TemplateFilmNoSub = varian TANPA caption bakar (subtitle dibuat di TikTok),
// semua grafis scene sama persis.
// TemplateFilmFinal = versi FINAL posting (v3): tanpa caption, tanpa pil
// STEP, + transisi staggered blur-in, bokeh + grid, SFX, backsound.
// TemplateFilmFinalV2 = revisi v2 dari versi final: transisi wipe
// SEQUENSIAL (tanpa overlap dua scene), background dinamis sapuan
// cahaya, VO tidak pernah di-duck + SFX lebih pelan.
const MainNoSub: React.FC = () => <Main captions={false} />;
const MainFinal: React.FC = () => <Main captions={false} final />;
const MainFinalV2: React.FC = () => <Main captions={false} final v2 />;

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TemplateFilm"
        component={Main}
        durationInFrames={timing.totalFrames}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TemplateFilmNoSub"
        component={MainNoSub}
        durationInFrames={timing.totalFrames}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TemplateFilmFinal"
        component={MainFinal}
        durationInFrames={timing.totalFrames}
        fps={30}
        width={1080}
        height={1920}
      />
      <Composition
        id="TemplateFilmFinalV2"
        component={MainFinalV2}
        durationInFrames={timing.totalFrames}
        fps={30}
        width={1080}
        height={1920}
      />
      {/* Thumbnail = still 1080x1920 (BUKAN video), 1 frame. Render dengan
          `npx remotion still src/index.ts Thumbnail output/thumbnail.jpg`
          atau scripts/thumbnail.sh. Data dari src/thumbnail.json. */}
      <Composition
        id="Thumbnail"
        component={Thumbnail}
        durationInFrames={1}
        fps={30}
        width={1080}
        height={1920}
      />
    </>
  );
};
