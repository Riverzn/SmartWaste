import { useState } from 'react';
import { Inbox } from 'lucide-react';
import { useStore } from '../../data/store';
import { Button, EmptyState, ListSkeleton, SegmentedTabs } from '../../components/ui';
import { timeAgo } from '../../lib/status';

export default function LaporanMasuk() {
  const { reports, sensors, setReportStatus, loading, showToast, now } = useStore();
  const [tab, setTab] = useState('baru');
  const [busy, setBusy] = useState(null);
  const list = reports.filter((r) => r.status === tab);
  const count = (k) => reports.filter((r) => r.status === k).length;

  const act = async (r, status) => {
    setBusy(r.id);
    try { await setReportStatus(r.id, status); showToast(status === 'selesai' ? `${r.id} ditandai selesai` : `${r.id} sedang ditangani`); }
    catch { showToast('Belum tersimpan, koneksi terputus. Coba lagi.', 'error'); }
    finally { setBusy(null); }
  };

  return (
    <div>
      <h1 className="text-lg font-extrabold">Laporan warga</h1>
      <div className="mt-4"><SegmentedTabs label="Status laporan" value={tab} onChange={setTab} items={[{ value: 'baru', label: 'Baru', count: count('baru') }, { value: 'diproses', label: 'Ditangani', count: count('diproses') }, { value: 'selesai', label: 'Selesai', count: count('selesai') }]} /></div>
      {loading ? <ListSkeleton /> : list.length === 0 ? (
        <EmptyState icon={Inbox} title={tab === 'baru' ? 'Tidak ada laporan baru' : tab === 'diproses' ? 'Tidak ada yang sedang ditangani' : 'Belum ada yang selesai'} body="Laporan dari pengunjung InfinITS Park akan muncul di sini." />
      ) : (
        <ul className="mt-4 divide-y divide-asphalt-200 border-y border-asphalt-200">
          {list.map((r) => {
            const s = sensors.find((x) => x.id === r.sensorId);
            return (
              <li key={r.id} className="grid gap-4 py-5 md:grid-cols-[96px_minmax(0,1fr)_auto] md:items-center">
                <div className="flex h-20 w-24 items-end justify-center overflow-hidden rounded-sm bg-asphalt-200" aria-hidden>
                  <div className="mb-2 h-10 w-8 rounded-t-sm bg-asphalt-800" /><div className="mb-2 h-6 w-10 rounded-full bg-asphalt-500" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold">{r.category} <span className="num text-sm font-medium text-asphalt-500">{r.id}</span></p>
                  <p className="text-sm text-asphalt-600">{s?.name}, oleh {r.by}, {timeAgo(r.createdAt, now)}</p>
                  {r.desc && <p className="mt-2 max-w-prose text-asphalt-700">{r.desc}</p>}
                </div>
                {r.status === 'baru' && <Button loading={busy === r.id} onClick={() => act(r, 'diproses')}>Tangani</Button>}
                {r.status === 'diproses' && <Button loading={busy === r.id} onClick={() => act(r, 'selesai')}>Tandai selesai</Button>}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
