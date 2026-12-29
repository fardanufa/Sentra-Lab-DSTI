import { APP_ENV_LABEL, APP_NAME, ROLE_LABELS } from '../../utils/constants';
import { Icon } from '../atoms';

export function Navbar({ user, onToggleMenu, onLogout }) {
  const roleLabel = ROLE_LABELS[user?.role] || 'Pengguna';

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-navy-800 bg-navy-900 px-4 text-white lg:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleMenu}
          aria-label="Buka menu navigasi"
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-slate-200 transition-colors hover:bg-navy-800 hover:text-white lg:hidden"
        >
          <Icon name="Menu" size={20} />
        </button>

        <div className="flex items-center gap-2.5">
          <Icon name="Shield" size={18} className="text-teal-500" strokeWidth={2} />
          <span className="text-sm font-semibold tracking-wider">{APP_NAME}</span>
        </div>
      </div>

      <div className="flex items-center gap-3 text-xs">
        <span className="hidden rounded border border-navy-700 bg-navy-800 px-2.5 py-1 font-mono text-[11px] text-slate-200 sm:inline-flex">
          {APP_ENV_LABEL}
        </span>

        <span className="hidden h-4 w-px bg-navy-700 sm:inline-block" aria-hidden="true" />

        <div className="hidden text-right sm:block">
          <p className="text-xs font-medium leading-tight text-white">{user?.name || roleLabel}</p>
          <p className="text-[11px] leading-tight text-slate-300">{roleLabel}</p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-navy-700 px-2.5 text-xs font-medium text-slate-200 transition-colors hover:bg-navy-800 hover:text-white"
        >
          <Icon name="LogOut" size={14} />
          <span className="hidden sm:inline">Keluar</span>
        </button>
      </div>
    </header>
  );
}
