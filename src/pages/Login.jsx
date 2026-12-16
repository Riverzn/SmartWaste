import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, LogIn } from 'lucide-react';
import { DEMO_ACCOUNTS, useAuth } from '../data/auth';
import { USERS } from '../data/seed';
import { Button, Field, inputCls } from '../components/ui';

export default function Login() {
  const { role } = useParams();
  const account = DEMO_ACCOUNTS[role];
  const { role: signedInRole, login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!account) return <Navigate to="/" replace />;
  if (signedInRole) return <Navigate to={DEMO_ACCOUNTS[signedInRole].home} replace />;

  const user = USERS[role];
  const submit = (event) => {
    event.preventDefault();
    if (!login(role, username, password)) {
      setError('Nama pengguna atau kata sandi tidak sesuai dengan akun peran ini.');
      return;
    }
    navigate(account.home, { replace: true });
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-sky-100 px-4 py-8">
      <section className="w-full max-w-md rounded-xl bg-white p-6 shadow-sheet sm:p-8">
        <Link to="/" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-asphalt-700 hover:text-asphalt-900">
          <ArrowLeft className="h-4 w-4" aria-hidden />Pilih peran lain
        </Link>
        <div className="mt-5 flex items-center gap-3">
          <img src="./icon.svg" alt="" className="h-10 w-10" />
          <span className="text-md font-extrabold">SmartWaste</span>
        </div>
        <h1 className="mt-6 text-xl font-extrabold">Masuk sebagai {user.role}</h1>
        <p className="mt-2 text-sm text-asphalt-600">Gunakan akun demo khusus {user.role.toLowerCase()}. Akun ini hanya dapat membuka area peran tersebut.</p>

        <form className="mt-6 space-y-4" onSubmit={submit}>
          <Field label="Nama pengguna" id="username">
            <input id="username" name="username" autoComplete="username" required value={username}
              onChange={(event) => { setUsername(event.target.value); setError(''); }} className={inputCls(false)} />
          </Field>
          <Field label="Kata sandi" id="password">
            <input id="password" name="password" type="password" autoComplete="current-password" required value={password}
              onChange={(event) => { setPassword(event.target.value); setError(''); }} className={inputCls(false)} />
          </Field>
          {error && <p className="text-sm font-medium text-brick-700" role="alert">{error}</p>}
          <Button type="submit" icon={LogIn} className="w-full">Masuk</Button>
        </form>

        <aside className="mt-6 rounded-md bg-sky-100 p-4 text-sm">
          <p className="font-bold">Akun demo {user.role}</p>
          <p className="mt-1 text-asphalt-700">Nama pengguna: <code>{account.username}</code></p>
          <p className="text-asphalt-700">Kata sandi: <code>{account.password}</code></p>
        </aside>
      </section>
    </main>
  );
}
