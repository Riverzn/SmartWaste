import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Check, Recycle } from 'lucide-react';
import { useStore } from '../../data/store';
import { FACILITIES, WASTE_TYPES } from '../../data/seed';
import { Button, ErrorBanner, cx } from '../../components/ui';
import { PageHeader } from '../../components/Shared';
import { fmtKg } from '../../lib/status';

export default function CatatSetoran() {
  const { addDeposit } = useStore();
  const [type, setType] = useState('');
  const [kg, setKg] = useState(1);
  const [err, setErr] = useState('');
  const [sending, setSending] = useState(false);
  const [fail, setFail] = useState(false);
  const [done, setDone] = useState(null);
  const w = WASTE_TYPES.find((x) => x.id === type);
  const est = w ? Math.round(kg * w.ppk) : 0;
  const unit = type === 'jelantah' ? 'liter' : 'kg';

  const submit = async (e) => {
    e.preventDefault();
    if (!type) { setErr('Pilih jenis sampah yang akan disetor.'); document.getElementById('jenis')?.focus(); return; }
    setSending(true); setFail(false);
    try { setDone(await addDeposit({ type, kg })); } catch { setFail(true); window.scrollTo({ top: 0, behavior: 'smooth' }); } finally { setSending(false); }
  };

  if (done) {
    return (
      <div className="mx-auto max-w-md px-5 pb-10 pt-12">
        <div className="animate-rise">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-grass-600 text-white"><Check className="h-8 w-8" aria-hidden /></span>
          <h1 className="mt-6 text-xl font-extrabold">Setoran tercatat</h1>
          <p className="mt-2 text-asphalt-700">Bawa sampahmu ke {FACILITIES[0].name} dan tunjukkan kode ini. Petugas akan menimbang ulang, lalu poin masuk.</p>
        </div>
        <div className="mt-8 rounded-xl bg-white p-6 text-center">
          <p className="text-sm font-semibold text-asphalt-600">Kode setoran</p>
          <p className="num mt-1 text-2xl font-extrabold tracking-wider">{done.id}</p>
          <p className="mt-3 text-sm text-asphalt-600">{w?.name}, perkiraan {fmtKg(done.kg)}</p>
          <p className="num mt-1 font-bold text-grass-700">Perkiraan +{done.points} poin</p>
        </div>
        <p className="mt-4 text-sm text-asphalt-600">Buka {FACILITIES[0].hours}.</p>
        <div className="mt-8 grid gap-3">
          <Link to="/poin" className="flex h-12 items-center justify-center rounded-md bg-grass-600 font-semibold text-white hover:bg-grass-700">Lihat poin saya</Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Setor sampah" back="/poin" sub={FACILITIES[0].name} />
      <form onSubmit={submit} noValidate className="mx-auto max-w-3xl space-y-8 px-4 pb-10 pt-2 md:px-8">
        {fail && <ErrorBanner>Setoran belum tercatat karena koneksi terputus. Pilihanmu masih ada, coba simpan lagi.</ErrorBanner>}
        <fieldset>
          <legend className="text-sm font-semibold">Jenis sampah</legend>
          <div id="jenis" tabIndex={-1} role="radiogroup" className="mt-3 grid gap-2 focus:outline-none sm:grid-cols-2">
            {WASTE_TYPES.map((t) => {
              const on = type === t.id;
              return (
                <button key={t.id} type="button" role="radio" aria-checked={on} onClick={() => { setType(t.id); setErr(''); }}
                  className={cx('flex min-h-[72px] items-center gap-3 rounded-lg p-4 text-left ring-inset transition-colors', on ? 'bg-asphalt-900 text-white ring-2 ring-asphalt-900' : 'bg-white ring-1 ring-asphalt-400 hover:bg-asphalt-50')}>
                  <span className={cx('flex h-10 w-10 shrink-0 items-center justify-center rounded-full', on ? 'bg-grass-600' : 'bg-grass-50 text-grass-700')}><Recycle className="h-5 w-5" aria-hidden /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">{t.name}</span>
                    <span className={cx('block text-sm', on ? 'text-asphalt-200' : 'text-asphalt-600')}>{t.note}</span>
                  </span>
                  <span className={cx('num text-sm font-bold', on ? 'text-grass-300' : 'text-grass-700')}>{t.ppk}/{t.id === 'jelantah' ? 'L' : 'kg'}</span>
                </button>
              );
            })}
          </div>
          {err && <p className="mt-2 text-sm font-medium text-brick-700" role="alert">{err}</p>}
        </fieldset>

        <div>
          <p className="text-sm font-semibold" id="berat-label">Perkiraan berat</p>
          <div className="mt-3 flex items-center gap-4" role="group" aria-labelledby="berat-label">
            <button type="button" onClick={() => setKg((v) => Math.max(0.1, Math.round((v - 0.1) * 10) / 10))} aria-label="Kurangi 0,1" className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white ring-1 ring-inset ring-asphalt-400 hover:bg-asphalt-50"><Minus className="h-5 w-5" aria-hidden /></button>
            <output className="num min-w-[120px] text-center text-xl font-extrabold" aria-live="polite">{kg.toLocaleString('id-ID', { minimumFractionDigits: 1 })} {unit}</output>
            <button type="button" onClick={() => setKg((v) => Math.min(20, Math.round((v + 0.1) * 10) / 10))} aria-label="Tambah 0,1" className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white ring-1 ring-inset ring-asphalt-400 hover:bg-asphalt-50"><Plus className="h-5 w-5" aria-hidden /></button>
          </div>
          <p className="mt-2 text-sm text-asphalt-600">Berat final ditentukan saat ditimbang petugas.</p>
        </div>

        <div className="flex items-center justify-between rounded-lg bg-white p-4">
          <span className="text-sm font-semibold text-asphalt-600">Perkiraan poin</span>
          <span className="num text-lg font-extrabold text-grass-700">{w ? `+${est}` : '—'}</span>
        </div>

        <Button type="submit" size="lg" loading={sending} className="w-full">{sending ? 'Menyimpan…' : 'Dapatkan kode setoran'}</Button>
      </form>
    </div>
  );
}
