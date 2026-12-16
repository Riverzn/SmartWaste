import { useState } from 'react';
import { CheckCheck, PartyPopper, MessageSquareWarning, BatteryLow } from 'lucide-react';
import { useStore } from '../../data/store';
import { FACILITIES } from '../../data/seed';
import { STATUS, statusOf, timeAgo } from '../../lib/status';
import { Button, EmptyState, FillGauge, ListSkeleton, StatusPill, cx } from '../../components/ui';
import { Map3D } from '../../components/Shared';

export default function Prioritas() {
  const { sensors, reports, collect, loading, showToast, now } = useStore();
  const [busy, setBusy] = useState(null);
  const [sel, setSel] = useState(null);
  const sorted = [...sensors].sort((a, b) => b.fill - a.fill);
  const urgent = sorted.filter((s) => statusOf(s.fill, s.online) === 'full');
  const rest = sorted.filter((s) => statusOf(s.fill, s.online) !== 'full');
  const openReports = (id) => reports.filter((r) => r.sensorId === id && r.status !== 'selesai').length;

  const doCollect = async (s) => {
    setBusy(s.id);
    try { await collect(s.id); showToast(`${s.name} ditandai sudah diangkut`); }
    catch { showToast('Belum tersimpan, koneksi terputus. Coba lagi.', 'error'); }
    finally { setBusy(null); }
  };

  const Row = ({ s, rank }) => {
    const st = statusOf(s.fill, s.online); const rc = openReports(s.id);
    return (
      <li className={cx('grid gap-4 py-5 md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center', sel === s.id && 'bg-sky-50')}>
        <div className="flex items-start gap-4 md:contents">
          {rank != null && <span className="num flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-asphalt-900 font-extrabold text-white" aria-label={`Urutan ${rank}`}>{rank}</span>}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2"><p className="font-bold">{s.name}</p><StatusPill status={st} /></div>
            <p className="text-sm text-asphalt-600">{s.place}, diperbarui {timeAgo(s.lastSeen, now)}</p>
            <div className="mt-3 max-w-sm"><FillGauge fill={s.fill} online={s.online} /></div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {rc > 0 && <span className="inline-flex items-center gap-1.5 font-semibold text-sky-700"><MessageSquareWarning className="h-4 w-4" aria-hidden />{rc} laporan warga</span>}
              {s.battery < 20 && <span className="inline-flex items-center gap-1.5 font-semibold text-brick-700"><BatteryLow className="h-4 w-4" aria-hidden />Baterai {s.battery}%, bawa baterai cadangan</span>}
            </div>
          </div>
        </div>
        <Button variant={st === 'full' ? 'primary' : 'secondary'} icon={CheckCheck} loading={busy === s.id} onClick={() => doCollect(s)} className="w-full md:w-auto">
          {busy === s.id ? 'Menyimpan…' : 'Sudah diangkut'}
        </Button>
      </li>
    );
  };

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
      <section>
        <h1 className="text-lg font-extrabold">Angkut dulu yang ini</h1>
        <p className="mt-1 text-sm text-asphalt-600">Urutan otomatis dari isi tertinggi. Masuk daftar saat isi melewati {80}%.</p>
        {loading ? <ListSkeleton rows={2} /> : urgent.length === 0 ? (
          <div className="mt-4 rounded-lg bg-white"><EmptyState icon={PartyPopper} title="Tidak ada yang perlu diangkut" body="Semua tempat sampah di bawah 80%. Daftar ini akan terisi sendiri saat ada yang hampir penuh." /></div>
        ) : (
          <ol className="mt-2 divide-y divide-asphalt-200 border-b border-asphalt-200">{urgent.map((s, i) => <Row key={s.id} s={s} rank={i + 1} />)}</ol>
        )}
        <h2 className="mt-10 text-md font-bold">Belum perlu diangkut</h2>
        <ul className="mt-1 divide-y divide-asphalt-200">{rest.map((s) => <Row key={s.id} s={s} />)}</ul>
      </section>
      <aside className="order-first lg:order-none">
        <div className="overflow-hidden rounded-xl bg-sky-200/60 lg:sticky lg:top-6">
          <Map3D sensors={sensors} facilities={FACILITIES} selectedId={sel} onSelect={setSel} className="h-64 w-full lg:h-[420px]" />
          <div className="flex flex-wrap gap-x-4 gap-y-1 bg-white px-4 py-3 text-xs font-semibold text-asphalt-700">
            {['ok', 'warn', 'full'].map((k) => <span key={k} className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS[k].hex }} aria-hidden />{STATUS[k].label}</span>)}
          </div>
        </div>
      </aside>
    </div>
  );
}
