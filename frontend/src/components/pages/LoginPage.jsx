import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { USE_MOCK } from '../../services/api';
import { MOCK_DEMO_HINT_EMAIL, MOCK_DEMO_PASSWORD, MOCK_USERS } from '../../services/mockData';
import { APP_ENV_LABEL, APP_NAME } from '../../utils/constants';
import { BrandMark } from '../atoms';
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
      <div className="mb-6 flex flex-col items-center text-center">
        <div className="flex items-center gap-2.5">
          <BrandMark size={28} />
          <span className="font-display text-[20px] font-bold tracking-[-0.02em] text-ink">
            {APP_NAME}
          </span>
        </div>

        <h1 className="mt-4 text-[18px] font-bold leading-snug tracking-[-0.015em] text-ink">
          Masuk ke Dashboard
        </h1>
        <p className="mt-1 max-w-[34ch] text-[12.5px] font-medium leading-relaxed text-ink-muted">
          Pemantauan aset digital dan risiko keamanan siber laboratorium
        </p>

        <span className="mt-3 inline-flex items-center gap-1.5 rounded-[6px] border border-risk-low-border bg-risk-low-bg px-2.5 py-1 text-[11px] font-semibold leading-none text-risk-low-ink">
          <span className="h-1.5 w-1.5 shrink-0 rounded-[2px] bg-teal-600" aria-hidden="true" />
          <span>{APP_ENV_LABEL}</span>
        </span>
      </div>

      <LoginForm
        onSubmit={handleLogin}
        loading={authLoading}
        serverError={error}
        demoHint={
          USE_MOCK
            ? {
                email: MOCK_DEMO_HINT_EMAIL,
                password: MOCK_DEMO_PASSWORD,
                users: MOCK_USERS,
              }
            : null
        }
      />
    </AuthLayout>
  );
}
