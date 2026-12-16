import { useState } from 'react';
import { Scale } from 'lucide-react';
import { useStore } from '../../data/store';
import { WASTE_TYPES } from '../../data/seed';
import { Button, EmptyState } from '../../components/ui';
import { fmtKg, timeAgo } from '../../lib/status';

export default function VerifikasiSetoran() {
  const { deposits, verifyDeposit, showToast, now } = useStore();
  const [busy, setBusy] = useState(null);
  const pending = deposits.filter((d) => d.status === 'menunggu');
  const act = async (d) => {
    setBusy(d.id);
    try { await verifyDeposit(d.id); showToast(`${d.id} diverifikasi, +${d.points} poin untuk warga`); }
    catch { showToast('Belum tersimpan, koneksi terputus. Coba lagi.', 'error'); }
    finally { setBusy(null); }
  };
  return (
    <div>
      <h1 className="text-lg font-extrabold">Setoran menunggu timbang</h1>
      <p className="mt-1 text-sm text-asphalt-600">Cocokkan kode dari ponsel warga, timbang, lalu verifikasi.</p>
      {pending.length === 0 ? (
        <EmptyState icon={Scale} title="Tidak ada setoran yang menunggu" body="Setoran yang dicatat warga akan muncul di sini sampai diverifikasi." />
      ) : (
        <ul className="mt-4 divide-y divide-asphalt-200 border-y border-asphalt-200">
          {pending.map((d) => (
            <li key={d.id} className="flex flex-wrap items-center gap-4 py-5">
              <span className="num rounded-md bg-white px-3 py-2 text-md font-extrabold tracking-wider ring-1 ring-inset ring-asphalt-200">{d.id}</span>
              <div className="min-w-0 flex-1"><p className="font-bold">{WASTE_TYPES.find((w) => w.id === d.type)?.name}</p><p className="text-sm text-asphalt-600">{d.by ?? 'Nadia'}, perkiraan {fmtKg(d.kg)}, {timeAgo(d.at, now)}</p></div>
              <Button loading={busy === d.id} onClick={() => act(d)} className="w-full sm:w-auto">Verifikasi, +{d.points} poin</Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
