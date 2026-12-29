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

export function Navbar({ user, onToggleMenu, onLogout }) {
  const location = useLocation();
  const roleLabel = ROLE_LABELS[user?.role] || 'Pengguna';
  const currentNav = NAV_ITEMS.find((item) => item.path === location.pathname);
  const pageTitle = currentNav?.label || 'Dashboard';

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-surface-card/95 px-5 backdrop-blur-sm lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleMenu}
          aria-label="Buka menu navigasi"
          className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-line bg-surface-elevated text-ink-secondary transition-colors hover:border-line-strong hover:text-ink lg:hidden"
        >
          <Icon name="Menu" size={18} />
        </button>

        <div className="flex items-center gap-2.5 lg:hidden">
          <BrandMark size={24} />
          <span className="font-display text-sm font-bold text-ink">{APP_NAME}</span>
        </div>

        <div className="hidden items-center gap-2.5 text-[13.5px] lg:flex">
          <span className="font-semibold text-ink-muted">{APP_NAME}</span>
          <span className="text-line-strong" aria-hidden="true">/</span>
          <span className="font-bold text-ink">{pageTitle}</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <span
          title="Lingkungan laboratorium terisolasi (Dummy Lab)"
          className="hidden items-center gap-2 rounded-[6px] border border-risk-low-border bg-risk-low-bg px-2.5 py-1.5 text-[11.5px] font-semibold leading-none text-risk-low-ink sm:inline-flex"
        >
          <span className="h-2 w-2 shrink-0 rounded-[2px] bg-teal-600" aria-hidden="true" />
          <span>{APP_ENV_LABEL}</span>
        </span>

        <span className="hidden h-5 w-px bg-line sm:inline-block" aria-hidden="true" />

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-[13px] font-bold leading-tight text-ink">
              {user?.name || roleLabel}
            </p>
            <p className="mt-0.5 text-[11.5px] font-semibold leading-none text-teal-700">
              {roleLabel}
            </p>
          </div>
          <span
            className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-navy-800 bg-navy-900 text-[12px] font-bold text-white"
            aria-hidden="true"
          >
            {getInitials(user?.name || roleLabel)}
          </span>
        </div>

        <button
          type="button"
          onClick={onLogout}
          aria-label="Keluar dari sesi"
          className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-line bg-surface-elevated text-ink-secondary transition-colors hover:border-line-strong hover:text-ink lg:hidden"
        >
          <Icon name="LogOut" size={15} />
        </button>
      </div>
    </header>
  );
}
