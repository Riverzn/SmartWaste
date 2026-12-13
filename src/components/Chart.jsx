import { useEffect, useRef, useState } from 'react';
import { STATUS, fmtTime } from '../lib/status';

function useWidth(def = 640) {
  const ref = useRef(null); const [w, setW] = useState(def);
  useEffect(() => { const el = ref.current; if (!el) return; const ro = new ResizeObserver(() => setW(el.clientWidth || def)); ro.observe(el); return () => ro.disconnect(); }, [def]);
  return [ref, w];
}

// Grafik garis riwayat kepenuhan, SVG murni. series: [{ id, name, color, points:[{ts,v}] }]
export function LineChart({ series, height = 240, threshold = 80, label = 'Riwayat kepenuhan 24 jam' }) {
  const [ref, W] = useWidth(); const H = height; const P = { l: 40, r: 12, t: 22, b: 28 };
  const narrow = W < 480;
  const all = series.flatMap((s) => s.points);
  if (!all.length) return null;
  const t0 = Math.min(...all.map((p) => p.ts)); const t1 = Math.max(...all.map((p) => p.ts));
  const x = (ts) => P.l + ((ts - t0) / Math.max(1, t1 - t0)) * (W - P.l - P.r);
  const y = (v) => P.t + (1 - v / 100) * (H - P.t - P.b);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => t0 + f * (t1 - t0));
  return (
    <figure ref={ref}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="block" role="img" aria-label={label}>
        {[0, 50, 100].map((v) => (
          <g key={v}>
            <line x1={P.l} x2={W - P.r} y1={y(v)} y2={y(v)} stroke="#E4E7EB" />
            <text x={P.l - 8} y={y(v) + 4} textAnchor="end" className="fill-asphalt-500" fontSize="12">{v}%</text>
          </g>
        ))}
        <line x1={P.l} x2={W - P.r} y1={y(threshold)} y2={y(threshold)} stroke={STATUS.full.hex} strokeDasharray="4 4" />
        <line x1={P.l} x2={P.l + 18} y1={P.t - 12} y2={P.t - 12} stroke={STATUS.full.hex} strokeWidth="2" strokeDasharray="4 3" />
        <text x={P.l + 24} y={P.t - 8} textAnchor="start" fontSize="12" fontWeight="600" fill="#A3361A">Ambang angkut {threshold}%</text>
        {ticks.filter((_, i) => !narrow || i % 2 === 0).map((t, i, arr) => <text key={i} x={x(t)} y={H - 8} textAnchor={i === 0 ? 'start' : i === arr.length - 1 ? 'end' : 'middle'} className="fill-asphalt-500" fontSize="12">{fmtTime(t)}</text>)}
        {series.map((s) => (
          <polyline key={s.id} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"
            points={s.points.map((p) => `${x(p.ts).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ')} />
        ))}
      </svg>
      {series.length > 1 && (
        <figcaption className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-sm text-asphalt-600">
          {series.map((s, i) => (
            <span key={s.id} className="inline-flex items-center gap-2">
              <svg width="22" height="8" aria-hidden><line x1="0" x2="22" y1="4" y2="4" stroke={s.color} strokeWidth="3" strokeDasharray={['', '6 3', '2 3'][i % 3]} /></svg>
              {s.name}
            </span>
          ))}
        </figcaption>
      )}
    </figure>
  );
}

export function Sparkline({ points, color, height = 56 }) {
  const W = 300; const H = height;
  if (!points?.length) return null;
  const t0 = points[0].ts; const t1 = points[points.length - 1].ts;
  const x = (ts) => ((ts - t0) / Math.max(1, t1 - t0)) * W;
  const y = (v) => 4 + (1 - v / 100) * (H - 8);
  const d = points.map((p) => `${x(p.ts).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-14 w-full" aria-hidden>
      <line x1="0" x2={W} y1={y(80)} y2={y(80)} stroke="#E4572E" strokeDasharray="3 4" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      <polygon points={`0,${H} ${d} ${W},${H}`} fill={color} opacity="0.14" />
      <polyline points={d} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
