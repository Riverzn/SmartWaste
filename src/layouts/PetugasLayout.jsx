import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useStore } from '../data/store';
import { useAuth } from '../data/auth';
import { USERS } from '../data/seed';
import { statusOf } from '../lib/status';
import { ErrorBanner, cx } from '../components/ui';
import { SimBadge } from '../components/Shared';

export default function PetugasLayout() {
  const { sensors, reports, deposits, netError, retry } = useStore();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const tabs = [
    { to: '/petugas', end: true, label: 'Prioritas angkut', count: sensors.filter((s) => statusOf(s.fill, s.online) === 'full').length },
    { to: '/petugas/laporan', label: 'Laporan warga', count: reports.filter((r) => r.status !== 'selesai').length },
    { to: '/petugas/setoran', label: 'Setoran', count: deposits.filter((d) => d.status === 'menunggu').length },
  ];
  const u = USERS.petugas;
  return (
    <div className="min-h-screen bg-sky-100">
      <header className="bg-asphalt-900 text-white">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 pt-4 md:px-8">
          <img src="./icon.svg" alt="" className="h-9 w-9" />
          <div className="min-w-0 flex-1"><p className="truncate font-bold">{u.name}</p><p className="truncate text-sm text-asphalt-200">{u.sub}</p></div>
          <span className="hidden sm:inline"><SimBadge /></span>
          <button type="button" onClick={() => { logout(); navigate('/masuk', { replace: true }); }} aria-label="Keluar"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10"><LogOut className="h-5 w-5" aria-hidden /></button>
        </div>
        <nav aria-label="Menu petugas" className="mx-auto max-w-5xl overflow-x-auto px-2 scrollbar-none md:px-6">
          <ul className="flex">
            {tabs.map((t) => (
              <li key={t.to}>
                <NavLink to={t.to} end={t.end} className={({ isActive }) => cx('flex min-h-[52px] items-center gap-2 whitespace-nowrap border-b-[3px] px-3 text-sm font-semibold transition-colors', isActive ? 'border-grass-300 text-white' : 'border-transparent text-asphalt-200 hover:text-white')}>
                  {t.label}{t.count > 0 && <span className="num rounded-full bg-white/15 px-2 py-0.5 text-xs">{t.count}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6 md:px-8">
        {netError && <div className="mb-4"><ErrorBanner onRetry={retry} /></div>}
        <Outlet />
      </main>
    </div>
  );
}
