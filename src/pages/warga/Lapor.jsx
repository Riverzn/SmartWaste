import { useEffect, useId, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Camera, MapPin, X, LocateFixed, Loader2 } from 'lucide-react';
import { useStore } from '../../data/store';
import { REPORT_CATEGORIES } from '../../data/seed';
import { Button, Chip, ErrorBanner, Field, inputCls, cx } from '../../components/ui';
import { PageHeader } from '../../components/Shared';

const MAX = 280;

export default function Lapor() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const { sensors, submitReport } = useStore();
  const [tps, setTps] = useState(params.get('tps') || '');
  const [photo, setPhoto] = useState(null);
  const [category, setCategory] = useState('');
  const [desc, setDesc] = useState('');
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState(false);
  const [locating, setLocating] = useState(false);
  const fileRef = useRef(null);
  const ids = { tps: useId(), photo: useId(), desc: useId() };

  useEffect(() => () => { if (photo?.url?.startsWith('blob:')) URL.revokeObjectURL(photo.url); }, [photo]);

  const pickPhoto = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!f.type.startsWith('image/')) { setErrors((x) => ({ ...x, photo: 'File harus berupa foto (JPG atau PNG).' })); return; }
    if (f.size > 5 * 1024 * 1024) { setErrors((x) => ({ ...x, photo: 'Ukuran foto maksimal 5 MB.' })); return; }
    setPhoto({ url: URL.createObjectURL(f), name: f.name });
    setErrors((x) => ({ ...x, photo: undefined }));
  };

  const useSample = () => { setPhoto({ url: sampleSvg, name: 'foto-contoh.jpg' }); setErrors((x) => ({ ...x, photo: undefined })); };

  const locate = () => {
    setLocating(true);
    setTimeout(() => { setTps('SW-01'); setLocating(false); setErrors((x) => ({ ...x, tps: undefined })); }, 900);
  };

  const submit = async (e) => {
    e.preventDefault();
    const err = {};
    if (!tps) err.tps = 'Pilih tempat sampah yang bermasalah.';
    if (!photo) err.photo = 'Tambahkan satu foto supaya petugas mudah menemukan masalahnya.';
    if (!category) err.category = 'Pilih satu kategori masalah.';
    setErrors(err);
    if (Object.keys(err).length) { document.getElementById(Object.keys(err)[0] === 'category' ? 'kategori' : ids[Object.keys(err)[0]])?.focus(); return; }
    setSending(true); setSendError(false);
    try {
      const r = await submitReport({ sensorId: tps, category, desc: desc.trim(), photo: 'user' });
      nav(`/lapor/terkirim/${r.id}`);
    } catch { setSendError(true); window.scrollTo({ top: 0, behavior: 'smooth' }); } finally { setSending(false); }
  };

  return (
    <div>
      <PageHeader title="Laporkan masalah" back={params.get('tps') ? `/peta/${params.get('tps')}` : '/peta'} />
      <form onSubmit={submit} noValidate className="mx-auto max-w-3xl space-y-7 px-4 pb-10 pt-2 md:px-8">
        {sendError && <ErrorBanner>Laporan belum terkirim karena koneksi terputus. Isianmu masih tersimpan di sini, coba kirim lagi.</ErrorBanner>}

        <Field label="Tempat sampah" id={ids.tps} error={errors.tps}>
          <div className="flex gap-2">
            <select id={ids.tps} value={tps} onChange={(e) => { setTps(e.target.value); setErrors((x) => ({ ...x, tps: undefined })); }}
              aria-invalid={!!errors.tps} className={cx(inputCls(errors.tps), 'appearance-none')}>
              <option value="">Pilih lokasi…</option>
              {sensors.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.place})</option>)}
            </select>
            <Button type="button" variant="secondary" onClick={locate} disabled={locating} className="shrink-0 px-4" aria-label="Pilih yang terdekat dari lokasiku">
              {locating ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> : <LocateFixed className="h-5 w-5" aria-hidden />}
            </Button>
          </div>
          {locating && <p className="text-sm text-asphalt-600" role="status">Mencari tempat sampah terdekat…</p>}
        </Field>

        <Field label="Foto kondisi" id={ids.photo} error={errors.photo} hint="Satu foto, maksimal 5 MB.">
          <input ref={fileRef} id={ids.photo} type="file" accept="image/*" capture="environment" className="sr-only" onChange={pickPhoto} aria-invalid={!!errors.photo} />
          {photo ? (
            <div className="relative overflow-hidden rounded-lg">
              <img src={photo.url} alt="Pratinjau foto laporan" className="aspect-[4/3] w-full object-cover" />
              <button type="button" onClick={() => setPhoto(null)} aria-label="Hapus foto" className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-asphalt-900/80 text-white hover:bg-asphalt-900"><X className="h-5 w-5" aria-hidden /></button>
            </div>
          ) : (
            <div className={cx('flex flex-col items-center gap-3 rounded-lg border-2 border-dashed px-4 py-8 text-center', errors.photo ? 'border-brick-600 bg-brick-50' : 'border-asphalt-300 bg-white')}>
              <Camera className="h-8 w-8 text-asphalt-600" aria-hidden />
              <div className="flex flex-wrap justify-center gap-2">
                <Button type="button" variant="dark" size="sm" onClick={() => fileRef.current?.click()}>Ambil atau pilih foto</Button>
                <Button type="button" variant="ghost" size="sm" onClick={useSample}>Pakai foto contoh</Button>
              </div>
            </div>
          )}
        </Field>

        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold">Kategori masalah</legend>
          <div id="kategori" tabIndex={-1} className="flex flex-wrap gap-2 focus:outline-none">
            {REPORT_CATEGORIES.map((c) => <Chip key={c} selected={category === c} onClick={() => { setCategory(c); setErrors((x) => ({ ...x, category: undefined })); }}>{c}</Chip>)}
          </div>
          {errors.category && <p className="text-sm font-medium text-brick-700" role="alert">{errors.category}</p>}
        </fieldset>

        <Field label="Keterangan" id={ids.desc} optional hint={`${desc.length}/${MAX} karakter`}>
          <textarea id={ids.desc} rows={4} maxLength={MAX} value={desc} onChange={(e) => setDesc(e.target.value)}
            placeholder="Contoh: kantong sampah ditaruh di samping tempat sampah sejak pagi." className={inputCls(false)} />
        </Field>

        <div className="flex items-start gap-3 rounded-md bg-sky-200/60 p-4 text-sm text-asphalt-700">
          <MapPin className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />Laporan diteruskan ke petugas kebersihan InfinITS Park. Kamu akan dapat notifikasi saat statusnya berubah.
        </div>

        <Button type="submit" size="lg" loading={sending} className="w-full">{sending ? 'Mengirim laporan…' : 'Kirim laporan'}</Button>
      </form>
    </div>
  );
}

const sampleSvg = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#CBD2D9"/><rect y="200" width="400" height="100" fill="#9AA5B1"/><rect x="150" y="90" width="90" height="120" rx="8" fill="#323F4B"/><rect x="140" y="80" width="110" height="16" rx="4" fill="#1F2933"/><ellipse cx="280" cy="200" rx="45" ry="30" fill="#3E4C59"/><ellipse cx="110" cy="208" rx="35" ry="24" fill="#52606D"/><ellipse cx="300" cy="180" rx="25" ry="20" fill="#2F9E5B"/></svg>`);
