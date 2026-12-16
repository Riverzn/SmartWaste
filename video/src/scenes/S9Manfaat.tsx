import React from 'react';
import { Users, Truck, LayoutDashboard, Check } from 'lucide-react';
// @ts-ignore
import { chapter } from '../timing.mjs';
import { C, FONT } from '../theme';
import { Chrome, Enter, SceneShell } from '../components/ui';

const ch = chapter('manfaat');
const c: number[] = ch.cues.map((q: any) => q.start);

const ROLES = [
  { icon: Users, name: 'Warga', items: ['Peta dan status tempat sampah', 'Lapor dan pantau laporan', 'Edukasi memilah', 'Setoran dan poin'] },
  { icon: Truck, name: 'Petugas', items: ['Prioritas angkut otomatis', 'Tangani laporan warga', 'Verifikasi setoran'] },
  { icon: LayoutDashboard, name: 'Pengelola / DLH', items: ['Dasbor kondisi', 'Riwayat kepenuhan', 'Kesehatan perangkat', 'Ekspor data'] },
];
const PLAN = ['Tambah titik pemantauan', 'Notifikasi push', 'Rekomendasi rute', 'Prediksi waktu penuh', 'Penukaran poin'];

export const S9Manfaat: React.FC = () => (
  <SceneShell frames={ch.frames} bg={C.sky}>
    <Chrome num={9} label={ch.label} />
    <Enter at={c[0]} style={{ position: 'absolute', left: 120, top: 150, display: 'flex', alignItems: 'center', gap: 14, fontFamily: FONT, fontSize: 28, fontWeight: 700, color: C.grass600 }}>
      <Check size={30} />Sudah ada di aplikasi prototipe
    </Enter>
    <div style={{ position: 'absolute', left: 120, top: 215, display: 'flex', gap: 40 }}>
      {ROLES.map((r, i) => {
        const I = r.icon;
        return (
          <Enter key={r.name} at={c[i]} y={40} style={{ width: 540, background: '#fff', borderRadius: 28, padding: 36, boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <span style={{ width: 72, height: 72, borderRadius: 99, background: C.asphalt, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><I size={36} color="#fff" /></span>
              <span style={{ fontFamily: FONT, fontSize: 48, fontWeight: 800, color: C.asphalt }}>{r.name}</span>
            </div>
            <div style={{ marginTop: 26, display: 'flex', flexDirection: 'column', gap: 14 }}>
              {r.items.map((it) => <div key={it} style={{ fontFamily: FONT, fontSize: 32, fontWeight: 600, color: C.asphalt700, display: 'flex', alignItems: 'center', gap: 14 }}><span style={{ width: 12, height: 12, borderRadius: 99, background: C.grass }} />{it}</div>)}
            </div>
          </Enter>
        );
      })}
    </div>
    <Enter at={c[3]} style={{ position: 'absolute', left: 120, top: 700 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontFamily: FONT, fontSize: 28, fontWeight: 700, color: C.asphalt600 }}>
        <span style={{ padding: '6px 14px', borderRadius: 8, background: C.bin, color: C.asphalt, fontWeight: 800 }}>Rencana</span>Pengembangan berikutnya
      </div>
      <div style={{ display: 'flex', gap: 16, marginTop: 22, flexWrap: 'wrap', width: 1700 }}>
        {PLAN.map((p, i) => (
          <Enter key={p} at={c[3] + 0.3 + i * 0.35} y={16}>
            <span style={{ display: 'inline-block', fontFamily: FONT, fontSize: 30, fontWeight: 700, color: C.asphalt, padding: '14px 24px', borderRadius: 99, border: `3px dashed ${C.asphalt600}` }}>{p}</span>
          </Enter>
        ))}
      </div>
    </Enter>
  </SceneShell>
);
