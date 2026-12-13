import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Map, BookOpen, Plus, Coins, User } from 'lucide-react';
import { cx } from '../components/ui';

const items = [
  { to: '/peta', label: 'Peta', icon: Map },
  { to: '/edukasi', label: 'Edukasi', icon: BookOpen },
  { to: '/lapor', label: 'Lapor', icon: Plus, primary: true },
  { to: '/poin', label: 'Poin', icon: Coins },
  { to: '/saya', label: 'Saya', icon: User },
];

export default function WargaLayout() {
  const { pathname } = useLocation();
  const hideNav = pathname.startsWith('/lapor/terkirim');
  return (
    <div className="min-h-screen bg-sky-100 lg:pl-24">
      <a href="#konten" className="sr-only z-50 rounded bg-white p-3 focus:not-sr-only focus:fixed focus:left-2 focus:top-2">Lewati ke konten</a>
      {/* rail desktop */}
      <nav aria-label="Navigasi utama" className="fixed inset-y-0 left-0 z-30 hidden w-24 flex-col items-center gap-2 bg-white py-6 shadow-raise lg:flex">
        <img src="./icon.svg" alt="SmartWaste" className="mb-6 h-10 w-10" />
        {items.map(({ to, label, icon: Icon, primary }) => (
          <NavLink key={to} to={to} className={({ isActive }) => cx('flex w-20 flex-col items-center gap-1 rounded-md py-3 text-xs font-semibold transition-colors',
            primary ? 'my-2 bg-grass-600 text-white hover:bg-grass-700' : isActive ? 'bg-sky-100 text-asphalt-900' : 'text-asphalt-600 hover:bg-asphalt-50 hover:text-asphalt-900')}>
            <Icon className="h-5 w-5" aria-hidden />{label}
          </NavLink>
        ))}
      </nav>
      <main id="konten" className={cx(!hideNav && 'pb-24 lg:pb-0')}><Outlet /></main>
      {/* tab bar mobile */}
      {!hideNav && (
        <nav aria-label="Navigasi utama" className="fixed inset-x-0 bottom-0 z-30 border-t border-asphalt-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
          <ul className="mx-auto grid max-w-lg grid-cols-5">
            {items.map(({ to, label, icon: Icon, primary }) => (
              <li key={to} className="flex justify-center">
                <NavLink to={to} className={({ isActive }) => cx('flex min-h-[64px] w-full flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors',
                  primary ? 'text-asphalt-900' : isActive ? 'text-asphalt-900' : 'text-asphalt-500 hover:text-asphalt-900')}>
                  {({ isActive }) => primary ? (
                    <>
                      <span className="-mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-grass-600 text-white shadow-float ring-4 ring-white transition-colors hover:bg-grass-700"><Icon className="h-6 w-6" aria-hidden /></span>
                      {label}
                    </>
                  ) : (
                    <>
                      <span className={cx('flex h-8 w-14 items-center justify-center rounded-full transition-colors', isActive && 'bg-sky-200')}><Icon className="h-5 w-5" aria-hidden /></span>
                      {label}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
