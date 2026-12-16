import { useCallback, useEffect, useRef } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, Megaphone, Recycle, Battery, BatteryLow, Wifi, Clock, Ruler, ChevronRight } from 'lucide-react';
import { useStore } from '../../data/store';
import { FACILITIES, PICKUPS } from '../../data/seed';
import { STATUS, statusOf, timeAgo } from '../../lib/status';
import { Button, ErrorBanner, FillGauge, ListSkeleton, StatusGlyph, StatusPill, cx } from '../../components/ui';
import { Map3D, NotifButton, SimBadge } from '../../components/Shared';
import { Sparkline } from '../../components/Chart';

function nextPickup() {
  const h = new Date().getHours() + new Date().getMinutes() / 60;
  const n = PICKUPS.find((p) => parseInt(p, 10) > h);
  return n ? `pukul ${n}` : `besok pukul ${PICKUPS[0]}`;
}

export default function Peta() {
  const { id } = useParams();
  const nav = useNavigate();
  const { sensors, loading, netError, retry } = useStore();
  const sheetRef = useRef(null);
  const selected = sensors.find((s) => s.id === id);
  const onSelect = useCallback((sid) => nav(sid ? `/peta/${sid}` : '/peta'), [nav]);

  useEffect(() => { sheetRef.current?.scrollTo?.({ top: 0 }); if (id && window.innerWidth < 1024) window.scrollTo({ top: 0 }); }, [id]);

  const full = sensors.filter((s) => statusOf(s.fill, s.online) === 'full').length;

  return (
    <div className="lg:grid lg:h-screen lg:grid-cols-[minmax(0,1fr)_440px]">
      {/* peta */}
      <section className="sticky top-0 z-0 h-[50svh] lg:relative lg:h-screen" aria-label="Peta InfinITS Park">
        <Map3D sensors={sensors} facilities={FACILITIES} selectedId={id} onSelect={onSelect} className="h-full w-full bg-sky-200/60" />
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4 md:p-6">
          <div className="pointer-events-auto">
            <p className="text-sm font-semibold text-asphalt-700">InfinITS Park, Danau 8 ITS</p>
            <p className="text-lg font-extrabold leading-tight">Halo, Nadia</p>
          </div>
          <div className="pointer-events-auto flex items-center gap-2"><SimBadge /><NotifButton /></div>
        </div>
        <p className="pointer-events-none absolute bottom-10 left-4 hidden text-sm font-medium text-asphalt-700 md:block lg:bottom-6 lg:left-6">Geser peta untuk memutar. Ketuk pilar untuk detail.</p>
      </section>

      {/* lembar */}
      <section ref={sheetRef} className="relative z-10 -mt-7 min-h-[55svh] rounded-t-sheet bg-white shadow-sheet lg:mt-0 lg:h-screen lg:overflow-y-auto lg:rounded-none lg:shadow-none lg:border-l lg:border-asphalt-200">
        <div className="mx-auto flex justify-center pt-3 lg:hidden" aria-hidden><span className="h-1 w-10 rounded-full bg-asphalt-200" /></div>
        <div className="px-5 pb-8 pt-4 md:px-8 lg:pt-8">
          {netError && <div className="mb-5"><ErrorBanner onRetry={retry} /></div>}
          {selected ? <Detail s={selected} /> : (
            <div key="list" className="animate-rise">
              {loading ? (
                <div className="space-y-3" role="status" aria-label="Memuat">
                  <div className="skeleton h-10 w-40" /><div className="skeleton h-4 w-56" />
                </div>
              ) : (
                <>
                  <p className="text-sm font-semibold text-asphalt-600">Status sekarang</p>
                  <p className="mt-1 text-xl font-extrabold">
                    {full === 0 ? 'Semua tempat sampah masih lega' : <><span className="num">{full} dari {sensors.length}</span> tempat sampah perlu diangkut</>}
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-sm text-asphalt-600"><Clock className="h-4 w-4" aria-hidden />Pengangkutan berikutnya {nextPickup()}</p>
                </>
              )}
              <div className="mt-5 grid grid-cols-2 gap-3">
                <Button icon={Megaphone} className="whitespace-nowrap px-3" onClick={() => nav('/lapor')}>Lapor masalah</Button>
                <Button variant="secondary" icon={Recycle} className="whitespace-nowrap px-3" onClick={() => nav('/poin/catat')}>Setor sampah</Button>
              </div>

              <h2 className="mt-8 text-md font-bold">Tempat sampah di InfinITS Park</h2>
              {loading ? <ListSkeleton rows={3} /> : (
                <ul className="mt-1 divide-y divide-asphalt-200">
                  {[...sensors].sort((a, b) => b.fill - a.fill).map((s) => {
                    const st = statusOf(s.fill, s.online);
                    return (
                      <li key={s.id}>
                        <Link to={`/peta/${s.id}`} className="group -mx-2 flex items-center gap-4 rounded-md px-2 py-4 transition-colors hover:bg-sky-50">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <StatusGlyph status={st} />
                              <p className="truncate font-bold">{s.name}</p>
                            </div>
                            <p className="mt-0.5 truncate text-sm text-asphalt-600">{s.place}</p>
                            <div className="mt-3"><FillGauge fill={s.fill} online={s.online} /></div>
                          </div>
                          <div className="flex flex-col items-end gap-2">
                            <StatusPill status={st} />
                            <ChevronRight className="h-5 w-5 text-asphalt-400 transition-transform group-hover:translate-x-0.5" aria-hidden />
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}

              <h2 className="mt-6 text-md font-bold">Fasilitas</h2>
              {FACILITIES.map((f) => (
                <div key={f.id} className="mt-3 flex items-start gap-4 rounded-lg bg-sky-100 p-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sky-700 text-white"><Recycle className="h-5 w-5" aria-hidden /></span>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{f.name}</p>
                    <p className="text-sm text-asphalt-600">{f.place}</p>
                    <p className="text-sm text-asphalt-600">{f.hours}</p>
                    <Link to="/poin/catat" className="mt-2 inline-flex min-h-[44px] items-center text-sm font-bold text-grass-700 underline-offset-4 hover:underline">Setor sampah di sini</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function Detail({ s }) {
  const { now } = useStore();
  const st = statusOf(s.fill, s.online);
  const distance = Math.round(s.heightCm - (s.fill / 100) * 50);
  return (
    <div key={s.id} className="animate-rise">
      <Link to="/peta" className="-ml-2 inline-flex min-h-[44px] items-center gap-1 rounded-md px-2 text-sm font-bold text-asphalt-700 hover:bg-asphalt-900/5">
        <ChevronLeft className="h-5 w-5" aria-hidden />Semua tempat sampah
      </Link>
      <div className="mt-3 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-asphalt-600">{s.id}</p>
          <h1 className="text-xl font-extrabold leading-tight">{s.name}</h1>
          <p className="mt-1 text-sm text-asphalt-600">{s.place}</p>
        </div>
        <StatusPill status={st} />
      </div>

      <div className="mt-6 flex items-end gap-3">
        <span className={cx('num text-2xl font-extrabold', STATUS[st].text)}>{s.online ? `${Math.round(s.fill)}%` : '—'}</span>
        <span className="pb-1.5 text-sm font-semibold text-asphalt-600">terisi</span>
      </div>
      <div className="mt-3"><FillGauge fill={s.fill} online={s.online} size="lg" /></div>
      <p className="mt-2 text-sm text-asphalt-600">{st === 'full' ? 'Sudah masuk daftar prioritas angkut petugas.' : 'Garis tipis menandai ambang angkut 80%.'}</p>

      <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5 border-y border-asphalt-200 py-5">
        <Meta icon={Clock} k="Diperbarui" v={timeAgo(s.lastSeen, now)} />
        <Meta icon={Wifi} k="Sensor" v={s.online ? 'Online' : 'Offline'} />
        <Meta icon={s.battery < 20 ? BatteryLow : Battery} k="Baterai" v={`${s.battery}%`} warn={s.battery < 20} />
        <Meta icon={Ruler} k="Jarak ke sampah" v={`${distance} cm`} />
      </dl>

      <div className="mt-6">
        <p className="text-sm font-bold">24 jam terakhir</p>
        <Sparkline points={s.history} color={STATUS[st].hex} />
        <p className="text-xs text-asphalt-600">Turun tajam berarti sudah diangkut.</p>
      </div>

      <details className="group mt-6 rounded-md bg-sky-100 p-4">
        <summary className="flex min-h-[28px] cursor-pointer list-none items-center justify-between font-bold">
          Bagaimana angka ini dihitung?<ChevronRight className="h-5 w-5 transition-transform group-open:rotate-90" aria-hidden />
        </summary>
        <p className="mt-3 text-sm text-asphalt-700">Sensor ultrasonik di tutup mengukur jarak ke permukaan sampah. Kosong berarti sekitar {s.heightCm} cm, penuh sekitar 10 cm. ESP32 mengubah jarak itu menjadi persen, lalu modul LoRa mengirimnya lewat jaringan LoRaWAN ke gateway.</p>
      </details>

      <div className="mt-6">
        <Link to={`/lapor?tps=${s.id}`} className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-grass-600 font-semibold text-white transition-colors hover:bg-grass-700">
          <Megaphone className="h-5 w-5" aria-hidden />Laporkan tempat ini
        </Link>
      </div>
    </div>
  );
}

function Meta({ icon: Icon, k, v, warn }) {
  return (
    <div className="flex items-start gap-3">
      <Icon className={cx('mt-0.5 h-5 w-5 shrink-0', warn ? 'text-brick-600' : 'text-asphalt-500')} aria-hidden />
      <div><dt className="text-sm text-asphalt-600">{k}</dt><dd className={cx('font-bold', warn && 'text-brick-700')}>{v}</dd></div>
    </div>
  );
}
