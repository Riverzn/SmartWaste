import React from 'react';
import { Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { C, FONT, clamp, ease } from '../theme';

// Satu layar = satu tangkapan dari aplikasi. Koordinat dalam piksel CSS aplikasi (lebar 390 untuk HP).
export type Screen = {
  src: string;          // nama file di public/ui
  at: number;           // detik muncul (crossfade dari layar sebelumnya)
  scroll?: [number, number, number, number][]; // [t0, t1, y0, y1] dalam px CSS
  nav?: string;  // potongan navigasi bawah (tetap) untuk halaman warga
  hdr?: string;  // potongan header lengket
};
export type Tap = { at: number; x: number; y: number }; // y = posisi di halaman (sudah termasuk scroll)
export type Zoom = { at: number; dur?: number; scale: number; x: number; y: number }; // titik fokus dalam px CSS layar

const sec = (s: number, fps: number) => Math.round(s * fps);

function scrollAt(sc: Screen, t: number) {
  if (!sc.scroll) return 0;
  let y = 0;
  for (const [t0, t1, y0, y1] of sc.scroll) {
    if (t >= t0) y = interpolate(t, [t0, t1], [y0, y1], { ...clamp, easing: ease });
  }
  return y;
}

function zoomAt(zooms: Zoom[] | undefined, t: number) {
  let cur = { scale: 1, x: 195, y: 422 };
  if (!zooms) return cur;
  for (const z of zooms) {
    if (t < z.at) break;
    const p = interpolate(t, [z.at, z.at + (z.dur ?? 0.8)], [0, 1], { ...clamp, easing: ease });
    cur = { scale: cur.scale + (z.scale - cur.scale) * p, x: cur.x + (z.x - cur.x) * p, y: cur.y + (z.y - cur.y) * p };
  }
  return cur;
}

const Screens: React.FC<{ screens: Screen[]; t: number; cssW: number; dispW: number }> = ({ screens, t, cssW, dispW }) => {
  const k = dispW / cssW;
  return (
    <>
      {screens.map((sc, i) => {
        const next = screens[i + 1];
        const fadeIn = i === 0 ? 1 : interpolate(t, [sc.at, sc.at + 0.35], [0, 1], clamp);
        if (t < sc.at - 0.01 && i > 0) return null;
        if (next && t > next.at + 0.4) return null;
        const y = scrollAt(sc, t);
        return (
          <div key={i} style={{ position: 'absolute', inset: 0, opacity: fadeIn }}>
            <Img src={staticFile(`ui/${sc.src}`)} style={{ position: 'absolute', left: 0, top: 0, width: dispW, translate: `0px ${-y * k}px` }} />
            {sc.hdr && y > 2 && <Img src={staticFile(`ui/${sc.hdr}`)} style={{ position: 'absolute', left: 0, top: 0, width: dispW }} />}
            {sc.nav && (
              <>
                <Img src={staticFile(`ui/${sc.nav}`)} style={{ position: 'absolute', left: 0, top: (844 - 65) * k, width: dispW }} />
                <div style={{ position: 'absolute', left: 195 * k, top: 790 * k, width: 56 * k, height: 56 * k, translate: '-50% -50%', borderRadius: 99, background: '#26844B', boxShadow: `0 0 0 ${4 * k}px #fff, 0 12px 32px -12px rgba(31,41,51,.35)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <div style={{ position: 'absolute', width: 22 * k, height: 2.6 * k, background: '#fff', borderRadius: 2 }} />
                  <div style={{ position: 'absolute', width: 2.6 * k, height: 22 * k, background: '#fff', borderRadius: 2 }} />
                </div>
              </>
            )}
          </div>
        );
      })}
    </>
  );
};

const TapRing: React.FC<{ taps: Tap[]; t: number; k: number; scrollY: number }> = ({ taps, t, k, scrollY }) => (
  <>
    {taps.map((tp, i) => {
      const p = (t - tp.at) / 0.7;
      if (p < -0.35 || p > 1) return null;
      const pre = Math.max(0, Math.min(1, (p + 0.35) / 0.35));
      const press = p < 0 ? pre : 1;
      return (
        <div key={i} style={{ position: 'absolute', left: tp.x * k, top: (tp.y - scrollY) * k, translate: '-50% -50%', pointerEvents: 'none' }}>
          <div style={{ width: 54, height: 54, borderRadius: 99, background: 'rgba(31,41,51,.28)', border: '3px solid rgba(255,255,255,.9)', scale: `${p < 0 ? 1 - 0.15 * press : 0.85}`, opacity: p < 0 ? pre : 1 - p }} />
          {p >= 0 && <div style={{ position: 'absolute', left: '50%', top: '50%', width: 54 + 70 * p, height: 54 + 70 * p, translate: '-50% -50%', borderRadius: 99, border: `3px solid ${C.white}`, opacity: 1 - p }} />}
        </div>
      );
    })}
  </>
);

// HP mengambang. Ukuran layar 380x822 (rasio 390x844).
export const Phone: React.FC<{ screens: Screen[]; taps?: Tap[]; zooms?: Zoom[]; x?: number; y?: number; scale?: number; enterAt?: number; tilt?: number }> = ({ screens, taps = [], zooms, x = 1360, y = 490, scale = 0.88, enterAt = 0, tilt = -5 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = f / fps;
  const SW = 380; const SH = 822; const B = 14;
  const enter = interpolate(f, [sec(enterAt, fps), sec(enterAt + 0.9, fps)], [0, 1], { ...clamp, easing: ease });
  const float = Math.sin(t * 1.4) * 7;
  const z = zoomAt(zooms, t);
  const active = [...screens].reverse().find((s) => t >= s.at) ?? screens[0];
  const sy = scrollAt(active, t);
  return (
    <div style={{ position: 'absolute', left: x, top: y, translate: `-50% calc(-50% + ${(1 - enter) * 160 + float}px)`, opacity: enter, scale: `${scale * z.scale}`,
      transformOrigin: `${B + z.x * (SW / 390)}px ${B + z.y * (SH / 844)}px`, rotate: `${tilt * enter * (1 / z.scale)}deg` }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 64, boxShadow: '0 60px 90px -30px rgba(17,24,32,.55), 0 20px 40px -20px rgba(17,24,32,.4)' }} />
      <div style={{ width: SW + B * 2, height: SH + B * 2, borderRadius: 64, background: '#14191F', padding: B, boxSizing: 'border-box', position: 'relative' }}>
        <div style={{ width: SW, height: SH, borderRadius: 50, overflow: 'hidden', position: 'relative', background: C.sky }}>
          <Screens screens={screens} t={t} cssW={390} dispW={SW} />
          <TapRing taps={taps} t={t} k={SW / 390} scrollY={sy} />
        </div>
        <div style={{ position: 'absolute', top: B + 10, left: '50%', translate: '-50% 0', width: 110, height: 30, borderRadius: 20, background: '#14191F' }} />
      </div>
    </div>
  );
};

// Laptop mengambang dengan bingkai browser, untuk dasbor pengelola (lebar CSS 1440).
export const Laptop: React.FC<{ screens: Screen[]; x?: number; y?: number; width?: number; enterAt?: number; zooms?: Zoom[]; url?: string }> = ({ screens, x = 960, y = 470, width = 1180, enterAt = 0, zooms, url = 'smartwaste.app/pengelola' }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const t = f / fps;
  const enter = interpolate(f, [sec(enterAt, fps), sec(enterAt + 0.9, fps)], [0, 1], { ...clamp, easing: ease });
  const H = Math.round(width * 900 / 1440);
  const z = zoomAt(zooms, t);
  const float = Math.sin(t * 1.2) * 6;
  return (
    <div style={{ position: 'absolute', left: x, top: y, translate: `-50% calc(-50% + ${(1 - enter) * 140 + float}px)`, opacity: enter, scale: `${z.scale}`,
      transformOrigin: `${z.x * (width / 1440)}px ${44 + z.y * (width / 1440)}px` }}>
      <div style={{ width, borderRadius: '22px 22px 0 0', background: '#14191F', padding: 12, boxShadow: '0 50px 90px -30px rgba(17,24,32,.5)' }}>
        <div style={{ height: 44, background: '#F5F7FA', borderRadius: '12px 12px 0 0', display: 'flex', alignItems: 'center', gap: 10, padding: '0 16px' }}>
          {['#E4572E', '#F2B705', '#2F9E5B'].map((c) => <span key={c} style={{ width: 13, height: 13, borderRadius: 99, background: c }} />)}
          <div style={{ marginLeft: 18, flex: 1, height: 28, borderRadius: 8, background: C.asphalt100, fontFamily: FONT, fontSize: 17, color: C.asphalt600, display: 'flex', alignItems: 'center', paddingLeft: 14 }}>{url}</div>
        </div>
        <div style={{ width: width - 24, height: H, overflow: 'hidden', position: 'relative', background: C.sky }}>
          <Screens screens={screens} t={t} cssW={1440} dispW={width - 24} />
        </div>
      </div>
      <div style={{ width: width + 140, height: 26, marginLeft: -70, background: 'linear-gradient(#D4D9DE,#9AA5B1)', borderRadius: '0 0 26px 26px' }} />
    </div>
  );
};
