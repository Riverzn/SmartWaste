import { useState } from 'react';
import { Leaf, RefreshCw, TriangleAlert, Circle, ChevronDown, Check, X } from 'lucide-react';
import { GUIDE, QUIZ } from '../../data/seed';
import { Button, cx } from '../../components/ui';
import { NotifButton, PageHeader } from '../../components/Shared';

const ICON = { leaf: Leaf, cycle: RefreshCw, warn: TriangleAlert, dot: Circle };
const BIN = { Hijau: 'bg-grass-600', Kuning: 'bg-bin-400', Merah: 'bg-brick-600', 'Abu-abu': 'bg-asphalt-400' };

export default function Edukasi() {
  const [open, setOpen] = useState('organik');
  return (
    <div>
      <PageHeader title="Panduan memilah" action={<NotifButton />} />
      <div className="mx-auto max-w-3xl px-4 pb-10 md:px-8">
        <p className="max-w-prose text-asphalt-700">Sampah yang sudah dipilah dari awal lebih mudah diolah dan tidak semuanya berakhir di TPA. Empat golongan ini dipakai di tempat sampah InfinITS Park.</p>

        {/* tong berwarna sebagai penanda visual */}
        <div className="mt-6 flex items-end gap-3" aria-hidden>
          {GUIDE.map((g) => (
            <button key={g.id} tabIndex={-1} onClick={() => setOpen(g.id)} className="flex flex-1 flex-col items-center gap-2">
              <span className={cx('block w-full rounded-t-md transition-all duration-300', BIN[g.bin], open === g.id ? 'h-20' : 'h-12 opacity-60')} />
              <span className={cx('text-xs font-bold', open === g.id ? 'text-asphalt-900' : 'text-asphalt-500')}>{g.bin}</span>
            </button>
          ))}
        </div>

        <ul className="mt-2 divide-y divide-asphalt-200 border-y border-asphalt-200">
          {GUIDE.map((g) => {
            const Icon = ICON[g.shape]; const isOpen = open === g.id;
            return (
              <li key={g.id}>
                <h2>
                  <button aria-expanded={isOpen} aria-controls={`g-${g.id}`} onClick={() => setOpen(isOpen ? '' : g.id)}
                    className="flex min-h-[64px] w-full items-center gap-4 py-3 text-left">
                    <span className={cx('flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white', BIN[g.bin], g.bin === 'Kuning' && 'text-asphalt-900')}><Icon className="h-5 w-5" aria-hidden /></span>
                    <span className="flex-1"><span className="block font-bold">{g.name}</span><span className="block text-sm text-asphalt-600">Tempat sampah {g.bin.toLowerCase()}</span></span>
                    <ChevronDown className={cx('h-5 w-5 transition-transform', isOpen && 'rotate-180')} aria-hidden />
                  </button>
                </h2>
                {isOpen && (
                  <div id={`g-${g.id}`} className="animate-rise pb-5 pl-14">
                    <p className="text-asphalt-700">{g.lead}</p>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <div><p className="text-sm font-bold text-grass-700">Masuk sini</p><ul className="mt-1 space-y-1">{g.yes.map((x) => <li key={x} className="flex items-start gap-2"><Check className="mt-1 h-4 w-4 shrink-0 text-grass-600" aria-hidden />{x}</li>)}</ul></div>
                      <div><p className="text-sm font-bold text-brick-700">Jangan</p><ul className="mt-1 space-y-1">{g.no.map((x) => <li key={x} className="flex items-start gap-2"><X className="mt-1 h-4 w-4 shrink-0 text-brick-600" aria-hidden />{x}</li>)}</ul></div>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
        <Quiz />
      </div>
    </div>
  );
}

function Quiz() {
  const [i, setI] = useState(0);
  const [pick, setPick] = useState(null);
  const [score, setScore] = useState(0);
  const done = i >= QUIZ.length;
  const q = QUIZ[i];
  const name = (id) => GUIDE.find((g) => g.id === id)?.name.split(' (')[0];
  return (
    <section className="mt-10 rounded-xl bg-asphalt-900 p-6 text-white" aria-labelledby="kuis">
      <h2 id="kuis" className="text-md font-bold">Coba tebak</h2>
      {done ? (
        <div className="mt-3">
          <p className="text-lg font-extrabold">Benar {score} dari {QUIZ.length}</p>
          <p className="mt-1 text-asphalt-200">{score === QUIZ.length ? 'Kamu sudah siap memilah.' : 'Buka lagi panduan di atas untuk golongan yang tadi meleset.'}</p>
          <Button variant="secondary" size="sm" className="mt-4" onClick={() => { setI(0); setScore(0); setPick(null); }}>Ulangi</Button>
        </div>
      ) : (
        <>
          <p className="mt-1 text-sm text-asphalt-200">Pertanyaan {i + 1} dari {QUIZ.length}</p>
          <p className="mt-3 text-md font-semibold">{q.q}</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {q.options.map((o) => {
              const right = pick && o === q.a; const wrong = pick === o && o !== q.a;
              return (
                <button key={o} disabled={!!pick} onClick={() => { setPick(o); if (o === q.a) setScore((s) => s + 1); }}
                  className={cx('flex min-h-[48px] items-center justify-between gap-2 rounded-md px-4 text-left font-semibold ring-1 ring-inset transition-colors',
                    right ? 'bg-grass-600 ring-grass-600' : wrong ? 'bg-brick-600 ring-brick-600' : 'ring-white/40 hover:bg-white/10 disabled:opacity-60')}>
                  {name(o)}{right && <Check className="h-5 w-5" aria-hidden />}{wrong && <X className="h-5 w-5" aria-hidden />}
                </button>
              );
            })}
          </div>
          {pick && (
            <div className="mt-4 flex items-center justify-between gap-4" aria-live="polite">
              <p className="text-sm">{pick === q.a ? 'Tepat.' : `Jawabannya ${name(q.a)}.`}</p>
              <Button size="sm" onClick={() => { setI(i + 1); setPick(null); }}>{i + 1 < QUIZ.length ? 'Berikutnya' : 'Lihat hasil'}</Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
