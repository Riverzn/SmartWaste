import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
// @ts-ignore
import { chapter } from '../timing.mjs';
import { C, FONT, clamp } from '../theme';
import { Body, Chrome, Enter, Headline, Kicker, SceneShell } from '../components/ui';
import { Phone, Screen, Tap, Zoom } from '../components/Device';

const ch = chapter('warga');
const c: number[] = ch.cues.map((q: any) => q.start);

const screens: Screen[] = [
  { src: 'p_masuk.png', at: 0 },
  { src: 'p_peta.png', at: c[1] + 1.0 },
  { src: 'p_detail.png', at: c[5] + 1.0 },
  { src: 'p_detail_full.png', at: c[6], nav: 'nav_peta.png', scroll: [[c[6] + 0.4, c[6] + 5, 0, 446]] },
  { src: 'p_lapor.png', at: c[7] + 1.2 },
  { src: 'p_lapor_err.png', at: c[8] + 0.3 },
  { src: 'p_lapor_filled_full.png', at: c[9], hdr: 'hdr_lapor.png', nav: 'nav_lapor.png', scroll: [[c[9] + 1.6, c[9] + 4.4, 0, 419]] },
  { src: 'p_lapor_sending_full.png', at: c[10] + 0.6, hdr: 'hdr_lapor.png', nav: 'nav_lapor.png', scroll: [[c[10], c[10] + 0.01, 419, 419]] },
  { src: 'p_terkirim.png', at: c[10] + 2.0 },
  { src: 'p_notif.png', at: c[11] + 0.2 },
  { src: 'p_edu_full.png', at: c[12], hdr: 'hdr_edu.png', nav: 'nav_edukasi.png' },
  { src: 'p_edu_anorg_full.png', at: c[12] + 3.0, hdr: 'hdr_edu.png', nav: 'nav_edukasi.png', scroll: [[c[12] + 3.4, c[12] + 5.6, 0, 300]] },
  { src: 'p_edu_quiz_full.png', at: c[13], hdr: 'hdr_edu.png', nav: 'nav_edukasi.png', scroll: [[c[13], c[13] + 0.01, 663, 663]] },
  { src: 'p_poin_full.png', at: c[14], nav: 'nav_poin.png' },
  { src: 'p_setor_full.png', at: c[14] + 2.4 },
  { src: 'p_setor_kode.png', at: c[15] + 3.2 },
  { src: 'p_poin_pending_full.png', at: c[16] + 0.2, nav: 'nav_poin.png', scroll: [[c[16] + 1.2, c[16] + 3.2, 0, 173]] },
];

const taps: Tap[] = [
  { at: c[1] + 0.5, x: 195, y: 762 },
  { at: c[5] + 0.4, x: 195, y: 737 },
  { at: c[7] + 0.6, x: 195, y: 790 + 446 },
  { at: c[9] + 0.6, x: 99, y: 518 },
  { at: c[10] + 0.1, x: 195, y: 1030 },
  { at: c[12] + 2.5, x: 195, y: 716 },
  { at: c[14] + 1.7, x: 128, y: 250 },
  { at: c[15] + 0.3, x: 195, y: 166 },
  { at: c[15] + 1.2, x: 240, y: 554 },
  { at: c[15] + 1.6, x: 240, y: 554 },
  { at: c[15] + 2.6, x: 195, y: 760 },
];

const zooms: Zoom[] = [
  { at: c[2] + 0.6, scale: 1.25, x: 195, y: 470 },
  { at: c[3] + 0.2, scale: 1.22, x: 195, y: 250 },
  { at: c[4] + 0.2, scale: 1, x: 195, y: 422 },
  { at: c[6] + 0.2, scale: 1.18, x: 195, y: 470 },
  { at: c[7], scale: 1, x: 195, y: 422 },
  { at: c[8] + 0.6, scale: 1.2, x: 195, y: 300 },
  { at: c[9] + 0.2, scale: 1, x: 195, y: 422 },
  { at: c[15] + 3.5, scale: 1.2, x: 195, y: 360 },
  { at: c[16], scale: 1, x: 195, y: 422 },
];

const SECTIONS = [
  { from: 0, kicker: 'Untuk warga', title: 'Dibuka dari browser ponsel', body: 'Progressive Web App, tanpa perlu memasang dari toko aplikasi.' },
  { from: 2, kicker: 'Beranda', title: 'Peta 3D InfinITS Park', body: 'Tinggi pilar menunjukkan seberapa penuh tempat sampahnya.' },
  { from: 5, kicker: 'Detail', title: 'Kondisi satu tempat sampah', body: 'Isi, pembaruan, sensor, baterai, jarak, dan riwayat 24 jam.' },
  { from: 7, kicker: 'Lapor', title: 'Lapor dengan satu foto', body: 'Lokasi, foto, kategori, dan keterangan singkat.' },
  { from: 11, kicker: 'Notifikasi', title: 'Kabar langsung ke ponsel', body: 'Hampir penuh, laporan diproses, dan poin masuk.' },
  { from: 12, kicker: 'Edukasi', title: 'Belajar memilah', body: 'Organik, anorganik, B3, dan residu, lengkap dengan kuis.' },
  { from: 14, kicker: 'Setoran dan poin', title: 'Setor, lalu dapat poin', body: 'Poin masuk setelah setoran ditimbang petugas.' },
];

const Legend: React.FC<{ at: number; out: number }> = ({ at, out }) => (
  <Enter at={at} out={out} style={{ marginTop: 40, display: 'flex', flexDirection: 'column', gap: 18 }}>
    {[
      { col: C.grass, shape: 'circle', label: 'Aman', sub: 'di bawah 55%' },
      { col: C.bin, shape: 'tri', label: 'Waspada', sub: '55 sampai 79%' },
      { col: C.brick, shape: 'dia', label: 'Perlu diangkut', sub: '80% ke atas' },
    ].map((s) => (
      <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 18, fontFamily: FONT }}>
        <svg width="34" height="34" viewBox="0 0 10 10">{s.shape === 'circle' ? <circle cx="5" cy="5" r="5" fill={s.col} /> : s.shape === 'tri' ? <path d="M5 .5 9.8 9.5H.2z" fill={s.col} /> : <path d="M5 0 10 5 5 10 0 5z" fill={s.col} />}</svg>
        <span style={{ fontSize: 38, fontWeight: 800, color: C.asphalt }}>{s.label}</span>
        <span style={{ fontSize: 28, fontWeight: 500, color: C.asphalt600 }}>{s.sub}</span>
      </div>
    ))}
  </Enter>
);

export const S6Warga: React.FC = () => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const idx = SECTIONS.reduce((a, s, i) => (t >= c[s.from] - 0.2 ? i : a), 0);
  const s = SECTIONS[idx];
  const sAt = c[s.from] - 0.2;
  return (
    <SceneShell frames={ch.frames} bg={C.sky}>
      <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(900px 700px at 72% 50%, ${C.sky200} 0%, transparent 70%)` }} />
      <Chrome num={6} label={ch.label} />
      <div style={{ position: 'absolute', left: 120, top: 250, width: 720 }} key={idx}>
        <Enter at={Math.max(0, sAt)}><Kicker>{s.kicker}</Kicker></Enter>
        <Enter at={Math.max(0, sAt) + 0.1}><Headline size={76}>{s.title}</Headline></Enter>
        <Enter at={Math.max(0, sAt) + 0.3} style={{ marginTop: 28 }}><Body>{s.body}</Body></Enter>
        {idx === 1 && <Legend at={c[4]} out={c[5] - 0.6} />}
      </div>
      <Phone screens={screens} taps={taps} zooms={zooms} x={1340} y={505} enterAt={c[0]} />
      {/* titik kemajuan fitur */}
      <div style={{ position: 'absolute', left: 120, top: 800, display: 'flex', gap: 10 }}>
        {SECTIONS.map((_, i) => <span key={i} style={{ width: i === idx ? 40 : 12, height: 12, borderRadius: 99, background: i <= idx ? C.grass600 : C.asphalt200 }} />)}
      </div>
    </SceneShell>
  );
};
