import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
// @ts-ignore
import { chapter } from '../timing.mjs';
import { C, clamp, ease } from '../theme';
import { Body, Chrome, Enter, Headline, Kicker, SceneShell, SimBadge } from '../components/ui';
import { CAM_HOME, CAM_PLAN, ParkCanvas, lerpCam } from '../components/ParkCanvas';

const ch = chapter('lokasi');
const c: number[] = ch.cues.map((q: any) => q.start);
const FILLS = { 'SW-01': 86, 'SW-02': 63, 'SW-03': 24 };

export const S3Lokasi: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const planP = interpolate(t, [c[2], c[2] + 2.8], [0, 1], { ...clamp, easing: ease });
  return (
    <SceneShell frames={ch.frames} bg={C.sky}>
      <ParkCanvas width={1920} height={1080} halfW={23}
        cam={(tt) => {
          const orbit = interpolate(tt, [0, ch.dur - 6], [-0.55, 0.12], { ...clamp, easing: ease });
          const z = interpolate(tt, [0, 4], [0.86, 1.02], { ...clamp, easing: ease });
          const base = { ...CAM_HOME, az: CAM_HOME.az + orbit, zoom: z, tx: -5.5, tz: 0.5 };
          return lerpCam(base, { ...CAM_PLAN, zoom: 0.72, tx: -4, tz: -3 }, planP);
        }}
        fills={() => FILLS}
        labels={(tt) => ({ sensors: tt > c[2], names: tt > c[2], bank: tt > c[3], gateway: interpolate(tt, [c[4], c[4] + 0.6], [0, 1], clamp) })}
      />
      <AbsoluteFill style={{ pointerEvents: 'none', background: `linear-gradient(90deg, ${C.sky} 0%, rgba(234,243,251,.88) 26%, rgba(234,243,251,0) 44%)` }} />
      <Chrome num={3} label={ch.label} />
      <div style={{ position: 'absolute', left: 96, top: 170, width: 640 }}>
        <Enter at={c[0]}><Kicker>Lokasi</Kicker></Enter>
        <Enter at={c[0] + 0.15}><Headline size={76}>InfinITS Park, Danau 8 ITS</Headline></Enter>
        <Enter at={c[0] + 0.5} style={{ marginTop: 26 }}><SimBadge /></Enter>
        <Enter at={c[1]} style={{ marginTop: 34 }}><Body>Area jogging, fitness outdoor, amfiteater, dan dermaga sains di sekitar danau berbentuk angka 8.</Body></Enter>
      </div>
    </SceneShell>
  );
};
