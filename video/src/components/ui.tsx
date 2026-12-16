import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig, spring } from 'remotion';
import { C, FONT, clamp, ease } from '../theme';

const sec = (s: number, fps: number) => Math.round(s * fps);

// Masuk/keluar adegan yang halus (fade + sedikit naik).
export const Enter: React.FC<{ at?: number; dur?: number; out?: number; y?: number; x?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at = 0, dur = 0.6, out, y = 24, x = 0, children, style }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const a = sec(at, fps); const d = sec(dur, fps);
  let o = interpolate(f, [a, a + d], [0, 1], { ...clamp, easing: ease });
  if (out != null) o = Math.min(o, interpolate(f, [sec(out, fps), sec(out, fps) + d * 0.7], [1, 0], clamp));
  const t = interpolate(f, [a, a + d], [1, 0], { ...clamp, easing: ease });
  return <div style={{ opacity: o, translate: `${x * t}px ${y * t}px`, ...style }}>{children}</div>;
};

// Label bab kiri atas, logo kanan atas.
export const Chrome: React.FC<{ num: number; label: string; dark?: boolean }> = ({ num, label, dark }) => {
  const ink = dark ? C.white : C.asphalt;
  return (
    <>
      <div style={{ position: 'absolute', left: 96, top: 64, display: 'flex', alignItems: 'center', gap: 16, fontFamily: FONT }}>
        <span style={{ fontSize: 26, fontWeight: 800, color: dark ? C.grass300 : C.grass600, fontVariantNumeric: 'tabular-nums' }}>{String(num).padStart(2, '0')}</span>
        <span style={{ width: 28, height: 2, background: dark ? 'rgba(255,255,255,.35)' : C.asphalt200 }} />
        <span style={{ fontSize: 26, fontWeight: 600, color: ink, opacity: 0.85 }}>{label}</span>
      </div>
      <div style={{ position: 'absolute', right: 96, top: 56, display: 'flex', alignItems: 'center', gap: 12, fontFamily: FONT }}>
        <Img src={staticFile('icon.svg')} style={{ width: 44, height: 44 }} />
        <span style={{ fontSize: 28, fontWeight: 800, color: ink }}>SmartWaste</span>
      </div>
    </>
  );
};

export const SimBadge: React.FC<{ text?: string; dark?: boolean; style?: React.CSSProperties }> = ({ text = 'Rencana penempatan (simulasi)', dark, style }) => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '10px 18px', borderRadius: 999, fontFamily: FONT, fontSize: 24, fontWeight: 700,
    background: dark ? 'rgba(255,255,255,.12)' : C.asphalt, color: C.white, ...style }}>
    <span style={{ width: 10, height: 10, borderRadius: 99, background: C.bin }} />{text}
  </div>
);

export const Kicker: React.FC<{ children: React.ReactNode; dark?: boolean }> = ({ children, dark }) => (
  <div style={{ fontFamily: FONT, fontSize: 30, fontWeight: 700, color: dark ? C.grass300 : C.grass600, marginBottom: 14 }}>{children}</div>
);
export const Headline: React.FC<{ children: React.ReactNode; dark?: boolean; size?: number }> = ({ children, dark, size = 72 }) => (
  <div style={{ fontFamily: FONT, fontSize: size, lineHeight: 1.06, fontWeight: 800, letterSpacing: '-0.02em', color: dark ? C.white : C.asphalt }}>{children}</div>
);
export const Body: React.FC<{ children: React.ReactNode; dark?: boolean; size?: number; style?: React.CSSProperties }> = ({ children, dark, size = 34, style }) => (
  <div style={{ fontFamily: FONT, fontSize: size, lineHeight: 1.35, fontWeight: 500, color: dark ? 'rgba(255,255,255,.8)' : C.asphalt600, maxWidth: 680, ...style }}>{children}</div>
);

// Riak sonar: dipakai sebagai transisi antarbab dan penanda sensor.
export const Sonar: React.FC<{ at?: number; x?: number | string; y?: number | string; color?: string; size?: number; rings?: number; dur?: number }> = ({ at = 0, x = '50%', y = '50%', color = C.grass300, size = 2400, rings = 3, dur = 1.2 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return (
    <>
      {Array.from({ length: rings }).map((_, i) => {
        const s = sec(at + i * 0.18, fps);
        const p = interpolate(f, [s, s + sec(dur, fps)], [0, 1], { ...clamp, easing: Easing_out });
        if (p <= 0 || p >= 1) return null;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: size * p, height: size * p, translate: '-50% -50%', borderRadius: '50%', border: `${6 - i * 1.5}px solid ${color}`, opacity: 1 - p }} />;
      })}
    </>
  );
};
const Easing_out = (t: number) => 1 - Math.pow(1 - t, 3);

// Bingkai adegan: fade masuk dan keluar di tepi bab.
export const SceneShell: React.FC<{ frames: number; bg: string; children: React.ReactNode }> = ({ frames, bg, children }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 12, frames - 12, frames], [0, 1, 1, 0], clamp);
  return <AbsoluteFill style={{ background: bg, fontFamily: FONT }}><AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill></AbsoluteFill>;
};

export const useSpring = (at: number, damping = 200) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  return spring({ frame: f - Math.round(at * fps), fps, config: { damping } });
};
