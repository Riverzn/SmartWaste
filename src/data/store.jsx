import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { SENSORS, REPORTS, DEPOSITS, NOTIFICATIONS, POINTS_START, WASTE_TYPES, makeHistory } from './seed';
import { THRESHOLD } from '../lib/status';

const Ctx = createContext(null);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let seq = 124;
let dseq = 459;

export function StoreProvider({ children }) {
  const [loading, setLoading] = useState(true);
  const [netError, setNetError] = useState(false);
  const [simulate, setSimulate] = useState(true);
  const [sensors, setSensors] = useState(() => SENSORS.map((s) => ({ ...s, history: makeHistory(s) })));
  const [reports, setReports] = useState(REPORTS);
  const [deposits, setDeposits] = useState(DEPOSITS);
  const [points, setPoints] = useState(POINTS_START);
  const [notifications, setNotifications] = useState(NOTIFICATIONS);
  const [toast, setToast] = useState(null);
  const [now, setNow] = useState(Date.now());
  const toastTimer = useRef();

  useEffect(() => { const t = setTimeout(() => setLoading(false), 700); return () => clearTimeout(t); }, []);

  const notify = useCallback((n) => setNotifications((list) => [{ id: `n${Date.now()}`, read: false, at: Date.now(), ...n }, ...list]), []);
  const showToast = useCallback((msg, tone = 'ok') => {
    clearTimeout(toastTimer.current);
    setToast({ msg, tone, id: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  }, []);

  // Simulasi pembacaan sensor tiap 5 detik (di dunia nyata: tiap 5 menit, proposal §5.2).
  useEffect(() => {
    const t = setInterval(() => {
      setNow(Date.now());
      if (!simulate) return;
      setSensors((list) => list.map((s) => {
        if (!s.online) return s;
        const next = Math.min(100, Math.round((s.fill + s.rate * 0.35) * 10) / 10);
        if (s.fill < THRESHOLD.full && next >= THRESHOLD.full) {
          setTimeout(() => notify({ kind: 'full', title: `${s.name} hampir penuh`, body: `Terisi ${Math.round(next)}%. Masuk daftar prioritas angkut.`, to: `/peta/${s.id}` }), 0);
        }
        return { ...s, fill: next, lastSeen: Date.now(), history: [...s.history.slice(-47), { ts: Date.now(), v: Math.round(next) }] };
      }));
    }, 5000);
    return () => clearInterval(t);
  }, [simulate, notify]);

  const guard = async (ms) => { await wait(ms); if (netError) throw new Error('net'); };

  const submitReport = useCallback(async (data) => {
    await guard(1200);
    const r = { id: `LPR-0${seq++}`, by: 'Nadia', mine: true, createdAt: Date.now(), status: 'baru', ...data };
    setReports((l) => [r, ...l]);
    return r;
  }, [netError]);

  const setReportStatus = useCallback(async (id, status) => {
    await guard(600);
    setReports((l) => l.map((r) => (r.id === id ? { ...r, status, resolvedAt: status === 'selesai' ? Date.now() : r.resolvedAt } : r)));
    const r = reports.find((x) => x.id === id);
    if (r?.mine) notify({ kind: status === 'selesai' ? 'done' : 'report', title: `Laporan ${id} ${status === 'selesai' ? 'selesai' : 'sedang diproses'}`, body: status === 'selesai' ? 'Terima kasih sudah melapor.' : 'Petugas sedang menuju lokasi.', to: '/saya' });
  }, [netError, reports, notify]);

  const collect = useCallback(async (sensorId) => {
    await guard(900);
    setSensors((l) => l.map((s) => (s.id === sensorId ? { ...s, fill: 5, lastSeen: Date.now(), history: [...s.history.slice(-47), { ts: Date.now(), v: 5 }] } : s)));
    const s = sensors.find((x) => x.id === sensorId);
    notify({ kind: 'done', title: `${s?.name} sudah diangkut`, body: 'Sensor membaca isi kembali rendah.', to: `/peta/${sensorId}` });
  }, [netError, sensors, notify]);

  const addDeposit = useCallback(async ({ type, kg }) => {
    await guard(900);
    const ppk = WASTE_TYPES.find((w) => w.id === type)?.ppk ?? 0;
    const d = { id: `STR-0${dseq++}`, type, kg, points: Math.round(kg * ppk), at: Date.now(), status: 'menunggu' };
    setDeposits((l) => [d, ...l]);
    return d;
  }, [netError]);

  const verifyDeposit = useCallback(async (id) => {
    await guard(700);
    const d = deposits.find((x) => x.id === id);
    if (!d || d.status !== 'menunggu') return;
    setDeposits((l) => l.map((x) => (x.id === id ? { ...x, status: 'terverifikasi' } : x)));
    if (d.by) return;
    setPoints((p) => p + d.points);
    notify({ kind: 'points', title: `+${d.points} poin dari setoran`, body: `Setoran ${d.kg.toLocaleString('id-ID')} kg sudah diverifikasi.`, to: '/poin' });
  }, [netError, deposits, notify]);

  // Hook untuk perekaman demo/video: mengatur nilai sensor secara deterministik.
  useEffect(() => {
    window.__sw = {
      setSimulate,
      setFill: (id, fill) => setSensors((l) => l.map((s) => (s.id === id ? { ...s, fill, lastSeen: Date.now(), history: [...s.history.slice(-47), { ts: Date.now(), v: Math.round(fill) }] } : s))),
      notify,
    };
    return () => { delete window.__sw; };
  }, [notify]);

  const markAllRead = useCallback(() => setNotifications((l) => l.map((n) => ({ ...n, read: true }))), []);
  const retry = useCallback(() => { setNetError(false); setLoading(true); setTimeout(() => setLoading(false), 700); }, []);

  const value = useMemo(() => ({
    loading, netError, setNetError, simulate, setSimulate, now,
    sensors, reports, deposits, points, notifications, toast,
    submitReport, setReportStatus, collect, addDeposit, verifyDeposit, markAllRead, showToast, retry,
  }), [loading, netError, simulate, now, sensors, reports, deposits, points, notifications, toast, submitReport, setReportStatus, collect, addDeposit, verifyDeposit, markAllRead, showToast, retry]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useStore = () => useContext(Ctx);
