import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { Bell, ChevronLeft } from 'lucide-react';
import { useStore } from '../data/store';


const IsoMapLazy = lazy(() => import('./IsoMap'));

export function Map3D(props) {
  return (
    <Suspense fallback={<div className={`flex items-center justify-center bg-sky-200 ${props.className ?? ''}`} role="status"><span className="text-sm font-semibold text-asphalt-600">Menyiapkan peta 3D…</span></div>}>
      <IsoMapLazy {...props} />
    </Suspense>
  );
}

export function NotifButton({ className }) {
  const { notifications } = useStore();
  const unread = notifications.filter((n) => !n.read).length;
  return (
    <Link to="/notifikasi" aria-label={`Notifikasi${unread ? `, ${unread} belum dibaca` : ''}`}
      className={`relative inline-flex h-11 w-11 items-center justify-center rounded-full bg-white text-asphalt-900 shadow-raise transition-colors hover:bg-asphalt-50 ${className ?? ''}`}>
      <Bell className="h-5 w-5" aria-hidden />
      {unread ? <span className="num absolute -right-0.5 -top-0.5 min-w-[18px] rounded-full bg-brick-600 px-1 text-center text-xs font-bold leading-[18px] text-white">{unread}</span> : null}
    </Link>
  );
}

export function PageHeader({ title, back, action, sub }) {
  return (
    <header className="sticky top-0 z-20 bg-sky-100/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-3xl items-center gap-2 px-4 pb-3 pt-4 md:px-8">
        {back && (
          <Link to={back} aria-label="Kembali" className="-ml-2 inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-asphalt-900/5">
            <ChevronLeft className="h-6 w-6" aria-hidden />
          </Link>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-extrabold">{title}</h1>
          {sub && <p className="text-sm text-asphalt-600">{sub}</p>}
        </div>
        {action}
      </div>
    </header>
  );
}

export function SimBadge() {
  const { simulate } = useStore();
  return <span className="inline-flex items-center gap-1.5 rounded-full bg-asphalt-900/80 px-2.5 py-1 text-xs font-semibold text-white">
    <span className={`h-1.5 w-1.5 rounded-full ${simulate ? 'bg-grass-300' : 'bg-asphalt-300'}`} aria-hidden />Data simulasi
  </span>;
}
