import { HashRouter, MemoryRouter, Navigate, Route, Routes } from 'react-router-dom';

// Di dalam frame artifact, hash berbentuk #/path tidak didukung, jadi pakai router memori.
const inFrame = (() => { try { return window.self !== window.top; } catch { return true; } })();
const Router = inFrame ? MemoryRouter : HashRouter;
import { StoreProvider } from './data/store';
import { AuthProvider, DEMO_ACCOUNTS, useAuth } from './data/auth';
import Toast from './components/Toast';
import Masuk from './pages/Masuk';
import Login from './pages/Login';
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

function RequireRole({ role, children }) {
  const { role: signedInRole } = useAuth();
  return signedInRole === role ? children : <Navigate to="/masuk" replace />;
}

function RoleHome() {
  const { role } = useAuth();
  return <Navigate to={role ? DEMO_ACCOUNTS[role].home : '/masuk'} replace />;
}

export default function App() {
  return (
    <StoreProvider>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/" element={<RoleHome />} />
            <Route path="/masuk" element={<Masuk />} />
            <Route path="/masuk/:role" element={<Login />} />
            <Route element={<RequireRole role="warga"><WargaLayout /></RequireRole>}>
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
            <Route path="/petugas" element={<RequireRole role="petugas"><PetugasLayout /></RequireRole>}>
              <Route index element={<Prioritas />} />
              <Route path="laporan" element={<LaporanMasuk />} />
              <Route path="setoran" element={<VerifikasiSetoran />} />
            </Route>
            <Route path="/pengelola" element={<RequireRole role="pengelola"><Dasbor /></RequireRole>} />
            <Route path="*" element={<Navigate to="/masuk" replace />} />
          </Routes>
          <Toast />
        </Router>
      </AuthProvider>
    </StoreProvider>
  );
}
