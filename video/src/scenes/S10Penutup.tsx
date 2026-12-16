import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Cpu, Server, Smartphone, Truck } from 'lucide-react';
// @ts-ignore
import { chapter } from '../timing.mjs';
import { C, FONT, clamp, ease } from '../theme';
import { Enter, SceneShell } from '../components/ui';

const ch = chapter('penutup');
const c: number[] = ch.cues.map((q: any) => q.start);
const STEPS = [[Cpu, 'Sensor'], [Server, 'Data'], [Smartphone, 'Warga'], [Truck, 'Petugas']] as const;
const MEMBERS = ['Kanafira Vanesha Putri', 'S. Farhan Baig', 'Adiwidya Budi Pratama'];

export const S10Penutup: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const line = interpolate(t, [c[0] + 0.3, c[0] + 3.2], [0, 1], { ...clamp, easing: ease });
  const up = interpolate(t, [c[1] - 0.2, c[1] + 0.8], [0, 1], { ...clamp, easing: ease });
  return (
    <SceneShell frames={ch.frames} bg={C.asphalt950}>
      <AbsoluteFill style={{ background: 'radial-gradient(1100px 700px at 50% 40%, #1F3A2C 0%, transparent 70%)' }} />
      {/* kilas balik satu garis */}
      <div style={{ position: 'absolute', left: 360, top: 200 - up * 80, width: 1200, opacity: 1 - up * 0.6, scale: `${1 - up * 0.3}` }}>
        <div style={{ position: 'absolute', left: 70, right: 70, top: 68, height: 6, background: 'rgba(255,255,255,.12)' }} />
        <div style={{ position: 'absolute', left: 70, top: 68, height: 6, width: `${line * (1200 - 140)}px`, background: C.grass300 }} />
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          {STEPS.map(([I, n], i) => {
            const on = line >= i / 3 - 0.01;
            return (
              <div key={n} style={{ textAlign: 'center', width: 140 }}>
                <div style={{ width: 140, height: 140, borderRadius: 99, background: on ? C.grass : '#1B252E', display: 'flex', alignItems: 'center', justifyContent: 'center', border: `3px solid ${on ? C.grass300 : 'rgba(255,255,255,.12)'}` }}><I size={60} color="#fff" /></div>
                <div style={{ fontFamily: FONT, fontSize: 30, fontWeight: 700, color: '#fff', marginTop: 16 }}>{n}</div>
              </div>
            );
          })}
        </div>
      </div>
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: up, translate: `0 ${80 - up * 40}px` }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
          <Img src={staticFile('icon.svg')} style={{ width: 120, height: 120 }} />
          <span style={{ fontFamily: FONT, fontSize: 120, fontWeight: 800, color: '#fff', letterSpacing: '-0.035em' }}>SmartWaste</span>
        </div>
        <div style={{ fontFamily: FONT, fontSize: 48, fontWeight: 700, color: C.grass300, marginTop: 18 }}>Angkut saat perlu, bukan sekadar sesuai jadwal.</div>
        <Enter at={c[2]} style={{ marginTop: 64, display: 'flex', alignItems: 'center', gap: 28 }}>
          <Img src={staticFile('its.png')} style={{ width: 92, height: 92, background: '#fff', borderRadius: 99, padding: 6 }} />
          <div>
            <div style={{ fontFamily: FONT, fontSize: 34, fontWeight: 800, color: '#fff' }}>Terima kasih. Kelompok 11, Final Project Smart City ITS</div>
            <div style={{ fontFamily: FONT, fontSize: 28, fontWeight: 500, color: 'rgba(255,255,255,.75)', marginTop: 6 }}>{MEMBERS.join('   |   ')}</div>
            <div style={{ fontFamily: FONT, fontSize: 28, fontWeight: 700, color: C.grass300, marginTop: 6 }}>github.com/Riverzn/SmartWaste</div>
          </div>
        </Enter>
      </AbsoluteFill>
    </SceneShell>
  );
};
