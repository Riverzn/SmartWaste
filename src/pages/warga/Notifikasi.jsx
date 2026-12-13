import { useState } from 'react';
import { Link } from 'react-router-dom';
import { TriangleAlert, FileText, Coins, CheckCircle2, BellOff } from 'lucide-react';
import { useStore } from '../../data/store';
import { EmptyState, SegmentedTabs, cx } from '../../components/ui';
import { PageHeader } from '../../components/Shared';
import { timeAgo } from '../../lib/status';

const KIND = {
  full: { icon: TriangleAlert, cls: 'bg-brick-50 text-brick-700' },
  report: { icon: FileText, cls: 'bg-sky-200 text-sky-700' },
  points: { icon: Coins, cls: 'bg-bin-100 text-bin-700' },
  done: { icon: CheckCircle2, cls: 'bg-grass-50 text-grass-700' },
};

export default function Notifikasi() {
  const { notifications, markAllRead, now } = useStore();
  const [tab, setTab] = useState('semua');
  const unread = notifications.filter((n) => !n.read);
  const list = tab === 'semua' ? notifications : unread;
  return (
    <div>
      <PageHeader title="Notifikasi" back="/peta" action={unread.length > 0 && <button onClick={markAllRead} className="min-h-[44px] rounded-md px-3 text-sm font-bold text-grass-700 hover:bg-grass-50">Tandai dibaca</button>} />
      <div className="mx-auto max-w-3xl px-4 pb-10 md:px-8">
        <SegmentedTabs label="Filter notifikasi" value={tab} onChange={setTab} items={[{ value: 'semua', label: 'Semua' }, { value: 'baru', label: 'Belum dibaca', count: unread.length }]} />
        {list.length === 0 ? (
          <EmptyState icon={BellOff} title="Semua sudah dibaca" body="Kami akan memberi tahu saat tempat sampah di dekatmu hampir penuh atau laporanmu diperbarui." />
        ) : (
          <ul className="mt-4 divide-y divide-asphalt-200">
            {list.map((n) => {
              const K = KIND[n.kind] ?? KIND.report;
              return (
                <li key={n.id}>
                  <Link to={n.to ?? '/peta'} className="-mx-2 flex gap-4 rounded-md px-2 py-4 transition-colors hover:bg-white">
                    <span className={cx('flex h-11 w-11 shrink-0 items-center justify-center rounded-full', K.cls)}><K.icon className="h-5 w-5" aria-hidden /></span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <p className={cx('font-bold', n.read && 'font-semibold')}>{n.title}</p>
                        <span className="shrink-0 text-xs text-asphalt-600">{timeAgo(n.at, now)}</span>
                      </div>
                      <p className="mt-0.5 text-sm text-asphalt-600">{n.body}</p>
                    </div>
                    {!n.read && <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-brick-600"><span className="sr-only">Belum dibaca</span></span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
