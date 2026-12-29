import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import {
  AssetsPage,
  AuditLogsPage,
  DashboardPage,
  GovernancePage,
  LoginPage,
  LogsPage,
  RisksPage,
  UsersPage,
  VulnerabilitiesPage,
} from './components/pages';
import { DashboardLayout } from './components/templates';
import { useAuth } from './hooks/useAuth';
import { ROLES } from './utils/constants';

function ProtectedShell({ allowedRoles, children }) {
  const { isAuthenticated, user, logout } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return (
      <DashboardLayout user={user} onLogout={logout}>
        <div className="rounded-2xl border border-risk-critical-border bg-risk-critical-bg p-6 text-sm text-risk-critical-ink">
          <p className="font-bold">Akses halaman dibatasi</p>
          <p className="mt-1 font-medium">
            Peran Anda tidak memiliki akses ke halaman ini. Penegakan izin utama tetap diterapkan
            oleh backend.
          </p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout user={user} onLogout={logout}>
      {children}
    </DashboardLayout>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/"
        element={
          <ProtectedShell>
            <DashboardPage />
          </ProtectedShell>
        }
      />

      <Route
        path="/assets"
        element={
          <ProtectedShell>
            <AssetsPage />
          </ProtectedShell>
        }
      />

      <Route
        path="/logs"
        element={
          <ProtectedShell>
            <LogsPage />
          </ProtectedShell>
        }
      />

      <Route
        path="/vulnerabilities"
        element={
          <ProtectedShell>
            <VulnerabilitiesPage />
          </ProtectedShell>
        }
      />

      <Route
        path="/risks"
        element={
          <ProtectedShell>
            <RisksPage />
          </ProtectedShell>
        }
      />

      <Route
        path="/governance"
        element={
          <ProtectedShell>
            <GovernancePage />
          </ProtectedShell>
        }
      />

      <Route
        path="/users"
        element={
          <ProtectedShell allowedRoles={[ROLES.ADMIN]}>
            <UsersPage />
          </ProtectedShell>
        }
      />

      <Route
        path="/audit-logs"
        element={
          <ProtectedShell allowedRoles={[ROLES.ADMIN]}>
            <AuditLogsPage />
          </ProtectedShell>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}