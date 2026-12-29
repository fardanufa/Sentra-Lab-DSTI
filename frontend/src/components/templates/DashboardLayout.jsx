import { useState } from 'react';
import { Navbar, Sidebar } from '../organisms';

export function DashboardLayout({ user, onLogout, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-surface-app">
      <Navbar
        user={user}
        onToggleMenu={() => setSidebarOpen((prev) => !prev)}
        onLogout={onLogout}
      />
      <div className="flex flex-1">
        <Sidebar
          userRole={user?.role}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />
        <main className="min-w-0 flex-1 overflow-x-hidden p-5 lg:p-7">
          <div className="mx-auto max-w-[1280px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
