import { createContext, useContext, useState } from 'react';

const STORAGE_KEY = 'smartwaste-demo-role';

export const DEMO_ACCOUNTS = {
  warga: { username: 'warga', password: 'warga123', home: '/peta' },
  petugas: { username: 'petugas', password: 'petugas123', home: '/petugas' },
  pengelola: { username: 'pengelola', password: 'pengelola123', home: '/pengelola' },
};

const AuthContext = createContext(null);

function readRole() {
  const savedRole = localStorage.getItem(STORAGE_KEY);
  return Object.hasOwn(DEMO_ACCOUNTS, savedRole) ? savedRole : null;
}

export function AuthProvider({ children }) {
  const [role, setRole] = useState(readRole);

  const login = (selectedRole, username, password) => {
    const account = DEMO_ACCOUNTS[selectedRole];
    if (!account || account.username !== username.trim().toLowerCase() || account.password !== password) return false;
    localStorage.setItem(STORAGE_KEY, selectedRole);
    setRole(selectedRole);
    return true;
  };

  const logout = () => {
    localStorage.removeItem(STORAGE_KEY);
    setRole(null);
  };

  return <AuthContext.Provider value={{ role, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth harus digunakan di dalam AuthProvider.');
  return auth;
}
