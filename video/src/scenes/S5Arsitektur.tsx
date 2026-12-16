import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Cpu, RadioTower, Server, Smartphone, Truck, Laptop, BellRing } from 'lucide-react';
// @ts-ignore
import { chapter } from '../timing.mjs';
import { C, FONT, clamp, ease } from '../theme';
import { Chrome, Enter, Headline, SceneShell } from '../components/ui';

const ch = chapter('arsitektur');
const c: number[] = ch.cues.map((q: any) => q.start);
const XS = [300, 760, 1220, 1640];
const Y = 470;
const LAYERS = [
  { name: 'Perangkat', tech: 'ESP32 + LoRa', sub: 'A02YYUW, RFM95W', icon: Cpu },
  { name: 'Jaringan', tech: 'LoRaWAN', sub: 'gateway + network server', icon: RadioTower },
  { name: 'Platform', tech: 'ThingsBoard', sub: 'telemetri + rule chain', icon: Server },
  { name: 'Aplikasi', tech: 'PWA SmartWaste', sub: 'warga, petugas, pengelola', icon: Smartphone },
];

export const S5Arsitektur: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const lit = (i: number) => interpolate(t, [c[i + 1], c[i + 1] + 0.5], [0, 1], clamp);
  const flowOn = t > c[2];
  return (
    <SceneShell frames={ch.frames} bg={C.asphalt950}>
      <Chrome num={5} label={ch.label} dark />
      <div style={{ position: 'absolute', left: 96, top: 150 }}>
        <Enter at={c[0]}><Headline dark size={60}>Data mengalir melalui empat lapisan</Headline></Enter>
      </div>
      {/* garis penghubung */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {XS.slice(0, 3).map((x, i) => {
          const p = interpolate(t, [c[i + 2] - 0.2, c[i + 2] + 0.6], [0, 1], { ...clamp, easing: ease });
          return (
            <g key={i}>
              <line x1={x + 90} y1={Y} x2={XS[i + 1] - 90} y2={Y} stroke="rgba(255,255,255,.12)" strokeWidth={6} strokeLinecap="round" />
              <line x1={x + 90} y1={Y} x2={x + 90 + (XS[i + 1] - x - 180) * p} y2={Y} stroke={C.grass300} strokeWidth={6} strokeLinecap="round" />
            </g>
          );
        })}
      </svg>
      {/* paket data bergerak */}
      {flowOn && Array.from({ length: 6 }).map((_, k) => {
        const period = 2.4; const t0 = c[2] + k * period * 0.5;
        const p = ((t - t0) % (period * 3)) / (period * 3);
        if (t < t0) return null;
        const reach = t < c[3] ? 1 / 3 : t < c[4] ? 2 / 3 : 1;
        if (p > reach) return null;
        const x = XS[0] + (XS[3] - XS[0]) * p;
        return (
          <div key={k} style={{ position: 'absolute', left: x, top: Y, translate: '-50% -50%' }}>
            <div style={{ width: 22, height: 22, borderRadius: 99, background: C.bin, boxShadow: `0 0 0 8px rgba(242,183,5,.25)` }} />
            {k === 0 && <div style={{ position: 'absolute', top: -58, left: '50%', translate: '-50% 0', fontFamily: FONT, fontSize: 20, fontWeight: 700, color: C.asphalt, background: C.bin, padding: '6px 12px', borderRadius: 10, whiteSpace: 'nowrap' }}>SW-02  isi 63%</div>}
          </div>
        );
      })}
      {LAYERS.map((L, i) => {
        const on = lit(i); const Icon = L.icon;
        const active = t >= c[i + 1] && t < (c[i + 2] ?? 99);
        return (
          <div key={L.name} style={{ position: 'absolute', left: XS[i], top: Y, translate: '-50% -90px', width: 380, textAlign: 'center', opacity: 0.35 + 0.65 * on }}>
            <div style={{ width: 180, height: 180, margin: '0 auto', borderRadius: 99, display: 'flex', alignItems: 'center', justifyContent: 'center', translate: '0 -0px',
              background: on > 0.5 ? (active ? C.grass : '#24323D') : '#1B252E', border: `3px solid ${on > 0.5 ? C.grass300 : 'rgba(255,255,255,.12)'}`, scale: `${active ? 1.06 : 1}` }}>
              <Icon size={78} color="#fff" strokeWidth={1.6} />
            </div>
            <div style={{ fontFamily: FONT, fontSize: 24, fontWeight: 700, color: C.grass300, marginTop: 28 }}>Lapisan {i + 1}</div>
            <div style={{ fontFamily: FONT, fontSize: 48, fontWeight: 800, color: '#fff', marginTop: 4 }}>{L.name}</div>
            <div style={{ fontFamily: FONT, fontSize: 32, fontWeight: 700, color: '#fff', marginTop: 10 }}>{L.tech}</div>
            <div style={{ fontFamily: FONT, fontSize: 26, fontWeight: 500, color: 'rgba(255,255,255,.7)', marginTop: 6 }}>{L.sub}</div>
          </div>
        );
      })}
      {/* rule chain di bawah platform */}
      <Enter at={c[3] + 0.8} style={{ position: 'absolute', left: XS[2] - 210, top: 820, display: 'flex', alignItems: 'center', gap: 14 }}>
        <span style={{ fontFamily: FONT, fontSize: 22, fontWeight: 700, color: '#fff', padding: '10px 14px', borderRadius: 10, background: '#24323D' }}>telemetri</span>
        <span style={{ fontFamily: FONT, fontSize: 22, fontWeight: 800, color: C.asphalt, padding: '10px 14px', background: C.bin, borderRadius: 10 }}>isi ≥ 80%?</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: FONT, fontSize: 22, fontWeight: 700, color: '#fff', padding: '10px 14px', borderRadius: 10, background: C.brick }}><BellRing size={22} />peringatan</span>
      </Enter>
      {/* tiga pengguna */}
      <Enter at={c[4] + 0.6} style={{ position: 'absolute', left: XS[3] - 190, top: 820, display: 'flex', gap: 12 }}>
        {[[Smartphone, 'Warga'], [Truck, 'Petugas'], [Laptop, 'Pengelola']].map(([I, n]: any) => (
          <span key={n} style={{ display: 'flex', alignItems: 'center', gap: 8, fontFamily: FONT, fontSize: 22, fontWeight: 700, color: '#fff', padding: '10px 14px', borderRadius: 10, background: '#24323D' }}><I size={22} />{n}</span>
        ))}
      </Enter>
    </SceneShell>
  );
};
