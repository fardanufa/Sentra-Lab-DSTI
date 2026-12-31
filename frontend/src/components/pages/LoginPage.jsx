import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { LoginForm, RegisterForm } from '../organisms';
import { AuthLayout } from '../templates';

export function LoginPage({ initialMode = 'login' }) {
  const { isAuthenticated, authLoading, login, register } = useAuth();
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  const isRegisterMode = initialMode === 'register' || location.pathname === '/register';

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const from = location.state?.from?.pathname || '/';

  async function handleLogin(credentials) {
    setError(null);
    setNotice(null);
    try {
      await login(credentials);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Gagal masuk. Periksa kembali kredensial Anda.');
    }
  }

  async function handleRegister(payload) {
    setError(null);
    setNotice(null);
    try {
      const result = await register(payload);
      if (result?.token && result?.user) {
        navigate(from, { replace: true });
        return;
      }
      setNotice('Akun berhasil didaftarkan. Silakan masuk dengan email dan kata sandi Anda.');
      navigate('/login', { replace: true });
    } catch (err) {
      setError(err.message || 'Gagal mendaftarkan akun. Silakan coba lagi.');
    }
  }

  return (
    <AuthLayout>
      {notice && !isRegisterMode && (
        <p
          role="status"
          className="mb-3 rounded-xl border border-risk-low-border bg-risk-low-bg px-3.5 py-2.5 text-xs font-medium text-risk-low-ink"
        >
          {notice}
        </p>
      )}

      {isRegisterMode ? (
        <RegisterForm
          onSubmit={handleRegister}
          loading={authLoading}
          serverError={error}
        />
      ) : (
        <LoginForm
          onSubmit={handleLogin}
          loading={authLoading}
          serverError={error}
        />
      )}

      <p className="mt-3 text-center text-[12.5px] font-medium text-ink-muted">
        {isRegisterMode ? (
          <>
            Sudah punya akun?{' '}
            <Link
              to="/login"
              onClick={() => {
                setError(null);
                setNotice(null);
              }}
              className="font-semibold text-brand-600 transition-colors hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:rounded dark:text-brand-400 dark:hover:text-brand-300"
            >
              Masuk
            </Link>
          </>
        ) : (
          <>
            Belum punya akun?{' '}
            <Link
              to="/register"
              onClick={() => {
                setError(null);
                setNotice(null);
              }}
              className="font-semibold text-brand-600 transition-colors hover:text-brand-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 focus-visible:rounded dark:text-brand-400 dark:hover:text-brand-300"
            >
              Daftar akun
            </Link>
          </>
        )}
      </p>
    </AuthLayout>
  );
}
