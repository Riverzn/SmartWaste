export const THRESHOLD = { warn: 55, full: 80 };

export function statusOf(fill, online = true) {
  if (!online) return 'offline';
  if (fill >= THRESHOLD.full) return 'full';
  if (fill >= THRESHOLD.warn) return 'warn';
  return 'ok';
}

export const STATUS = {
  ok: { label: 'Aman', hex: '#2F9E5B', bar: 'bg-grass-500', pill: 'bg-grass-50 text-grass-700 ring-grass-300', text: 'text-grass-700' },
  warn: { label: 'Waspada', hex: '#F2B705', bar: 'bg-bin-400', pill: 'bg-bin-100 text-bin-700 ring-bin-400', text: 'text-bin-700' },
  full: { label: 'Perlu diangkut', hex: '#E4572E', bar: 'bg-brick-500', pill: 'bg-brick-50 text-brick-700 ring-brick-100', text: 'text-brick-700' },
  offline: { label: 'Sensor offline', hex: '#9AA5B1', bar: 'bg-asphalt-300', pill: 'bg-asphalt-100 text-asphalt-700 ring-asphalt-200', text: 'text-asphalt-600' },
};

export function timeAgo(ts, now = Date.now()) {
  const m = Math.max(0, Math.round((now - ts) / 60000));
  if (m < 1) return 'baru saja';
  if (m < 60) return `${m} menit lalu`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} jam lalu`;
  return `${Math.round(h / 24)} hari lalu`;
}

export const fmtKg = (n) => `${n.toLocaleString('id-ID', { maximumFractionDigits: 1 })} kg`;
export const fmtNum = (n) => n.toLocaleString('id-ID');
export const fmtTime = (ts) => new Date(ts).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
export const fmtDate = (ts) => new Date(ts).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
