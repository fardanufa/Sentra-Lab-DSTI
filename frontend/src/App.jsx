import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import {
  DashboardPage,
  LoginPage,
  ModulePlaceholderPage,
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
        <div className="rounded-lg border border-[#e9c8c8] bg-risk-critical-bg p-6 text-sm text-risk-critical">
          <p className="font-semibold">Akses halaman dibatasi</p>
          <p className="mt-1">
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
            <ModulePlaceholderPage
              title="Aset Digital"
              taskId="T4-03"
              schedule="Minggu 2 (4–8 Jan)"
              description="Registri aset web dummy, kepemilikan unit, endpoint, dan histori perubahan."
              plannedItems={[
                'Daftar aset dengan pencarian dan filter unit/kritikalitas',
                'Profil detail aset beserta tren uptime dan temuan terkait',
                'Form tambah/ubah/hapus aset sesuai peran dan pencatatan audit',
              ]}
            />
          </ProtectedShell>
        }
      />

      <Route
        path="/logs"
        element={
          <ProtectedShell>
            <ModulePlaceholderPage
              title="Log & Uptime"
              taskId="T4-04"
              schedule="Minggu 2 (4–8 Jan)"
              description="Pemantauan log terstruktur Nginx dari collector dan hasil health check berkala."
              plannedItems={[
                'Filter rentang waktu, aset, dan label X-Test-Id',
                'Daftar event JSON terstruktur berlabel OBSERVED_LAB',
                'Status online/offline dan tren latency dari scheduler',
              ]}
            />
          </ProtectedShell>
        }
      />

      <Route
        path="/vulnerabilities"
        element={
          <ProtectedShell>
            <ModulePlaceholderPage
              title="Kerentanan"
              taskId="T4-05"
              schedule="Minggu 2 (4–8 Jan)"
              description="Pengelolaan temuan sintetis (SIM-VULN-*), tingkat keparahan, dan alur remediasi."
              plannedItems={[
                'Filter severity, status penanganan, dan unit',
                'Penugasan PIC Unit dan lampiran bukti remediasi',
                'Verifikasi penutupan: Terbuka → Ditangani → Menunggu verifikasi → Ditutup',
              ]}
            />
          </ProtectedShell>
        }
      />

      <Route
        path="/risks"
        element={
          <ProtectedShell>
            <ModulePlaceholderPage
              title="Risiko"
              taskId="T4-06"
              schedule="Minggu 3 (11–15 Jan)"
              description="Skor risiko per aset berdasarkan formula laboratorium dan urutan prioritas tindak lanjut."
              plannedItems={[
                'Tabel skor risiko dengan komponen V, K, dan U',
                'Distribusi dan klasifikasi Rendah, Sedang, Tinggi, Kritis',
                'Label DERIVED_LAB pada seluruh agregasi skor',
              ]}
            />
          </ProtectedShell>
        }
      />

      <Route
        path="/governance"
        element={
          <ProtectedShell>
            <ModulePlaceholderPage
              title="Tata Kelola"
              taskId="T4-07"
              schedule="Minggu 3 (11–15 Jan)"
              description="Pengajuan klaim atau pelepasan kepemilikan aset oleh PIC Unit dan persetujuan Admin."
              plannedItems={[
                'Form pengajuan klaim/pelepasan aset beserta alasan',
                'Panel persetujuan atau penolakan untuk Admin',
                'Riwayat keputusan tata kelola kepemilikan aset',
              ]}
            />
          </ProtectedShell>
        }
      />

      <Route
        path="/users"
        element={
          <ProtectedShell allowedRoles={[ROLES.ADMIN]}>
            <ModulePlaceholderPage
              title="Pengguna"
              taskId="T4-08"
              schedule="Minggu 3 (11–15 Jan)"
              description="Manajemen akun laboratorium dan penugasan peran (Admin, PIC Unit, Viewer)."
              plannedItems={[
                'Daftar akun pengguna per unit dummy',
                'Pengaturan peran dan status akun aktif',
              ]}
            />
          </ProtectedShell>
        }
      />

      <Route
        path="/audit-logs"
        element={
          <ProtectedShell allowedRoles={[ROLES.ADMIN]}>
            <ModulePlaceholderPage
              title="Audit Log"
              taskId="T4-08"
              schedule="Minggu 3 (11–15 Jan)"
              description="Riwayat aktivitas perubahan data dan penolakan akses yang dicatat backend."
              plannedItems={[
                'Daftar aktivitas kronologis dengan aktor, aksi, dan entitas',
                'Filter event perubahan aset serta penolakan otorisasi (skenario S01)',
              ]}
            />
          </ProtectedShell>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
