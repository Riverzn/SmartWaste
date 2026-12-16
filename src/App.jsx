import { HashRouter, MemoryRouter, Navigate, Route, Routes } from 'react-router-dom';

// Di dalam frame artifact, hash berbentuk #/path tidak didukung, jadi pakai router memori.
const inFrame = (() => { try { return window.self !== window.top; } catch { return true; } })();
const Router = inFrame ? MemoryRouter : HashRouter;
import { StoreProvider } from './data/store';
import Toast from './components/Toast';
import Masuk from './pages/Masuk';
import WargaLayout from './layouts/WargaLayout';
import PetugasLayout from './layouts/PetugasLayout';
import Peta from './pages/warga/Peta';
import Lapor from './pages/warga/Lapor';
import LaporTerkirim from './pages/warga/LaporTerkirim';
import Edukasi from './pages/warga/Edukasi';
import Poin from './pages/warga/Poin';
import CatatSetoran from './pages/warga/CatatSetoran';
import Saya from './pages/warga/Saya';
import Notifikasi from './pages/warga/Notifikasi';
import Prioritas from './pages/petugas/Prioritas';
import LaporanMasuk from './pages/petugas/LaporanMasuk';
import VerifikasiSetoran from './pages/petugas/VerifikasiSetoran';
import Dasbor from './pages/pengelola/Dasbor';

export default function App() {
  return (
    <StoreProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Masuk />} />
          <Route element={<WargaLayout />}>
            <Route path="/peta" element={<Peta />} />
            <Route path="/peta/:id" element={<Peta />} />
            <Route path="/edukasi" element={<Edukasi />} />
            <Route path="/lapor" element={<Lapor />} />
            <Route path="/lapor/terkirim/:id" element={<LaporTerkirim />} />
            <Route path="/poin" element={<Poin />} />
            <Route path="/poin/catat" element={<CatatSetoran />} />
            <Route path="/saya" element={<Saya />} />
            <Route path="/notifikasi" element={<Notifikasi />} />
          </Route>
          <Route path="/petugas" element={<PetugasLayout />}>
            <Route index element={<Prioritas />} />
            <Route path="laporan" element={<LaporanMasuk />} />
            <Route path="setoran" element={<VerifikasiSetoran />} />
          </Route>
          <Route path="/pengelola" element={<Dasbor />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toast />
      </Router>
    </StoreProvider>
  );
}
