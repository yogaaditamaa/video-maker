// Template 3 scene gaya agentmorphy: skit dialog, gerakan minimal,
// TANPA teks layar besar, TANPA kartu checklist. Punchline diucapkan.
// Untuk gaya hai_zyyyy-explainer, ganti isi scene dengan komponen
// ChecklistCard / KineticText (lihat projects/contoh-explainer/NOTES.md).
import React from 'react';
import {AbsoluteFill, interpolate, spring} from 'remotion';
import {Ari, Boto} from './characters';
import timing from './timing.json';

const FPS = 30;
const W = 1080;
const H = 1920;

const inRange = (frame: number, start: number, end: number) =>
  frame >= start && frame < end;

const Room: React.FC<{wall?: string; floor?: string; children?: React.ReactNode}> = ({
  wall = '#FFF3E0',
  floor = '#E8D9BE',
  children,
}) => (
  <AbsoluteFill style={{background: wall}}>
    <div
      style={{
        position: 'absolute', left: 70, top: 110, width: 300, height: 380,
        background: '#BFE8F5', border: '6px solid #2B2B2B', borderRadius: 18,
      }}
    >
      <div
        style={{
          position: 'absolute', left: 150, top: 60, width: 90, height: 90,
          background: '#FFD93D', borderRadius: '50%', border: '5px solid #2B2B2B',
        }}
      />
      <div style={{position: 'absolute', left: 0, top: 180, width: 300, height: 8, background: '#2B2B2B'}} />
      <div style={{position: 'absolute', left: 146, top: 0, width: 8, height: 380, background: '#2B2B2B'}} />
    </div>
    <div
      style={{
        position: 'absolute', left: 0, top: 1500, width: W, height: H - 1500,
        background: floor, borderTop: '6px solid #2B2B2B',
      }}
    />
    {children}
  </AbsoluteFill>
);

// ---------------- SCENE 1 — HOOK ----------------
export const Scene1: React.FC<{frame: number}> = ({frame}) => {
  const S = timing.scenes.S1;
  const [l1, l2] = S.lines;
  const botoIn = spring({frame: Math.max(0, frame - 20), fps: FPS, config: {damping: 10}});
  const talkingL = (l: {start: number; frames: number}) => inRange(frame, l.start, l.start + l.frames);
  return (
    <Room>
      <div style={{position: 'absolute', left: 300, top: 700, width: 460, height: 700}}>
        <Ari variant="neutral" talking={talkingL(l1)} frame={frame} arm="point" />
      </div>
      <div
        style={{
          position: 'absolute', left: 640, top: 1000, width: 280, height: 320,
          transform: `scale(${interpolate(botoIn, [0, 1], [0, 1])})`, transformOrigin: 'bottom center',
        }}
      >
        <Boto variant="neutral" talking={talkingL(l2)} frame={frame} />
      </div>
    </Room>
  );
};

// ---------------- SCENE 2 — ESKALASI ----------------
export const Scene2: React.FC<{frame: number}> = ({frame}) => {
  const S = timing.scenes.S2;
  const [l3] = S.lines;
  const talkingL = (l: {start: number; frames: number}) => inRange(frame, l.start, l.start + l.frames);
  return (
    <Room wall="#F5EFE6">
      <div style={{position: 'absolute', left: 300, top: 700, width: 460, height: 700}}>
        <Ari variant="happy" talking={talkingL(l3)} frame={frame} arm="point" />
      </div>
      {/* laptop: layar berubah jadi centang saat tugas selesai */}
      <div style={{position: 'absolute', left: 430, top: 1120, width: 260, height: 210}}>
        <div
          style={{
            width: 260, height: 170, background: '#20242E', border: '6px solid #2B2B2B',
            borderRadius: 12, overflow: 'hidden', padding: 16, textAlign: 'center',
          }}
        >
          <div
            style={{
              width: 70, height: 70, margin: '18px auto 0', background: '#4CBB17',
              borderRadius: '50%', border: '5px solid #fff', color: '#fff',
              fontSize: 44, fontWeight: 'bold', lineHeight: '62px',
            }}
          >
            ✓
          </div>
        </div>
        <div style={{width: 300, height: 22, marginLeft: -20, marginTop: 4, background: '#8A93A6', border: '5px solid #2B2B2B', borderRadius: 8}} />
      </div>
    </Room>
  );
};

// ---------------- SCENE 3 — PUNCHLINE + FREEZE ----------------
export const Scene3: React.FC<{frame: number}> = ({frame}) => {
  const S = timing.scenes.S3;
  const [l4] = S.lines;
  const freezeAt = l4.start + l4.frames;
  const f = Math.min(frame, freezeAt);
  const talkingL = (l: {start: number; frames: number}) => inRange(f, l.start, l.start + l.frames);
  const zoom = interpolate(frame, [freezeAt, S.end], [1, 1.05], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <Room wall="#F5EFE6">
      <div style={{transform: `scale(${zoom})`, transformOrigin: '780px 1100px', width: '100%', height: '100%'}}>
        <div style={{position: 'absolute', left: 640, top: 1000, width: 320, height: 370}}>
          <Boto variant="deadpan" talking={talkingL(l4)} frame={f} />
        </div>
        <div style={{position: 'absolute', left: 110, top: 740, width: 440, height: 780}}>
          <Ari variant="shocked" talking={false} frame={f} arm="shrug" />
        </div>
      </div>
    </Room>
  );
};
