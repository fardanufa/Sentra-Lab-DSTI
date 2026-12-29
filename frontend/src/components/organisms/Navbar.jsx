import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { APP_ENV_LABEL, APP_NAME, NAV_ITEMS, ROLE_LABELS } from '../../utils/constants';
import { BrandMark, Icon } from '../atoms';

function getInitials(name) {
  if (!name) return 'SL';
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export function Navbar({
  user,
  sidebarCollapsed = false,
  onToggleCollapse,
  onToggleMenu,
  onLogout,
}) {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const triggerRef = useRef(null);

  const roleLabel = ROLE_LABELS[user?.role] || 'Pengguna';
  const currentNav = NAV_ITEMS.find((item) => item.path === location.pathname);
  const pageTitle = currentNav?.label || 'Dashboard';

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onPointerDown = (event) => {
      if (!menuRef.current?.contains(event.target)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const iconButtonClass =
    'inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface-elevated text-ink-secondary transition-colors hover:border-teal-500/40 hover:bg-teal-50 hover:text-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/40';

  return (
    <header className="sticky top-0 z-30 shrink-0 border-b border-line bg-surface-card/95 px-4 backdrop-blur-sm lg:px-6">
      <div className="flex h-[68px] items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onToggleMenu}
            aria-label="Buka menu navigasi"
            className={`${iconButtonClass} lg:hidden`}
          >
            <Icon name="Menu" size={18} />
          </button>

          {onToggleCollapse && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={sidebarCollapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
              className={`${iconButtonClass} hidden lg:inline-flex`}
            >
              <Icon
                name={sidebarCollapsed ? 'PanelLeftOpen' : 'PanelLeftClose'}
                size={16}
                strokeWidth={1.85}
              />
            </button>
          )}

          <div className="flex items-center gap-2.5 lg:hidden">
            <BrandMark size={24} />
            <span className="font-display text-sm font-bold text-ink">{APP_NAME}</span>
          </div>

          <div className="hidden min-w-0 items-center gap-2 text-[13px] lg:flex">
            <span className="font-semibold text-ink-muted">{currentNav?.group || APP_NAME}</span>
            <span className="text-line-strong" aria-hidden="true">/</span>
            <span className="truncate font-bold text-ink">{pageTitle}</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <span
            title="Lingkungan laboratorium terisolasi (Dummy Lab)"
            className="hidden items-center gap-2 rounded-lg border border-risk-low-border bg-risk-low-bg px-2.5 py-1.5 text-[11.5px] font-semibold leading-none text-risk-low-ink sm:inline-flex"
          >
            <span className="h-2 w-2 shrink-0 rounded-[2px] bg-teal-600" aria-hidden="true" />
            <span>{APP_ENV_LABEL}</span>
          </span>

          <div ref={menuRef} className="relative">
            <button
              ref={triggerRef}
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="Menu pengguna"
              className="flex h-9 items-center gap-2 rounded-xl border border-line bg-surface-card px-1.5 shadow-[0_1px_2px_rgba(17,36,50,0.04)] transition-colors hover:border-teal-500/40 hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/40 sm:px-2.5"
            >
              <span
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-navy-900 text-[11px] font-bold text-white"
                aria-hidden="true"
              >
                {getInitials(user?.name || roleLabel)}
              </span>
              <span className="hidden text-left md:block">
                <span className="block text-[12px] font-bold leading-none text-ink">
                  {user?.name || roleLabel}
                </span>
                <span className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-teal-700">
                  <Icon name="ShieldCheck" size={11.5} className="text-teal-600" />
                  <span>{roleLabel}</span>
                </span>
              </span>
              <Icon
                name="ChevronDown"
                size={14}
                className={`hidden text-ink-muted transition-transform duration-150 sm:block ${
                  menuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {menuOpen && (
              <div
                role="menu"
                aria-label="Detail pengguna"
                className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-line bg-surface-card p-1.5 shadow-[0_10px_28px_-6px_rgba(17,36,50,0.16)]"
              >
                <div className="border-b border-line-subtle px-3 py-2.5">
                  <p className="truncate text-[13px] font-bold text-ink">
                    {user?.name || roleLabel}
                  </p>
                  {user?.email && (
                    <p className="mt-0.5 truncate font-mono text-[11.5px] text-ink-muted">
                      {user.email}
                    </p>
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md border border-risk-low-border bg-risk-low-bg px-2 py-0.5 text-[10.5px] font-semibold text-risk-low-ink">
                      {roleLabel}
                    </span>
                    {user?.unit_name && (
                      <span className="truncate rounded-md border border-line bg-surface-elevated px-2 py-0.5 text-[10.5px] font-medium text-ink-secondary">
                        {user.unit_name}
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-risk-critical-ink transition-colors hover:bg-risk-critical-bg focus-visible:bg-risk-critical-bg focus-visible:outline-none"
                  >
                    <Icon name="LogOut" size={15} />
                    <span>Keluar dari sesi</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
