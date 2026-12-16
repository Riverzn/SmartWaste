import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
// @ts-ignore
import { chapter } from '../timing.mjs';
import { C, FONT, STATUS, clamp, ease, statusOf } from '../theme';
import { Chrome, Enter, SceneShell, SimBadge } from '../components/ui';
import { Phone, Screen, Tap } from '../components/Device';
import { CAM_HOME, ParkCanvas, lerpCam } from '../components/ParkCanvas';

const ch = chapter('skenario');
const c: number[] = ch.cues.map((q: any) => q.start);

const fillAt = (t: number) => {
  let v = interpolate(t, [c[1] + 0.5, c[2]], [62, 68], clamp);
  v = Math.max(v, interpolate(t, [c[2], c[2] + 2.6], [68, 85], { ...clamp, easing: ease }));
  if (t > c[5] + 1.6) v = interpolate(t, [c[5] + 1.6, c[5] + 3.0], [85, 5], { ...clamp, easing: ease });
  return t < c[1] + 0.5 ? 62 : v;
};

const screens: Screen[] = [
  { src: 's_62.png', at: 0 },
  { src: 's_85.png', at: c[2] + 2.6 },
  { src: 's_notif.png', at: c[4] + 0.3 },
  { src: 's_prior_full.png', at: c[4] + 2.6 },
  { src: 's_after_full.png', at: c[5] + 1.5 },
  { src: 's_aman.png', at: c[5] + 3.4 },
];
const taps: Tap[] = [{ at: c[5] + 1.0, x: 195, y: 734 }];
const PIPE = ['Sensor', 'LoRa', 'Gateway', 'ThingsBoard', 'isi ≥ 80%', 'Peringatan'];

export const S8Skenario: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const v = fillAt(t); const st = statusOf(v) as 'ok' | 'warn' | 'full';
  const dist = Math.round(60 - (v / 100) * 50);
  return (
    <SceneShell frames={ch.frames} bg={C.sky}>
      <Chrome num={8} label={ch.label} />
      <div style={{ position: 'absolute', left: 96, top: 150, width: 1080, height: 760, borderRadius: 32, overflow: 'hidden', background: '#DCEBF7', boxShadow: '0 40px 80px -40px rgba(31,41,51,.45)' }}>
        <ParkCanvas width={1080} height={760} halfW={22}
          cam={(tt) => {
            const p = interpolate(tt, [c[1] - 0.4, c[1] + 1.6], [0, 1], { ...clamp, easing: ease });
            const back = interpolate(tt, [c[5] + 3.2, c[5] + 5], [0, 1], { ...clamp, easing: ease });
            const near = { ...CAM_HOME, az: CAM_HOME.az + 0.25, zoom: 2.3, tx: 9.5, ty: 3, tz: -2.4 };
            return lerpCam(lerpCam({ ...CAM_HOME, zoom: 1.05 }, near, p), { ...CAM_HOME, zoom: 1.05 }, back);
          }}
          fills={(tt) => ({ 'SW-01': 41, 'SW-02': fillAt(tt), 'SW-03': 24 })}
          labels={() => ({ sensors: true, names: true, bank: false, highlight: 'SW-02' })}
        />
        <div style={{ position: 'absolute', left: 28, top: 26 }}><SimBadge text="Simulasi alur kerja" /></div>
        {/* panel pembacaan sensor */}
        <div style={{ position: 'absolute', left: 28, bottom: 28, padding: '22px 28px', borderRadius: 22, background: 'rgba(255,255,255,.95)', fontFamily: FONT, minWidth: 380 }}>
          <div style={{ fontSize: 24, fontWeight: 700, color: C.asphalt600 }}>SW-02, Fitness Outdoor</div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 16, marginTop: 4 }}>
            <span style={{ fontSize: 88, fontWeight: 800, color: st === 'warn' ? '#7A5A00' : st === 'full' ? '#A3361A' : C.grass600, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{Math.round(v)}%</span>
            <span style={{ fontSize: 28, fontWeight: 600, color: C.asphalt600 }}>jarak {dist} cm</span>
          </div>
          <div style={{ height: 12, borderRadius: 99, background: C.asphalt100, marginTop: 14, position: 'relative', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${v}%`, background: STATUS[st], borderRadius: 99 }} />
            <div style={{ position: 'absolute', left: '80%', top: 0, bottom: 0, width: 3, background: C.asphalt }} />
          </div>
        </div>
        {/* jalur data */}
        <div style={{ position: 'absolute', right: 28, top: 26, display: 'flex', gap: 8 }}>
          {PIPE.map((p, i) => {
            const on = t > c[3] + i * 0.55;
            const last = i >= 4;
            return <span key={p} style={{ fontFamily: FONT, fontSize: 20, fontWeight: 800, padding: '8px 12px', borderRadius: 10, whiteSpace: 'nowrap',
              background: on ? (last ? (i === 5 ? C.brick : C.bin) : C.asphalt) : 'rgba(255,255,255,.8)', color: on ? (i === 4 ? C.asphalt : '#fff') : C.asphalt600 }}>{p}</span>;
          })}
        </div>
      </div>
      <Phone screens={screens} taps={taps} x={1530} y={520} scale={0.86} enterAt={c[0] + 0.2} />
      <Enter at={c[4] + 0.4} out={c[5] - 0.3} style={{ position: 'absolute', left: 1240, top: 120, fontFamily: FONT, fontSize: 26, fontWeight: 800, color: '#fff', background: C.brick, padding: '10px 18px', borderRadius: 99 }}>Masuk prioritas angkut</Enter>
    </SceneShell>
  );
};
