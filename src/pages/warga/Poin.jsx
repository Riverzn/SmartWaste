import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Recycle, Gift, Hourglass, PackageOpen } from 'lucide-react';
import { useStore } from '../../data/store';
import { WASTE_TYPES } from '../../data/seed';
import { EmptyState, ErrorBanner, ListSkeleton, SegmentedTabs } from '../../components/ui';
import { NotifButton, PageHeader } from '../../components/Shared';
import { fmtDate, fmtKg, fmtNum } from '../../lib/status';

export default function Poin() {
  const { points, deposits: all, loading, netError, retry } = useStore();
  const deposits = all.filter((d) => !d.by);
  const [tab, setTab] = useState('riwayat');
  const pending = deposits.filter((d) => d.status === 'menunggu');
  const done = deposits.filter((d) => d.status === 'terverifikasi');
  const monthKg = done.filter((d) => Date.now() - d.at < 30 * 864e5).reduce((a, d) => a + d.kg, 0);

  return (
    <div>
      <PageHeader title="Setoran dan poin" action={<NotifButton />} />
      <div className="mx-auto max-w-3xl px-4 pb-10 md:px-8">
        {netError && <div className="mb-4"><ErrorBanner onRetry={retry} /></div>}

        {/* saldo: satu blok gelap, bukan card berderet */}
        <section className="relative overflow-hidden rounded-xl bg-asphalt-900 p-6 text-white">
          <svg className="absolute -right-6 -top-6 h-40 w-40 opacity-25" viewBox="0 0 64 64" aria-hidden>
            <path d="M32 6 56 20v24L32 58 8 44V20z" fill="#2F9E5B" /><path d="M32 6 56 20 32 34 8 20z" fill="#7CC79A" />
          </svg>
          <p className="text-sm font-semibold text-asphalt-200">Poin kamu</p>
          {loading ? <div className="mt-2 h-10 w-40 rounded-sm bg-white/10" aria-hidden /> : <p className="num mt-1 text-2xl font-extrabold">{fmtNum(points)}</p>}
          <p className="mt-1 text-sm text-asphalt-200"><span className="num font-bold text-white">{fmtKg(monthKg)}</span> sampah terpilah disetor dalam 30 hari terakhir</p>
          <Link to="/poin/catat" className="mt-5 inline-flex h-12 items-center gap-2 rounded-md bg-grass-600 px-5 font-semibold text-white transition-colors hover:bg-grass-700">
            <Recycle className="h-5 w-5" aria-hidden />Setor sampah
          </Link>
        </section>

        {pending.length > 0 && (
          <section className="mt-6 rounded-lg bg-bin-50 p-4 ring-1 ring-inset ring-bin-400/60">
            <h2 className="flex items-center gap-2 font-bold"><Hourglass className="h-5 w-5 text-bin-700" aria-hidden />Menunggu ditimbang petugas</h2>
            <ul className="mt-3 divide-y divide-bin-400/40">
              {pending.map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-3 py-3">
                  <div><p className="font-semibold">{WASTE_TYPES.find((w) => w.id === d.type)?.name}, {fmtKg(d.kg)}</p><p className="text-sm text-asphalt-700">Tunjukkan kode <span className="num font-bold">{d.id}</span> di bank sampah</p></div>
                  <span className="num shrink-0 text-sm font-bold text-bin-700">±{d.points} poin</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="mt-8"><SegmentedTabs label="Bagian poin" value={tab} onChange={setTab} items={[{ value: 'riwayat', label: 'Riwayat', count: done.length }, { value: 'tukar', label: 'Tukar poin' }, { value: 'aturan', label: 'Nilai poin' }]} /></div>

        <div className="mt-4" role="tabpanel">
          {tab === 'riwayat' && (loading ? <ListSkeleton rows={4} /> : done.length === 0 ? (
            <EmptyState icon={PackageOpen} title="Belum ada setoran" body="Pilah botol, kardus, atau kaleng, lalu setor ke Bank Sampah InfinITS." action={<Link to="/poin/catat" className="font-bold text-grass-700 underline underline-offset-4">Catat setoran pertama</Link>} />
          ) : (
            <ul className="divide-y divide-asphalt-200">
              {done.map((d) => {
                const w = WASTE_TYPES.find((x) => x.id === d.type);
                return (
                  <li key={d.id} className="flex items-center gap-4 py-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-grass-50 text-grass-700"><Recycle className="h-5 w-5" aria-hidden /></span>
                    <div className="min-w-0 flex-1"><p className="font-semibold">{w?.name}</p><p className="text-sm text-asphalt-600">{fmtKg(d.kg)}, {fmtDate(d.at)}</p></div>
                    <span className="num font-bold text-grass-700">+{d.points}</span>
                  </li>
                );
              })}
            </ul>
          ))}
          {tab === 'tukar' && (
            <EmptyState icon={Gift} title="Penukaran poin sedang disiapkan" body="Poin akan bisa ditukar lewat mitra bank sampah. Sementara itu poinmu tetap tersimpan dan terus bertambah." />
          )}
          {tab === 'aturan' && (
            <table className="w-full text-left">
              <caption className="sr-only">Nilai poin per jenis sampah</caption>
              <thead><tr className="border-b border-asphalt-200 text-sm text-asphalt-600"><th className="py-3 font-semibold">Jenis</th><th className="py-3 text-right font-semibold">Poin per kg</th></tr></thead>
              <tbody className="divide-y divide-asphalt-200">
                {WASTE_TYPES.map((w) => <tr key={w.id}><td className="py-3"><p className="font-semibold">{w.name}</p><p className="text-sm text-asphalt-600">{w.note}</p></td><td className="num py-3 text-right font-bold">{w.ppk}</td></tr>)}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
