import { Link, Navigate } from 'react-router-dom';
import { Users, Truck, LayoutDashboard, ChevronRight } from 'lucide-react';
import { useStore } from '../data/store';
import { DEMO_ACCOUNTS, useAuth } from '../data/auth';
import { FACILITIES } from '../data/seed';
import { Map3D } from '../components/Shared';

const ROLES = [
  { id: 'warga', icon: Users, title: 'Warga', body: 'Lihat isi tempat sampah, lapor masalah, setor dan kumpulkan poin.' },
  { id: 'petugas', icon: Truck, title: 'Petugas kebersihan', body: 'Daftar prioritas angkut dan laporan yang perlu ditangani.' },
  { id: 'pengelola', icon: LayoutDashboard, title: 'Pengelola / DLH', body: 'Dasbor kondisi, riwayat, dan kesehatan perangkat.' },
];

export default function Masuk() {
  const { sensors } = useStore();
  const { role } = useAuth();
  if (role) return <Navigate to={DEMO_ACCOUNTS[role].home} replace />;

  return (
    <div className="min-h-screen bg-sky-100 lg:grid lg:grid-cols-[minmax(0,1fr)_480px]">
      <div className="relative h-[46svh] lg:h-screen">
        <Map3D sensors={sensors} facilities={FACILITIES} controls={false} className="h-full w-full" ariaLabel="Peta 3D uji coba SmartWaste di InfinITS Park, Danau 8 ITS" />
      </div>
      <main className="relative -mt-7 rounded-t-sheet bg-white px-6 pb-10 pt-8 shadow-sheet lg:mt-0 lg:flex lg:flex-col lg:justify-center lg:rounded-none lg:px-12 lg:shadow-none">
        <div className="flex items-center gap-3">
          <img src="./icon.svg" alt="" className="h-10 w-10" />
          <span className="text-md font-extrabold">SmartWaste</span>
        </div>
        <h1 className="mt-6 text-xl font-extrabold leading-tight lg:text-2xl">Tahu tempat sampah mana yang penuh, sebelum meluap.</h1>
        <p className="mt-3 max-w-prose text-asphalt-700">Sensor di setiap tutup mengukur isinya. Uji coba di InfinITS Park (Danau 8 ITS) dengan tiga unit.</p>
        <h2 className="mt-8 text-sm font-semibold text-asphalt-600">Pilih peran untuk masuk</h2>
        <ul className="mt-2 divide-y divide-asphalt-200 border-y border-asphalt-200">
          {ROLES.map(({ id, icon: Icon, title, body }) => (
            <li key={id}>
              <Link to={`/masuk/${id}`} className="group -mx-2 flex items-center gap-4 rounded-md px-2 py-4 transition-colors hover:bg-sky-50">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-asphalt-900 text-white transition-colors group-hover:bg-grass-600"><Icon className="h-5 w-5" aria-hidden /></span>
                <span className="min-w-0 flex-1"><span className="block font-bold">{title}</span><span className="block text-sm text-asphalt-600">{body}</span></span>
                <ChevronRight className="h-5 w-5 text-asphalt-400 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-xs text-asphalt-600">Prototipe Kelompok 11, Smart City ITS. Semua data di aplikasi ini adalah simulasi.</p>
      </main>
    </div>
  );
}
