import { NavLink } from 'react-router-dom';
import { APP_NAME, NAV_ITEMS, ROLES } from '../../utils/constants';
import { BrandMark, Icon } from '../atoms';

const ADMIN_KEYS = new Set(['users', 'audit']);

function NavItemLink({ item, onClose }) {
  return (
    <NavLink
      to={item.path}
      end={item.path === '/'}
      onClick={onClose}
      className={({ isActive }) =>
        `relative flex h-10 items-center gap-3 rounded-[10px] px-3.5 text-[13.5px] leading-snug transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/60 ${
          isActive
            ? 'border border-teal-500/30 bg-teal-600/20 font-semibold text-white'
            : 'border border-transparent font-medium text-slate-300 hover:bg-white/8 hover:text-white'
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span
              className="absolute inset-y-2 left-0 w-[3px] rounded-r bg-teal-500"
              aria-hidden="true"
            />
          )}
          <span className="inline-flex w-5 shrink-0 items-center justify-center">
            <Icon
              name={item.icon}
              size={17}
              strokeWidth={isActive ? 2 : 1.75}
              className={isActive ? 'text-[#5fd1c7]' : 'text-slate-400'}
            />
          </span>
          <span className="truncate">{item.label}</span>
        </>
      )}
    </NavLink>
  );
}

export function Sidebar({ userRole, isOpen, onClose, onLogout }) {
  const visibleItems = NAV_ITEMS.filter((item) => !userRole || item.roles.includes(userRole));
  const primaryItems = visibleItems.filter((item) => !ADMIN_KEYS.has(item.key));
  const adminItems = visibleItems.filter((item) => ADMIN_KEYS.has(item.key));
  const showAdminSection = userRole === ROLES.ADMIN && adminItems.length > 0;

  const navContent = (
    <div className="flex min-h-full flex-col px-4 pb-4">
      <div className="hidden h-16 shrink-0 items-center gap-3 border-b border-white/10 px-1.5 lg:flex">
        <BrandMark size={28} />
        <div className="min-w-0">
          <span className="block truncate font-display text-[16px] font-bold tracking-[-0.02em] text-white">
            {APP_NAME}
          </span>
          <span className="block text-[11px] font-medium text-[#6ccbc2]">
            Keamanan Siber Lab
          </span>
        </div>
      </div>

      <nav aria-label="Navigasi utama" className="mt-4 space-y-1">
        {primaryItems.map((item) => (
          <NavItemLink key={item.key} item={item} onClose={onClose} />
        ))}
      </nav>

      {showAdminSection && (
        <div className="mt-6 space-y-1 border-t border-white/10 pt-5">
          <p className="px-3.5 pb-1.5 text-[11.5px] font-semibold text-slate-400">
            Administrasi
          </p>
          {adminItems.map((item) => (
            <NavItemLink key={item.key} item={item} onClose={onClose} />
          ))}
        </div>
      )}

      <div className="mt-auto space-y-3 pt-6">
        <div className="rounded-xl border border-teal-500/20 bg-navy-800/80 px-3.5 py-3 text-[11.5px] leading-relaxed text-slate-300">
          <div className="flex items-center gap-2 font-semibold text-white">
            <span className="h-2 w-2 shrink-0 rounded-[2px] bg-teal-500" aria-hidden="true" />
            <span>Lingkungan Uji Terisolasi</span>
          </div>
          <p className="mt-1 text-slate-400">
            Otorisasi diverifikasi backend per peran dan unit.
          </p>
        </div>

        {onLogout && (
          <button
            type="button"
            onClick={() => {
              onClose?.();
              onLogout();
            }}
            className="flex h-10 w-full items-center gap-3 rounded-[10px] border border-transparent px-3.5 text-[13.5px] font-semibold text-slate-300 transition-colors duration-150 hover:border-white/10 hover:bg-white/8 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/60"
          >
            <span className="inline-flex w-5 shrink-0 items-center justify-center">
              <Icon name="LogOut" size={17} strokeWidth={1.85} className="text-slate-400" />
            </span>
            <span>Keluar</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 overflow-y-auto border-r border-white/10 bg-[#091722] lg:block">
        {navContent}
      </aside>

      {isOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi"
        >
          <div
            className="fixed inset-0 bg-[#07121b]/70 backdrop-blur-[2px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[82vw] flex-col bg-[#091722] shadow-xl">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-4">
              <div className="flex items-center gap-2.5">
                <BrandMark size={26} />
                <span className="font-display text-[15px] font-bold tracking-[-0.02em] text-white">
                  {APP_NAME}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup menu navigasi"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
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
