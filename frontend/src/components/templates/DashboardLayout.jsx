import { useState } from 'react';
import { APP_ENV_LABEL, APP_NAME } from '../../utils/constants';
import { Navbar, Sidebar } from '../organisms';

export function DashboardLayout({ user, onLogout, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-surface-app text-ink">
      <Sidebar
        user={user}
        userRole={user?.role}
        collapsed={sidebarCollapsed}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={onLogout}
      />

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <Navbar
          user={user}
          sidebarCollapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          onToggleMenu={() => setSidebarOpen((prev) => !prev)}
          onLogout={onLogout}
        />

        <main className="min-w-0 flex-1 overflow-y-auto px-4 py-5 lg:px-6 lg:py-6">
          <div className="mx-auto flex min-h-full max-w-[1440px] flex-col">
            <div className="flex-1">{children}</div>

            <footer className="mt-8 flex flex-col gap-2 border-t border-line/80 pt-4 text-xs text-ink-muted sm:flex-row sm:items-center sm:justify-between">
              <span className="font-medium">
                &copy; {new Date().getFullYear()}{' '}
                <span className="font-semibold text-ink-secondary">{APP_NAME}</span> &middot;{' '}
                {APP_ENV_LABEL}
              </span>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px]">
                <span>Observasi Lab &middot; Simulasi Lab &middot; Kalkulasi Sistem</span>
                <span className="font-medium text-ink-secondary">
                  R = 100×(0,50V + 0,30K + 0,20U)
                </span>
              </div>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}
