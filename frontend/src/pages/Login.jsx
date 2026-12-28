import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { api, formatApiError } from '../services/api.js';
import ServerUrlField from '../components/ServerUrlField.jsx';

export default function Login({ onAuth }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      onAuth(data.token, data.user);
      navigate('/', { replace: true });
    } catch (err) {
      setError(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="safe-top safe-bottom flex min-h-dvh items-center justify-center bg-[#f6f6f4] px-4 py-8">
      <div className="w-full max-w-[380px] rounded-2xl border border-[#e5e5e0] bg-white p-7 shadow-sm">
        <div className="mb-6">
          <span className="mb-4 flex h-9 w-9 items-center justify-center rounded-xl bg-[#1f3a5f] text-[15px] font-semibold text-white">
            E
          </span>
          <h1 className="text-xl font-semibold tracking-tight text-[#18181b]">
            Masuk ke ErAi
          </h1>
          <p className="mt-1 text-[13px] text-[#6b7280]">
            Lanjutkan percakapan Anda di web maupun Android.
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-[13px] text-[#991b1b]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="mb-1.5 block text-[13px] font-medium text-[#3f3f46]">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@contoh.com"
              className="w-full rounded-xl border border-[#e5e5e0] bg-white px-3.5 py-2.5 text-[14px] text-[#18181b] placeholder-[#a1a1aa] outline-none transition focus:border-[#1f3a5f] focus:ring-2 focus:ring-[#1f3a5f]/15"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="mb-1.5 block text-[13px] font-medium text-[#3f3f46]">
              Kata sandi
            </label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan kata sandi"
              className="w-full rounded-xl border border-[#e5e5e0] bg-white px-3.5 py-2.5 text-[14px] text-[#18181b] placeholder-[#a1a1aa] outline-none transition focus:border-[#1f3a5f] focus:ring-2 focus:ring-[#1f3a5f]/15"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1f3a5f] px-4 py-2.5 text-[14px] font-medium text-white transition hover:bg-[#172d4b] disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>Masuk</span>
          </button>
        </form>

        <p className="mt-5 text-center text-[13px] text-[#6b7280]">
          Belum punya akun?{' '}
          <Link to="/register" className="font-medium text-[#1f3a5f] hover:underline">
            Buat akun
          </Link>
        </p>

        <ServerUrlField />
      </div>
    </div>
  );
}
