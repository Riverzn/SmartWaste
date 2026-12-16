import React from 'react';
import { Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Video } from '@remotion/media';
// @ts-ignore
import { chapter } from '../timing.mjs';
import { C, FONT, clamp } from '../theme';
import { Chrome, SceneShell } from '../components/ui';

const ch = chapter('alat');
const START = 1.0; // animasi alat 3D (64 detik, versi LoRaWAN) dimulai pada detik ini
const VW = 1392; const VH = 783;

const PARTS = [
  { at: 18.4, name: 'Casing tahan air' }, { at: 21.0, name: 'Baterai 18650 2S' }, { at: 23.5, name: 'Charger/BMS 2S' },
  { at: 28.8, name: 'Buck converter 7,4 V ke 5 V' }, { at: 32.5, name: 'ESP32 DevKit V1' }, { at: 38.7, name: 'Sensor A02YYUW' },
];

export const S4Alat: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  return (
    <SceneShell frames={ch.frames} bg={C.asphalt950}>
      <Chrome num={4} label={ch.label} dark />
      <div style={{ position: 'absolute', left: (1920 - VW) / 2, top: 128, width: VW, height: VH, borderRadius: 28, overflow: 'hidden', boxShadow: '0 40px 80px -30px rgba(0,0,0,.6)', background: '#F2F0E8' }}>
        <Img src={staticFile('alat3d_last.jpg')} style={{ position: 'absolute', inset: 0, width: VW, height: VH, opacity: t > START + 63 ? 1 : 0 }} />
        <Sequence from={Math.round(START * fps)} durationInFrames={Math.round(64 * fps)} layout="none">
          <Video src={staticFile('alat3d.mp4')} muted style={{ position: 'absolute', inset: 0, width: VW, height: VH }} />
        </Sequence>
      </div>
    </SceneShell>
  );
};
