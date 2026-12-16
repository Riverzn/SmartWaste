import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { ClipboardList, CalendarClock, Smartphone, Truck, Clock3 } from 'lucide-react';
// @ts-ignore
import { chapter } from '../timing.mjs';
import { C, FONT, clamp, ease } from '../theme';
import { Chrome, Enter, Headline, SceneShell } from '../components/ui';

const ch = chapter('masalah');
const c: number[] = ch.cues.map((q: any) => q.start);

const MiniBin: React.FC<{ v: number; size?: number }> = ({ v, size = 60 }) => {
  const col = v >= 80 ? C.brick : v >= 55 ? C.bin : C.grass;
  return (
    <div style={{ width: size, height: size * 1.25, position: 'relative' }}>
      <div style={{ position: 'absolute', inset: 0, top: size * 0.12, background: '#3E4C59', clipPath: 'polygon(0 0,100% 0,88% 100%,12% 100%)', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: `${Math.min(100, v)}%`, background: col }} />
      </div>
      <div style={{ position: 'absolute', left: -4, right: -4, top: 0, height: size * 0.14, borderRadius: 4, background: '#1F2933' }} />
    </div>
  );
};

const Card: React.FC<{ at: number; n: string; icon: React.ReactNode; title: string; children: React.ReactNode; active: boolean }> = ({ at, n, icon, title, children, active }) => (
  <Enter at={at} y={40} style={{ width: 500 }}>
    <div style={{ height: 300, borderRadius: 28, background: active ? '#24323D' : '#1B252E', border: `2px solid ${active ? C.grass300 : 'rgba(255,255,255,.08)'}`, position: 'relative', overflow: 'hidden', padding: 28, boxSizing: 'border-box' }}>
      {children}
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 28 }}>
      <span style={{ width: 52, height: 52, borderRadius: 99, background: active ? C.grass : 'rgba(255,255,255,.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>{icon}</span>
      <span style={{ fontFamily: FONT, fontSize: 24, fontWeight: 700, color: C.grass300 }}>{n}</span>
    </div>
    <div style={{ fontFamily: FONT, fontSize: 44, fontWeight: 800, color: '#fff', marginTop: 12, lineHeight: 1.1 }}>{title}</div>
  </Enter>
);

export const S2Masalah: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const merge = interpolate(t, [c[4], c[4] + 1], [0, 1], { ...clamp, easing: ease });
  const act = (i: number) => t >= c[i] && t < (c[i + 1] ?? 99);
  // kartu 1: petugas berjalan memeriksa satu per satu
  const walk = interpolate(t, [c[1], c[1] + 5], [0, 1], clamp);
  // kartu 2: truk lewat sesuai jadwal
  const truck = interpolate(t, [c[2] + 0.5, c[2] + 6.5], [-80, 520], clamp);
  return (
    <SceneShell frames={ch.frames} bg={C.asphalt950}>
      <Chrome num={2} label={ch.label} dark />
      <div style={{ position: 'absolute', left: 120, top: 150, opacity: 1 - merge }}>
        <Enter at={c[0]}><Headline dark size={64}>Tiga masalah yang ingin kami selesaikan</Headline></Enter>
      </div>
      <div style={{ position: 'absolute', left: 120, top: 300, display: 'flex', gap: 60, opacity: 1 - merge * 0.85, scale: `${1 - merge * 0.12}`, transformOrigin: '50% 30%' }}>
        <Card at={c[1]} n="Satu" icon={<ClipboardList size={26} />} title="Dicek manual, info terlambat" active={act(1)}>
          <div style={{ position: 'absolute', bottom: 40, left: 40, right: 40, display: 'flex', justifyContent: 'space-between' }}>
            {[35, 92, 60].map((v, i) => <MiniBin key={i} v={v} />)}
          </div>
          <div style={{ position: 'absolute', bottom: 150, left: 40 + walk * 330, width: 44, height: 44, borderRadius: 99, background: C.bin, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ClipboardList size={24} color="#1F2933" /></div>
          <div style={{ position: 'absolute', top: 26, right: 26, display: 'flex', alignItems: 'center', gap: 8, color: '#fff', fontFamily: FONT, fontSize: 24, fontWeight: 700 }}>
            <Clock3 size={26} style={{ rotate: `${t * 90}deg` }} />{`${Math.floor(8 + walk * 3)}.${String(Math.floor((walk * 180) % 60)).padStart(2, '0')}`}
          </div>
        </Card>
        <Card at={c[2]} n="Dua" icon={<CalendarClock size={26} />} title="Angkut sesuai jadwal, bukan kondisi" active={act(2)}>
          <div style={{ position: 'absolute', bottom: 56, left: 60, display: 'flex', gap: 170 }}>
            <MiniBin v={18} /><MiniBin v={100} />
          </div>
          <div style={{ position: 'absolute', bottom: 20, left: 0, right: 0, height: 10, background: 'rgba(255,255,255,.12)' }} />
          <div style={{ position: 'absolute', bottom: 30, left: truck, color: C.white }}><Truck size={64} /></div>
          <div style={{ position: 'absolute', top: 26, left: 26, display: 'flex', gap: 8 }}>
            {['07.00', '15.00'].map((h) => <span key={h} style={{ fontFamily: FONT, fontSize: 22, fontWeight: 700, color: '#fff', padding: '6px 12px', borderRadius: 10, background: 'rgba(255,255,255,.12)' }}>{h}</span>)}
          </div>
        </Card>
        <Card at={c[3]} n="Tiga" icon={<Smartphone size={26} />} title="Sulit melapor dan memilah" active={act(3)}>
          <div style={{ position: 'absolute', left: 50, top: 40, width: 120, height: 220, borderRadius: 22, border: '6px solid #fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontSize: 90, fontWeight: 800, color: C.bin }}>?</div>
          <div style={{ position: 'absolute', right: 60, bottom: 50 }}><MiniBin v={70} size={90} /></div>
          {[[C.grass, 290, 70], [C.blue, 340, 40], [C.brick, 380, 90], [C.bin, 320, 110]].map(([col, x, y], i) => (
            <div key={i} style={{ position: 'absolute', left: x as number, top: (y as number) + Math.sin(t * 2 + i) * 6, width: 26, height: 26, borderRadius: 6, background: col as string, rotate: `${i * 30}deg` }} />
          ))}
        </Card>
      </div>
      {merge > 0 && (
        <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center', opacity: merge }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 26, padding: '28px 48px', borderRadius: 999, background: C.grass, scale: `${0.8 + 0.2 * merge}` }}>
            <Img src={staticFile('icon.svg')} style={{ width: 84, height: 84 }} />
            <span style={{ fontFamily: FONT, fontSize: 64, fontWeight: 800, color: '#fff' }}>Satu sistem yang terhubung</span>
          </div>
        </AbsoluteFill>
      )}
    </SceneShell>
  );
};
