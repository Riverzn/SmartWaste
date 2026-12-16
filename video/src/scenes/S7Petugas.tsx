import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
// @ts-ignore
import { chapter } from '../timing.mjs';
import { C, clamp, ease } from '../theme';
import { Body, Chrome, Enter, Headline, Kicker, SceneShell } from '../components/ui';
import { Laptop, Phone, Screen, Tap } from '../components/Device';

const ch = chapter('petugas');
const c: number[] = ch.cues.map((q: any) => q.start);

const phoneScreens: Screen[] = [
  { src: 'q_prioritas_full.png', at: 0, scroll: [[c[1] + 0.2, c[1] + 2, 0, 300]] },
  { src: 'q_prioritas_busy_full.png', at: c[2] + 1.3, scroll: [[0, 0.01, 300, 300]] },
  { src: 'q_prioritas_after_full.png', at: c[2] + 2.4, scroll: [[c[2] + 2.6, c[2] + 3.8, 300, 0]] },
  { src: 'q_laporan_full.png', at: c[3] + 0.2 },
  { src: 'q_setoran_full.png', at: c[3] + 2.2 },
  { src: 'q_setoran_after_full.png', at: c[3] + 3.6 },
];
const phoneTaps: Tap[] = [
  { at: c[2] + 1.0, x: 195, y: 734 },
  { at: c[3] + 3.1, x: 195, y: 165 },
];
const lapScreens: Screen[] = [
  { src: 'd_dash.png', at: 0 },
  { src: 'd_dash_full.png', at: c[5], scroll: [[c[5] + 0.4, c[5] + 6.5, 0, 916]] },
];

export const S7Petugas: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const toDesk = interpolate(t, [c[4] - 0.4, c[4] + 0.6], [0, 1], { ...clamp, easing: ease });
  return (
    <SceneShell frames={ch.frames} bg={C.sky}>
      <Chrome num={7} label={ch.label} />
      <div style={{ opacity: 1 - toDesk, translate: `${-200 * toDesk}px 0` }}>
        <Phone screens={phoneScreens} taps={phoneTaps} x={560} y={505} tilt={5} enterAt={c[0]} />
        <div style={{ position: 'absolute', left: 1000, top: 270, width: 760 }}>
          <Enter at={c[0]}><Kicker>Untuk petugas kebersihan</Kicker></Enter>
          <Enter at={c[0] + 0.1}><Headline size={76}>{t < c[3] ? 'Angkut yang paling penuh dulu' : 'Laporan dan setoran'}</Headline></Enter>
          <Enter at={c[1]} style={{ marginTop: 28 }}><Body>{t < c[3] ? 'Urutan otomatis, lengkap dengan alasannya.' : 'Tangani laporan warga, lalu timbang dan verifikasi setoran.'}</Body></Enter>
        </div>
      </div>
      {toDesk > 0 && (
        <div style={{ opacity: toDesk }}>
          <Laptop screens={lapScreens} x={960} y={520} width={1200} enterAt={c[4] - 0.2} />
        </div>
      )}
    </SceneShell>
  );
};
