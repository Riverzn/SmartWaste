import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
// @ts-ignore
import { chapter } from '../timing.mjs';
import { C, FONT, clamp, ease } from '../theme';
import { Body, Enter, Headline, SceneShell, Sonar } from '../components/ui';

const ch = chapter('pembuka');
const c: number[] = ch.cues.map((q: any) => q.start);
const MEMBERS = ['Kanafira Vanesha Putri', 'S. Farhan Baig', 'Adiwidya Budi Pratama'];

// Tempat sampah isometrik sederhana yang terisi lalu meluap.
const ITEMS = [
  { x: -40, c: '#F5F7FA', w: 46, h: 34, r: 12 }, { x: 30, c: '#2563A8', w: 22, h: 60, r: -18 }, { x: -5, c: '#9AA5B1', w: 30, h: 40, r: 30 },
  { x: 55, c: '#2F9E5B', w: 40, h: 22, r: -8 }, { x: -60, c: '#F2B705', w: 34, h: 28, r: 22 }, { x: 10, c: '#E4E7EB', w: 50, h: 30, r: -25 },
  { x: -25, c: '#C47E66', w: 36, h: 36, r: 10 }, { x: 45, c: '#F5F7FA', w: 30, h: 48, r: 40 }, { x: -50, c: '#2563A8', w: 20, h: 54, r: 70 },
  { x: 20, c: '#9AA5B1', w: 44, h: 26, r: -40 },
];

const Bin: React.FC<{ t: number }> = ({ t }) => {
  const fill = interpolate(t, [0.4, 5.5], [0.15, 1.12], { ...clamp, easing: ease });
  const sensor = interpolate(t, [c[2], c[2] + 0.6], [0, 1], { ...clamp, easing: ease });
  return (
    <div style={{ position: 'relative', width: 420, height: 560 }}>
      {/* sampah jatuh */}
      {ITEMS.map((it, i) => {
        const s = 0.3 + i * 0.42;
        const p = interpolate(t, [s, s + 0.9], [0, 1], { ...clamp, easing: (x) => x * x });
        const restY = i < 7 ? 120 - i * 9 : 70 - (i - 7) * 14;
        const y = -420 + (restY + 420) * p;
        const out = i >= 7;
        return <div key={i} style={{ position: 'absolute', left: 210 + it.x + (out ? (i % 2 ? 150 : -170) * p : 0) - it.w / 2, top: out ? y + 340 * p : y, width: it.w, height: it.h, borderRadius: 6, background: it.c, rotate: `${it.r * p}deg`, opacity: p > 0 ? 1 : 0, boxShadow: 'inset 0 -6px 0 rgba(0,0,0,.12)' }} />;
      })}
      {/* badan */}
      <div style={{ position: 'absolute', left: 60, top: 150, width: 300, height: 380, background: '#323F4B', clipPath: 'polygon(0 0, 100% 0, 90% 100%, 10% 100%)' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${Math.min(1, fill) * 100}%`, background: 'linear-gradient(#5D6670,#3E4C59)' }} />
        {[0, 1, 2].map((k) => <div key={k} style={{ position: 'absolute', top: 40, bottom: 40, left: 80 + k * 70, width: 10, background: 'rgba(255,255,255,.06)' }} />)}
      </div>
      {/* tutup miring karena meluap */}
      <div style={{ position: 'absolute', left: 44, top: 126, width: 332, height: 30, borderRadius: 10, background: '#1F2933', rotate: `${interpolate(fill, [0.95, 1.12], [0, -14], clamp)}deg`, transformOrigin: '10% 50%' }}>
        <div style={{ position: 'absolute', left: 140, top: -16, width: 56, height: 18, borderRadius: 4, background: '#F5F7FA', opacity: sensor, boxShadow: `0 0 0 ${3 * sensor}px ${C.grass}` }} />
      </div>
      {sensor > 0 && <Sonar at={c[2] + 0.5} x={210} y={120} size={700} color={C.grass300} rings={3} dur={1.4} />}
    </div>
  );
};

export const S1Pembuka: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const showIntro = t < c[3] - 0.2;
  const titleIn = interpolate(t, [c[3], c[3] + 0.9], [0, 1], { ...clamp, easing: ease });
  return (
    <SceneShell frames={ch.frames} bg={C.asphalt950}>
      <AbsoluteFill style={{ background: 'radial-gradient(1200px 800px at 30% 60%, #1F3A2C 0%, transparent 70%)' }} />
      {showIntro && (
        <AbsoluteFill style={{ opacity: interpolate(t, [c[3] - 0.9, c[3] - 0.2], [1, 0], clamp) }}>
          <div style={{ position: 'absolute', left: 220, top: 240 }}><Bin t={t} /></div>
          <div style={{ position: 'absolute', left: 860, top: 330, width: 900 }}>
            {t < c[1] ? (
              <Enter at={c[0]}><Headline dark size={84}>Sudah penuh, kok belum diangkut?</Headline></Enter>
            ) : t < c[2] ? (
              <Enter at={c[1]}><Headline dark size={72}>Di taman kampus yang ramai, cepat terlihat dan cepat mengganggu.</Headline></Enter>
            ) : (
              <Enter at={c[2]}><Headline dark size={80}>Bagaimana kalau tempat sampah bisa memberi kabar sendiri?</Headline></Enter>
            )}
          </div>
        </AbsoluteFill>
      )}
      <Sonar at={c[3] - 0.3} x={960} y={500} size={3000} color={C.grass} rings={3} dur={1.3} />
      {t >= c[3] - 0.3 && (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: titleIn }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 34, scale: `${0.9 + 0.1 * titleIn}` }}>
            <Img src={staticFile('icon.svg')} style={{ width: 150, height: 150 }} />
            <div style={{ fontFamily: FONT, fontSize: 150, fontWeight: 800, color: C.white, letterSpacing: '-0.035em' }}>SmartWaste</div>
          </div>
          <Enter at={c[3] + 0.5}>
            <Body dark size={36} style={{ maxWidth: 1280, textAlign: 'center', marginTop: 26 }}>Sistem Pemantauan Kepenuhan Tempat Sampah dan Pelaporan Masyarakat Berbasis Internet of Things untuk Pengelolaan Sampah Perkotaan</Body>
          </Enter>
          <Enter at={c[4]} style={{ marginTop: 60, display: 'flex', alignItems: 'center', gap: 28 }}>
            <Img src={staticFile('its.png')} style={{ width: 84, height: 84, background: '#fff', borderRadius: 99, padding: 6 }} />
            <div>
              <div style={{ fontFamily: FONT, fontSize: 34, fontWeight: 800, color: C.white }}>Kelompok 11, Final Project Smart City ITS</div>
              <div style={{ fontFamily: FONT, fontSize: 28, fontWeight: 500, color: C.grass300, marginTop: 6 }}>{MEMBERS.join('   |   ')}</div>
            </div>
          </Enter>
        </AbsoluteFill>
      )}
    </SceneShell>
  );
};
