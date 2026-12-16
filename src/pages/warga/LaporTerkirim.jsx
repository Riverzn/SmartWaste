import { Link, useParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useStore } from '../../data/store';
import { EmptyState, cx } from '../../components/ui';
import { fmtTime } from '../../lib/status';

export const REPORT_STEPS = [
  { key: 'baru', label: 'Terkirim', body: 'Laporan diterima sistem.' },
  { key: 'diproses', label: 'Ditangani petugas', body: 'Petugas menuju lokasi.' },
  { key: 'selesai', label: 'Selesai', body: 'Masalah sudah ditangani.' },
];

export function ReportProgress({ status, createdAt }) {
  const idx = REPORT_STEPS.findIndex((s) => s.key === status);
  return (
    <ol className="space-y-0">
      {REPORT_STEPS.map((s, i) => {
        const done = i <= idx;
        return (
          <li key={s.key} className="relative flex gap-4 pb-6 last:pb-0">
            {i < REPORT_STEPS.length - 1 && <span className={cx('absolute left-[15px] top-8 h-[calc(100%-24px)] w-0.5', i < idx ? 'bg-grass-600' : 'bg-asphalt-200')} aria-hidden />}
            <span className={cx('flex h-8 w-8 shrink-0 items-center justify-center rounded-full ring-2', done ? 'bg-grass-600 text-white ring-grass-600' : 'bg-white text-asphalt-500 ring-asphalt-300')}>
              {done ? <Check className="h-4 w-4" aria-hidden /> : <span className="num text-xs font-bold">{i + 1}</span>}
            </span>
            <div>
              <p className={cx('font-bold', !done && 'text-asphalt-600')}>{s.label}{i === 0 && createdAt ? <span className="ml-2 text-sm font-medium text-asphalt-600">{fmtTime(createdAt)}</span> : null}</p>
              <p className="text-sm text-asphalt-600">{s.body}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export default function LaporTerkirim() {
  const { id } = useParams();
  const { reports, sensors } = useStore();
  const r = reports.find((x) => x.id === id);
  if (!r) return <div className="pt-16"><EmptyState title="Laporan tidak ditemukan" body="Mungkin tautannya salah atau laporan sudah dihapus." action={<Link to="/saya" className="font-bold text-grass-700 underline">Lihat laporan saya</Link>} /></div>;
  const s = sensors.find((x) => x.id === r.sensorId);
  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col px-5 pb-8 pt-12">
      <div className="animate-rise">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-grass-600 text-white"><Check className="h-8 w-8" aria-hidden /></span>
        <h1 className="mt-6 text-xl font-extrabold">Laporan terkirim</h1>
        <p className="mt-2 text-asphalt-700">Nomor laporan <span className="num font-bold">{r.id}</span>. Petugas InfinITS Park sudah menerimanya.</p>
      </div>
      <div className="mt-8 rounded-lg bg-white p-5">
        <p className="text-sm font-semibold text-asphalt-600">{r.category}</p>
        <p className="font-bold">{s?.name}</p>
        <div className="mt-5"><ReportProgress status={r.status} createdAt={r.createdAt} /></div>
      </div>
      <div className="mt-auto grid gap-3 pt-8">
        <Link to="/saya" className="flex h-12 items-center justify-center rounded-md bg-grass-600 font-semibold text-white hover:bg-grass-700">Pantau laporan saya</Link>
        <Link to="/peta" className="flex h-12 items-center justify-center rounded-md font-semibold ring-1 ring-inset ring-asphalt-400 hover:bg-white">Kembali ke peta</Link>
      </div>
    </div>
  );
}
