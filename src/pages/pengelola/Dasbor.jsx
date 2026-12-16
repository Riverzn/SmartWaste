import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Map, LineChart as LineIcon, Cpu, FileText, Download, LogOut, BatteryLow, Battery, Signal, TriangleAlert } from 'lucide-react';
import { useStore } from '../../data/store';
import { useAuth } from '../../data/auth';
import { FACILITIES, USERS } from '../../data/seed';
import { STATUS, statusOf, timeAgo, fmtTime } from '../../lib/status';
import { Button, ErrorBanner, StatusGlyph, StatusPill, cx } from '../../components/ui';
import { Map3D, SimBadge } from '../../components/Shared';
import { LineChart } from '../../components/Chart';

const NAV = [
  { href: '#ringkasan', label: 'Ringkasan', icon: LayoutDashboard },
  { href: '#peta', label: 'Peta', icon: Map },
  { href: '#riwayat', label: 'Riwayat', icon: LineIcon },
  { href: '#perangkat', label: 'Perangkat', icon: Cpu },
  { href: '#laporan', label: 'Laporan', icon: FileText },
];
const LINE_COLORS = ['#1F2933', '#2C6E9E', '#26844B'];

export default function Dasbor() {
  const { sensors, reports, loading, netError, retry, now, showToast } = useStore();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const signOut = () => { logout(); navigate('/masuk', { replace: true }); };
  const [sel, setSel] = useState(null);
  const [exporting, setExporting] = useState(false);
  const avg = Math.round(sensors.reduce((a, s) => a + s.fill, 0) / sensors.length);
  const full = sensors.filter((s) => statusOf(s.fill, s.online) === 'full');
  const open = reports.filter((r) => r.status !== 'selesai');
  const online = sensors.filter((s) => s.online && now - s.lastSeen < 15 * 60000).length;
  const resolved = reports.filter((r) => r.resolvedAt);
  const respH = resolved.length ? Math.round(resolved.reduce((a, r) => a + (r.resolvedAt - r.createdAt), 0) / resolved.length / 36e5) : null;
  const lowBat = sensors.filter((s) => s.battery < 20);

  const exportCsv = () => {
    setExporting(true);
    setTimeout(() => {
      const rows = [['id_perangkat', 'lokasi', 'waktu', 'isi_persen']];
      sensors.forEach((s) => s.history.forEach((p) => rows.push([s.id, s.name, new Date(p.ts).toISOString(), p.v])));
      const csv = rows.map((r) => r.join(',')).join('\n');
      const inFrame = (() => { try { return window.self !== window.top; } catch { return true; } })();
      if (inFrame) {
        navigator.clipboard?.writeText(csv).then(() => showToast('Data 24 jam disalin sebagai CSV'), () => showToast('Browser menolak menyalin. Buka aplikasi di tab sendiri untuk mengunduh.', 'error'));
      } else {
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'smartwaste-infinits-24jam.csv'; a.click();
        URL.revokeObjectURL(a.href); showToast('Data 24 jam diunduh sebagai CSV');
      }
      setExporting(false);
    }, 500);
  };

  const alerts = [
    ...full.map((s) => ({ id: `f-${s.id}`, tone: 'full', title: `${s.name} ${Math.round(s.fill)}%`, body: 'Melewati ambang 80%, masuk prioritas angkut.' })),
    ...lowBat.map((s) => ({ id: `b-${s.id}`, tone: 'warn', title: `Baterai ${s.id} tinggal ${s.battery}%`, body: `Jadwalkan pengisian di ${s.name}.` })),
    ...open.filter((r) => r.status === 'baru').map((r) => ({ id: r.id, tone: 'report', title: `Laporan baru ${r.id}`, body: `${r.category}, ${sensors.find((x) => x.id === r.sensorId)?.name}.` })),
  ];

  const kpis = [
    { k: 'Rata-rata isi', v: `${avg}%` },
    { k: 'Perlu diangkut', v: `${full.length} dari ${sensors.length}`, tone: full.length ? 'text-brick-700' : '' },
    { k: 'Laporan terbuka', v: open.length },
    { k: 'Perangkat aktif', v: `${online}/${sensors.length}` },
    { k: 'Waktu tangani laporan', v: respH != null ? `${respH} jam` : '—' },
  ];

  return (
    <div className="min-h-screen bg-sky-100 lg:pl-60">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col bg-asphalt-900 px-4 py-6 text-white lg:flex">
        <div className="flex items-center gap-3 px-2"><img src="./icon.svg" alt="" className="h-9 w-9" /><span className="font-extrabold">SmartWaste</span></div>
        <nav aria-label="Bagian dasbor" className="mt-10 space-y-1">
          {NAV.map(({ href, label, icon: Icon }) => (
            <a key={href} href={href} onClick={(e) => { e.preventDefault(); document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' }); }}
              className="flex min-h-[44px] items-center gap-3 rounded-md px-3 text-sm font-semibold text-asphalt-200 transition-colors hover:bg-white/10 hover:text-white">
              <Icon className="h-5 w-5" aria-hidden />{label}
            </a>
          ))}
        </nav>
        <div className="mt-auto border-t border-white/10 px-2 pt-4">
          <p className="text-sm font-bold">{USERS.pengelola.name}</p><p className="text-xs text-asphalt-300">{USERS.pengelola.sub}</p>
          <button type="button" onClick={signOut} className="mt-3 inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-asphalt-200 hover:text-white"><LogOut className="h-4 w-4" aria-hidden />Keluar</button>
        </div>
      </aside>

      <main className="mx-auto max-w-[1180px] px-4 pb-16 md:px-8">
        <header id="ringkasan" className="flex flex-wrap items-end justify-between gap-4 pb-6 pt-6 lg:pt-10">
          <div>
            <div className="mb-3 flex items-center gap-2 lg:hidden"><img src="./icon.svg" alt="" className="h-8 w-8" /><span className="font-extrabold">SmartWaste</span><button type="button" onClick={signOut} className="ml-auto text-sm font-semibold text-asphalt-600 underline">Keluar</button></div>
            <h1 className="text-xl font-extrabold">Kondisi InfinITS Park</h1>
            <p className="mt-1 text-sm text-asphalt-600">Uji coba 3 unit sensor. Diperbarui pukul {fmtTime(now)}.</p>
          </div>
          <div className="flex items-center gap-3"><SimBadge /><Button variant="secondary" size="sm" icon={Download} loading={exporting} onClick={exportCsv}>Ekspor CSV</Button></div>
        </header>
        {netError && <div className="mb-6"><ErrorBanner onRetry={retry} /></div>}

        {/* KPI: satu strip terbagi, bukan deretan kartu */}
        <dl className="grid grid-cols-2 overflow-hidden rounded-xl bg-white md:grid-cols-5">
          {kpis.map((x, i) => (
            <div key={x.k} className={cx('px-5 py-5', i > 0 && 'md:border-l', i % 2 === 1 && 'border-l md:border-l', i > 1 && 'border-t md:border-t-0', 'border-asphalt-200', i === 4 && 'col-span-2 md:col-span-1')}>
              <dt className="text-sm font-semibold text-asphalt-600">{x.k}</dt>
              <dd className={cx('num mt-1 text-lg font-extrabold', x.tone)}>{loading ? <span className="skeleton inline-block h-7 w-16 align-middle" /> : x.v}</dd>
            </div>
          ))}
        </dl>

        <div id="peta" className="mt-6 grid scroll-mt-6 grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <section className="overflow-hidden rounded-xl bg-sky-200/60" aria-label="Peta perangkat">
            <Map3D sensors={sensors} facilities={FACILITIES} selectedId={sel} onSelect={setSel} className="h-[360px] w-full md:h-[440px]" />
          </section>
          <section className="rounded-xl bg-white p-5" aria-labelledby="peringatan">
            <h2 id="peringatan" className="text-md font-bold">Perlu perhatian</h2>
            {alerts.length === 0 ? <p className="mt-3 text-sm text-asphalt-600">Tidak ada peringatan. Semua normal.</p> : (
              <ul className="mt-3 divide-y divide-asphalt-200">
                {alerts.map((a) => (
                  <li key={a.id} className="flex gap-3 py-3">
                    <span className={cx('mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full', a.tone === 'full' ? 'bg-brick-50 text-brick-700' : a.tone === 'warn' ? 'bg-bin-100 text-bin-700' : 'bg-sky-200 text-sky-700')}>
                      {a.tone === 'warn' ? <BatteryLow className="h-4 w-4" aria-hidden /> : a.tone === 'full' ? <TriangleAlert className="h-4 w-4" aria-hidden /> : <FileText className="h-4 w-4" aria-hidden />}
                    </span>
                    <div><p className="font-semibold">{a.title}</p><p className="text-sm text-asphalt-600">{a.body}</p></div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <section id="riwayat" className="mt-6 scroll-mt-6 rounded-xl bg-white p-5 md:p-6">
          <h2 className="text-md font-bold">Isi tempat sampah, 24 jam terakhir</h2>
          <p className="mb-4 text-sm text-asphalt-600">Garis turun tajam menandai pengangkutan. Bandingkan dengan jadwal tetap pukul 07.00 dan 15.00.</p>
          <LineChart series={sensors.map((s, i) => ({ id: s.id, name: `${s.id} ${s.name}`, color: LINE_COLORS[i % 3], points: s.history }))} />
        </section>

        <section id="perangkat" className="mt-6 scroll-mt-6 rounded-xl bg-white p-5 md:p-6">
          <h2 className="text-md font-bold">Kesehatan perangkat</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left">
              <thead><tr className="border-b border-asphalt-200 text-sm text-asphalt-600">{['Perangkat', 'Status', 'Isi', 'Baterai', 'Sinyal', 'Terakhir kirim'].map((h) => <th key={h} className="py-3 pr-4 font-semibold">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-asphalt-200">
                {sensors.map((s) => {
                  const st = statusOf(s.fill, s.online);
                  return (
                    <tr key={s.id} className="transition-colors hover:bg-sky-50">
                      <td className="py-3 pr-4"><p className="font-semibold">{s.id}</p><p className="text-sm text-asphalt-600">{s.name}</p></td>
                      <td className="py-3 pr-4"><StatusPill status={st} /></td>
                      <td className="num py-3 pr-4 font-bold">{Math.round(s.fill)}%</td>
                      <td className="py-3 pr-4"><span className={cx('inline-flex items-center gap-1.5 font-semibold', s.battery < 20 && 'text-brick-700')}>{s.battery < 20 ? <BatteryLow className="h-4 w-4" aria-hidden /> : <Battery className="h-4 w-4 text-asphalt-500" aria-hidden />}<span className="num">{s.battery}%</span></span></td>
                      <td className="py-3 pr-4"><span className="inline-flex items-center gap-1.5 text-sm"><Signal className="h-4 w-4 text-asphalt-500" aria-hidden /><span className="num">{s.rssi} dBm</span></span></td>
                      <td className="py-3 pr-4 text-sm text-asphalt-700">{timeAgo(s.lastSeen, now)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section id="laporan" className="mt-6 scroll-mt-6 rounded-xl bg-white p-5 md:p-6">
          <h2 className="text-md font-bold">Laporan warga</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left">
              <thead><tr className="border-b border-asphalt-200 text-sm text-asphalt-600">{['Nomor', 'Kategori', 'Lokasi', 'Masuk', 'Status'].map((h) => <th key={h} className="py-3 pr-4 font-semibold">{h}</th>)}</tr></thead>
              <tbody className="divide-y divide-asphalt-200">
                {reports.map((r) => (
                  <tr key={r.id} className="hover:bg-sky-50">
                    <td className="num py-3 pr-4 font-semibold">{r.id}</td>
                    <td className="py-3 pr-4">{r.category}</td>
                    <td className="py-3 pr-4">{sensors.find((x) => x.id === r.sensorId)?.name}</td>
                    <td className="py-3 pr-4 text-sm text-asphalt-700">{timeAgo(r.createdAt, now)}</td>
                    <td className="py-3 pr-4"><span className={cx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold', r.status === 'selesai' ? 'bg-grass-50 text-grass-700' : r.status === 'diproses' ? 'bg-bin-100 text-bin-700' : 'bg-sky-200 text-sky-700')}>{r.status === 'baru' ? 'Baru' : r.status === 'diproses' ? 'Ditangani' : 'Selesai'}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
