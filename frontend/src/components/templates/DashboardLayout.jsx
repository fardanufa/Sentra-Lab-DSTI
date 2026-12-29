import { useState } from 'react';
import { APP_NAME, DATA_ORIGINS } from '../../utils/constants';
import { DataOriginBadge } from '../atoms';
import { Navbar, Sidebar } from '../organisms';

export function DashboardLayout({ user, onLogout, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-surface-app text-ink">
      <Sidebar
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

            <footer className="mt-8 flex flex-col gap-3 border-t border-line pt-4 text-xs text-ink-muted lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-ink-secondary">{APP_NAME}</span>
                <span>·</span>
                <span className="font-medium">Klasifikasi data:</span>
                <DataOriginBadge origin={DATA_ORIGINS.OBSERVED_LAB} showCode />
                <DataOriginBadge origin={DATA_ORIGINS.SYNTHETIC} showCode />
                <DataOriginBadge origin={DATA_ORIGINS.DERIVED_LAB} showCode />
              </div>

              <span className="w-fit rounded-md border border-line bg-surface-card px-2.5 py-1 font-mono text-[11px] font-semibold text-ink-secondary">
                R = 100 × (0,50V + 0,30K + 0,20U)
              </span>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}
