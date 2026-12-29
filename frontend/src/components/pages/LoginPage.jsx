import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { USE_MOCK } from '../../services/api';
import { MOCK_DEMO_HINT_EMAIL, MOCK_DEMO_PASSWORD } from '../../services/mockData';
import { LoginForm } from '../organisms';
import { AuthLayout } from '../templates';

export function LoginPage() {
  const { isAuthenticated, authLoading, login } = useAuth();
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const from = location.state?.from?.pathname || '/';

  async function handleLogin(credentials) {
    setError(null);
    try {
      await login(credentials);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Gagal masuk. Periksa kembali kredensial Anda.');
    }
  }

  return (
    <AuthLayout>
      <div className="mb-6 space-y-1.5">
        <h2 className="text-xl font-semibold text-ink">Masuk ke Dashboard</h2>
        <p className="text-sm text-ink-secondary">
          Gunakan akun laboratorium SENTRA LAB sesuai peran Anda.
        </p>
      </div>
      <LoginForm
        onSubmit={handleLogin}
        loading={authLoading}
        serverError={error}
        demoHint={
          USE_MOCK ? { email: MOCK_DEMO_HINT_EMAIL, password: MOCK_DEMO_PASSWORD } : null
        }
      />
    </AuthLayout>
  );
}
