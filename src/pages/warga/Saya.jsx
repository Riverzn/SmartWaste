import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Truck, LayoutDashboard, ChevronRight } from 'lucide-react';
import { useStore } from '../../data/store';
import { USERS } from '../../data/seed';
import { EmptyState, ListSkeleton, SegmentedTabs, cx } from '../../components/ui';
import { NotifButton, PageHeader } from '../../components/Shared';
import { ReportProgress } from './LaporTerkirim';
import { timeAgo } from '../../lib/status';

const STATUS_LABEL = { baru: 'Terkirim', diproses: 'Ditangani', selesai: 'Selesai' };
const STATUS_CLS = { baru: 'bg-sky-200 text-sky-700', diproses: 'bg-bin-100 text-bin-700', selesai: 'bg-grass-50 text-grass-700' };

export function Toggle({ checked, onChange, label, hint }) {
  return (
    <label className="flex min-h-[56px] cursor-pointer items-center justify-between gap-4 py-2">
      <span><span className="block font-semibold">{label}</span>{hint && <span className="block text-sm text-asphalt-600">{hint}</span>}</span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span className="relative h-7 w-12 shrink-0 rounded-full bg-asphalt-400 transition-colors after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-grass-600 peer-checked:after:translate-x-5 peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-grass-600" aria-hidden />
    </label>
  );
}

export default function Saya() {
  const { reports, sensors, loading, simulate, setSimulate, netError, setNetError } = useStore();
  const [tab, setTab] = useState('aktif');
  const mine = reports.filter((r) => r.mine);
  const list = mine.filter((r) => (tab === 'aktif' ? r.status !== 'selesai' : r.status === 'selesai'));
  const [open, setOpen] = useState(null);
  const u = USERS.warga;

  return (
    <div>
      <PageHeader title="Saya" action={<NotifButton />} />
      <div className="mx-auto max-w-3xl px-4 pb-10 md:px-8">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-grass-600 text-lg font-extrabold text-white" aria-hidden>N</span>
          <div><p className="text-md font-bold">{u.name}</p><p className="text-sm text-asphalt-600">{u.sub}</p></div>
        </div>

        <section className="mt-8">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-md font-bold">Laporan saya</h2>
            <SegmentedTabs label="Status laporan" value={tab} onChange={setTab} items={[{ value: 'aktif', label: 'Berjalan', count: mine.filter((r) => r.status !== 'selesai').length }, { value: 'selesai', label: 'Selesai', count: mine.filter((r) => r.status === 'selesai').length }]} />
          </div>
          {loading ? <ListSkeleton rows={2} /> : list.length === 0 ? (
            <EmptyState icon={FileText} title={tab === 'aktif' ? 'Tidak ada laporan yang berjalan' : 'Belum ada laporan selesai'} body="Lihat sesuatu yang tidak beres di sekitar InfinITS Park? Laporkan dengan satu foto."
              action={<Link to="/lapor" className="font-bold text-grass-700 underline underline-offset-4">Buat laporan</Link>} />
          ) : (
            <ul className="divide-y divide-asphalt-200 border-y border-asphalt-200">
              {list.map((r) => {
                const s = sensors.find((x) => x.id === r.sensorId); const isOpen = open === r.id;
                return (
                  <li key={r.id}>
                    <button onClick={() => setOpen(isOpen ? null : r.id)} aria-expanded={isOpen} className="flex w-full items-center gap-4 py-4 text-left">
                      <div className="min-w-0 flex-1">
                        <p className="font-bold">{r.category}</p>
                        <p className="truncate text-sm text-asphalt-600">{s?.name}, {timeAgo(r.createdAt)}</p>
                      </div>
                      <span className={cx('rounded-full px-2.5 py-1 text-xs font-bold', STATUS_CLS[r.status])}>{STATUS_LABEL[r.status]}</span>
                      <ChevronRight className={cx('h-5 w-5 text-asphalt-400 transition-transform', isOpen && 'rotate-90')} aria-hidden />
                    </button>
                    {isOpen && <div className="animate-rise pb-5"><p className="mb-4 text-sm text-asphalt-700">{r.desc || 'Tanpa keterangan.'} <span className="num text-asphalt-500">({r.id})</span></p><ReportProgress status={r.status} createdAt={r.createdAt} /></div>}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="mt-10">
          <h2 className="text-md font-bold">Masuk sebagai peran lain</h2>
          <p className="mt-1 text-sm text-asphalt-600">Untuk uji coba dan demo.</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <Link to="/petugas" className="flex min-h-[56px] items-center gap-3 rounded-md bg-white px-4 font-semibold ring-1 ring-inset ring-asphalt-200 hover:ring-asphalt-400"><Truck className="h-5 w-5 text-asphalt-600" aria-hidden />Petugas kebersihan</Link>
            <Link to="/pengelola" className="flex min-h-[56px] items-center gap-3 rounded-md bg-white px-4 font-semibold ring-1 ring-inset ring-asphalt-200 hover:ring-asphalt-400"><LayoutDashboard className="h-5 w-5 text-asphalt-600" aria-hidden />Pengelola / DLH</Link>
          </div>
        </section>

        <section className="mt-10 divide-y divide-asphalt-200 border-y border-asphalt-200">
          <h2 className="pb-2 pt-4 text-md font-bold">Mode demo</h2>
          <Toggle checked={simulate} onChange={setSimulate} label="Data sensor bergerak" hint="Isi tempat sampah naik pelan-pelan seperti pembacaan nyata." />
          <Toggle checked={netError} onChange={setNetError} label="Simulasikan koneksi putus" hint="Untuk melihat tampilan saat data gagal diperbarui." />
        </section>
      </div>
    </div>
  );
}
