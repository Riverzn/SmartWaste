import { forwardRef } from 'react';
import { Loader2, WifiOff, RotateCw } from 'lucide-react';
import { STATUS, statusOf } from '../../lib/status';

const cx = (...a) => a.filter(Boolean).join(' ');
export { cx };

const variants = {
  primary: 'bg-grass-600 text-white hover:bg-grass-700 active:bg-grass-800 disabled:bg-asphalt-200 disabled:text-asphalt-600',
  secondary: 'bg-white text-asphalt-900 ring-1 ring-inset ring-asphalt-400 hover:bg-asphalt-50 active:bg-asphalt-100 disabled:text-asphalt-500 disabled:ring-asphalt-200',
  ghost: 'text-asphalt-900 hover:bg-asphalt-900/5 active:bg-asphalt-900/10 disabled:text-asphalt-500',
  danger: 'bg-brick-600 text-white hover:bg-brick-700 disabled:bg-asphalt-200 disabled:text-asphalt-600',
  dark: 'bg-asphalt-900 text-white hover:bg-asphalt-800 active:bg-asphalt-950 disabled:bg-asphalt-200 disabled:text-asphalt-600',
};
const sizes = { sm: 'h-10 px-4 text-sm gap-2', md: 'h-12 px-5 text-base gap-2', lg: 'h-14 px-6 text-base gap-3' };

export const Button = forwardRef(function Button({ variant = 'primary', size = 'md', loading, icon: Icon, className, children, disabled, ...p }, ref) {
  return (
    <button ref={ref} disabled={disabled || loading} aria-busy={loading || undefined}
      className={cx('inline-flex select-none items-center justify-center rounded-md font-semibold transition-colors duration-150 disabled:cursor-not-allowed', variants[variant], sizes[size], className)} {...p}>
      {loading ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : Icon ? <Icon className="h-5 w-5 shrink-0" aria-hidden /> : null}
      <span>{children}</span>
    </button>
  );
});

export function IconButton({ label, icon: Icon, className, badge, ...p }) {
  return (
    <button aria-label={label} title={label} className={cx('relative inline-flex h-11 w-11 items-center justify-center rounded-full text-asphalt-900 transition-colors hover:bg-asphalt-900/5 active:bg-asphalt-900/10', className)} {...p}>
      <Icon className="h-5 w-5" aria-hidden />
      {badge ? <span className="num absolute right-1 top-1 min-w-[18px] rounded-full bg-brick-600 px-1 text-center text-xs font-bold leading-[18px] text-white">{badge}</span> : null}
    </button>
  );
}

// Bentuk berbeda per status supaya tidak bergantung warna saja.
export function StatusGlyph({ status, className = 'h-2.5 w-2.5' }) {
  const fill = STATUS[status].hex;
  if (status === 'full') return <svg viewBox="0 0 10 10" className={className} aria-hidden><path d="M5 0 10 5 5 10 0 5z" fill={fill} /></svg>;
  if (status === 'warn') return <svg viewBox="0 0 10 10" className={className} aria-hidden><path d="M5 .5 9.8 9.5H.2z" fill={fill} /></svg>;
  if (status === 'offline') return <svg viewBox="0 0 10 10" className={className} aria-hidden><circle cx="5" cy="5" r="4" fill="none" stroke={fill} strokeWidth="2" /></svg>;
  return <svg viewBox="0 0 10 10" className={className} aria-hidden><circle cx="5" cy="5" r="5" fill={fill} /></svg>;
}

export function StatusPill({ status, className }) {
  const s = STATUS[status];
  return (
    <span className={cx('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset', s.pill, className)}>
      <StatusGlyph status={status} />{s.label}
    </span>
  );
}

export function FillGauge({ fill, online = true, size = 'md' }) {
  const st = statusOf(fill, online);
  const v = Math.round(fill);
  return (
    <div className="flex items-center gap-3">
      <div className={cx('relative flex-1 overflow-hidden rounded-full bg-asphalt-100', size === 'lg' ? 'h-3' : 'h-2')}
        role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={v} aria-label="Tingkat isi">
        <div className={cx('h-full rounded-full transition-[width] duration-700 ease-out', STATUS[st].bar)} style={{ width: `${online ? v : 0}%` }} />
        <span className="absolute inset-y-0 w-px bg-asphalt-900/30" style={{ left: '80%' }} aria-hidden />
      </div>
      <span className={cx('num w-12 text-right font-bold', size === 'lg' ? 'text-md' : 'text-base')}>{online ? `${v}%` : '—'}</span>
    </div>
  );
}

export function Chip({ selected, children, ...p }) {
  return (
    <button type="button" aria-pressed={selected}
      className={cx('min-h-[44px] rounded-full px-4 text-sm font-semibold transition-colors',
        selected ? 'bg-asphalt-900 text-white' : 'bg-white text-asphalt-900 ring-1 ring-inset ring-asphalt-400 hover:bg-asphalt-50')} {...p}>
      {children}
    </button>
  );
}

export function Field({ label, hint, error, id, children, optional }) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="flex items-baseline justify-between text-sm font-semibold text-asphalt-900">
        {label}{optional && <span className="font-medium text-asphalt-500">Opsional</span>}
      </label>
      {children}
      {error ? <p id={`${id}-err`} className="text-sm font-medium text-brick-700" role="alert">{error}</p>
        : hint ? <p id={`${id}-hint`} className="text-sm text-asphalt-600">{hint}</p> : null}
    </div>
  );
}

export const inputCls = (err) => cx('w-full rounded-md bg-white px-4 py-3 text-base text-asphalt-900 ring-1 ring-inset placeholder:text-asphalt-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-grass-600', err ? 'ring-brick-600' : 'ring-asphalt-400');

export function Skeleton({ className }) { return <div className={cx('skeleton', className)} aria-hidden />; }

export function ListSkeleton({ rows = 3 }) {
  return (
    <div className="divide-y divide-asphalt-200" aria-label="Memuat" role="status">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 py-4">
          <Skeleton className="h-11 w-11 rounded-full" />
          <div className="flex-1 space-y-2"><Skeleton className="h-4 w-2/3" /><Skeleton className="h-3 w-1/3" /></div>
        </div>
      ))}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, body, action }) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      {Icon && <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-sky-200 text-sky-700"><Icon className="h-6 w-6" aria-hidden /></div>}
      <p className="text-md font-bold">{title}</p>
      {body && <p className="mt-2 max-w-xs text-sm text-asphalt-600">{body}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function ErrorBanner({ onRetry, children = 'Tidak bisa memperbarui data. Yang tampil adalah data terakhir.' }) {
  return (
    <div role="alert" className="flex items-start gap-3 rounded-md bg-brick-50 p-4 text-brick-700 ring-1 ring-inset ring-brick-100">
      <WifiOff className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
      <p className="flex-1 text-sm font-medium">{children}</p>
      {onRetry && <button onClick={onRetry} className="inline-flex min-h-[44px] items-center gap-1 rounded-sm px-2 text-sm font-bold underline-offset-2 hover:underline"><RotateCw className="h-4 w-4" aria-hidden />Coba lagi</button>}
    </div>
  );
}

export function SegmentedTabs({ value, onChange, items, label }) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex rounded-full bg-asphalt-900/5 p-1">
      {items.map((it) => (
        <button key={it.value} role="tab" aria-selected={value === it.value} onClick={() => onChange(it.value)}
          className={cx('min-h-[40px] rounded-full px-4 text-sm font-semibold transition-colors', value === it.value ? 'bg-white text-asphalt-900 shadow-raise' : 'text-asphalt-600 hover:text-asphalt-900')}>
          {it.label}{it.count != null && <span className="num ml-1.5 text-asphalt-500">{it.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function SectionTitle({ children, action }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-4">
      <h2 className="text-md font-bold">{children}</h2>
      {action}
    </div>
  );
}
