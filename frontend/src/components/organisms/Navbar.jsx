import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme';
import { getMockNotifications } from '../../services/moduleServices';
import { APP_ENV_LABEL, APP_NAME, NAV_ITEMS, ROLE_LABELS } from '../../utils/constants';
import { BrandMark, Icon } from '../atoms';

const NOTIF_DOT_COLORS = {
  red: 'bg-status-offline',
  amber: 'bg-risk-high',
  blue: 'bg-risk-medium',
  teal: 'bg-status-online',
};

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
  const { isDark, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState(() => getMockNotifications());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const menuRef = useRef(null);
  const notifRef = useRef(null);
  const triggerRef = useRef(null);

  const roleLabel = ROLE_LABELS[user?.role] || 'Pengguna';
  const currentNav = NAV_ITEMS.find((item) => item.path === location.pathname);
  const pageTitle = currentNav?.label || 'Dashboard';
  const unreadCount = notifications.filter((item) => item.unread).length;

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(() => {
    if (!menuOpen && !notifOpen) return undefined;
    const onPointerDown = (event) => {
      if (menuOpen && !menuRef.current?.contains(event.target)) {
        setMenuOpen(false);
      }
      if (notifOpen && !notifRef.current?.contains(event.target)) {
        setNotifOpen(false);
      }
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setNotifOpen(false);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen, notifOpen]);

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  function markAllRead() {
    setNotifications((prev) => prev.map((item) => ({ ...item, unread: false })));
  }

  const iconButtonClass =
    'inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface-elevated text-ink-secondary shadow-[0_1px_2px_rgba(17,36,50,0.04)] transition-colors hover:border-teal-500/40 hover:bg-teal-50 hover:text-teal-700 dark:hover:bg-teal-600/15 dark:hover:text-[#5fd1c7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/40';

  return (
    <header className="sticky top-0 z-30 shrink-0 border-b border-line/80 bg-surface-card/95 px-4 backdrop-blur-sm lg:px-6">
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
            <span className="font-medium text-ink-muted">{currentNav?.group || APP_NAME}</span>
            <span className="text-line-strong" aria-hidden="true">/</span>
            <span className="truncate font-semibold text-ink">{pageTitle}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            title="Lingkungan laboratorium terisolasi (Dummy Lab)"
            className="hidden items-center gap-1.5 px-2 text-xs font-medium text-ink-secondary sm:inline-flex"
          >
            <span className="h-2 w-2 rounded-full bg-teal-600" aria-hidden="true" />
            <span>{APP_ENV_LABEL}</span>
          </span>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
            title={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
            className={`${iconButtonClass} hidden md:inline-flex`}
          >
            <Icon name={isFullscreen ? 'Minimize2' : 'Maximize2'} size={15} strokeWidth={1.85} />
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            title={isDark ? 'Mode terang' : 'Mode gelap'}
            className={iconButtonClass}
          >
            <Icon name={isDark ? 'Sun' : 'Moon'} size={15} strokeWidth={1.85} />
          </button>

          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setMenuOpen(false);
              }}
              aria-label="Notifikasi"
              aria-expanded={notifOpen}
              className={`${iconButtonClass} relative`}
            >
              <Icon name="Bell" size={15} strokeWidth={1.85} />
              {unreadCount > 0 && (
                <span
                  className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full border border-surface-card bg-status-offline"
                  aria-hidden="true"
                />
              )}
            </button>

            {notifOpen && (
              <div
                role="region"
                aria-label="Daftar notifikasi"
                className="absolute right-0 top-full z-50 mt-2 w-80 max-w-[90vw] rounded-xl border border-line bg-surface-card p-2 shadow-[0_12px_32px_-8px_rgba(17,36,50,0.22)]"
              >
                <div className="flex items-center justify-between border-b border-line-subtle px-2.5 py-2">
                  <span className="text-[13px] font-bold text-ink">
                    Notifikasi {unreadCount > 0 ? `(${unreadCount})` : ''}
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="inline-flex items-center gap-1 text-[11.5px] font-medium text-teal-600 hover:underline dark:text-[#5fd1c7]"
                    >
                      <Icon name="CheckCheck" size={13} />
                      <span>Tandai dibaca</span>
                    </button>
                  )}
                </div>

                <div className="max-h-72 divide-y divide-line-subtle overflow-y-auto">
                  {notifications.map((item) => (
                    <Link
                      key={item.id}
                      to={item.path}
                      onClick={() => {
                        setNotifications((prev) =>
                          prev.map((n) => (n.id === item.id ? { ...n, unread: false } : n))
                        );
                        setNotifOpen(false);
                      }}
                      className={`flex items-start gap-2.5 rounded-lg px-2.5 py-2.5 transition-colors hover:bg-surface-elevated ${
                        item.unread ? 'bg-surface-elevated/60' : ''
                      }`}
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${NOTIF_DOT_COLORS[item.tone] || 'bg-ink-muted'}`}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold leading-snug text-ink">{item.title}</p>
                        <p className="mt-0.5 text-[11.5px] leading-snug text-ink-muted">
                          {item.description}
                        </p>
                        <p className="mt-1 text-[11px] font-medium text-ink-muted/80">{item.time}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div ref={menuRef} className="relative ml-0.5">
            <button
              ref={triggerRef}
              type="button"
              onClick={() => {
                setMenuOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label="Menu pengguna"
              className="flex h-9 items-center gap-2 rounded-xl border border-line bg-surface-card px-1.5 shadow-[0_1px_2px_rgba(17,36,50,0.04)] transition-colors hover:border-teal-500/40 hover:bg-surface-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/40 sm:px-2.5"
            >
              <span
                className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-navy-900 to-teal-700 text-[11px] font-bold text-white"
                aria-hidden="true"
              >
                {getInitials(user?.name || roleLabel)}
              </span>
              <span className="hidden text-left md:block">
                <span className="block text-[12px] font-semibold leading-none text-ink">
                  {user?.name || roleLabel}
                </span>
                <span className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-ink-muted">
                  <Icon name="ShieldCheck" size={11.5} className="text-teal-600 dark:text-[#5fd1c7]" />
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
                className="absolute right-0 top-full z-50 mt-2 w-64 rounded-xl border border-line bg-surface-card p-1.5 shadow-[0_12px_32px_-8px_rgba(17,36,50,0.22)]"
              >
                <div className="border-b border-line-subtle px-3 py-2.5">
                  <p className="truncate text-[13px] font-semibold text-ink">
                    {user?.name || roleLabel}
                  </p>
                  {user?.email && (
                    <p className="mt-0.5 truncate text-xs text-ink-muted">
                      {user.email}
                    </p>
                  )}
                  <p className="mt-1.5 text-[11.5px] font-medium text-teal-700 dark:text-[#5fd1c7]">
                    {roleLabel}
                    {user?.unit_name ? (
                      <span className="text-ink-muted"> &middot; {user.unit_name}</span>
                    ) : null}
                  </p>
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium text-risk-critical-ink transition-colors hover:bg-risk-critical-bg focus-visible:bg-risk-critical-bg focus-visible:outline-none"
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
