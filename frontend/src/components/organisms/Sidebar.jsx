import { NavLink } from 'react-router-dom';
import { NAV_ITEMS } from '../../utils/constants';
import { Icon } from '../atoms';

export function Sidebar({ userRole, isOpen, onClose }) {
  const visibleItems = NAV_ITEMS.filter((item) => !userRole || item.roles.includes(userRole));

  const navContent = (
    <div className="flex h-full flex-col justify-between">
      <nav aria-label="Navigasi utama" className="space-y-1 p-3">
        {visibleItems.map((item) => (
          <NavLink
            key={item.key}
            to={item.path}
            end={item.path === '/'}
            onClick={onClose}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors ${
                isActive
                  ? 'bg-teal-50 font-medium text-teal-700'
                  : 'text-ink-secondary hover:bg-surface-muted hover:text-ink'
              }`
            }
          >
            <Icon name={item.icon} size={17} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-line px-4 py-3 text-[11px] leading-relaxed text-ink-muted">
        <p className="font-medium text-ink-secondary">Lingkungan Uji Terisolasi</p>
        <p className="mt-0.5">Hak akses diverifikasi di sisi backend berdasarkan peran dan unit.</p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-56 shrink-0 border-r border-line bg-surface-card lg:block">
        {navContent}
      </aside>

      {isOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-navy-950/50" onClick={onClose} aria-hidden="true" />
          <aside className="relative z-10 flex w-64 max-w-[80vw] flex-col border-r border-line bg-surface-card">
            <div className="flex h-14 items-center justify-between border-b border-line px-4">
              <span className="text-sm font-semibold text-ink">Menu</span>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup menu navigasi"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ink-secondary hover:bg-surface-muted hover:text-ink"
              >
                <Icon name="X" size={18} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{navContent}</div>
          </aside>
        </div>
      )}
    </>
  );
}
