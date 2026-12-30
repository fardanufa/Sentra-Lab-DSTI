import { useTheme } from '../../hooks/useTheme';
import { APP_NAME } from '../../utils/constants';
import { BrandMark, Icon } from '../atoms';
import { AuthRadarCanvas } from './AuthRadarCanvas';

export function AuthLayout({ children }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <div
      className="relative flex min-h-dvh w-full flex-col items-center justify-center overflow-hidden px-4 py-10 text-ink transition-colors duration-200 sm:px-6"
      style={{ background: 'var(--auth-bg)' }}
    >
      {/* Interactive perspective radar water pool + randomized falling code + impact ripples */}
      <AuthRadarCanvas isDark={isDark} />

      {/* Soft ambient horizon shimmer behind the radar rim */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-[16%] h-32 opacity-40 blur-3xl"
        style={{ background: 'var(--auth-horizon-glow)' }}
        aria-hidden="true"
      />

      {/* Top-right icon-only theme switcher */}
      <div className="absolute top-5 right-5 z-20 sm:top-6 sm:right-6">
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
          title={isDark ? 'Mode terang' : 'Mode gelap'}
          className="touch-target inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface-card/80 text-ink-secondary backdrop-blur-md transition-colors hover:border-brand-500/45 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 dark:border-white/12 dark:bg-white/6 dark:text-ink-secondary dark:hover:border-brand-400/50 dark:hover:bg-white/12 dark:hover:text-white"
        >
          <Icon name={isDark ? 'Sun' : 'Moon'} size={17} strokeWidth={1.85} />
        </button>
      </div>

      {/* Soft ambient shadow cushion right behind the login card */}
      <div
        className="pointer-events-none relative z-10 flex w-full max-w-[410px] items-center justify-center"
      >
        <div
          className="absolute -inset-6 rounded-[2rem] opacity-40 blur-3xl dark:opacity-65"
          style={{
            background: isDark
              ? 'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.9) 0%, rgba(107, 92, 231, 0.16) 55%, transparent 78%)'
              : 'radial-gradient(ellipse at center, rgba(42, 34, 80, 0.28) 0%, rgba(91, 75, 213, 0.14) 55%, transparent 78%)',
          }}
          aria-hidden="true"
        />

        {/* Centered Minimalist Auth Card */}
        <main
          className="pointer-events-auto animate-enter relative w-full rounded-2xl border p-7 backdrop-blur-md sm:p-8"
          style={{
            backgroundColor: 'var(--auth-card-bg)',
            borderColor: 'var(--auth-card-border)',
            boxShadow: 'var(--auth-card-shadow)',
          }}
        >
          <div className="mb-6 flex flex-col items-center text-center">
            <div className="flex items-center gap-3">
              <BrandMark size={38} />
              <div className="text-left">
                <h1 className="font-display text-[22px] font-extrabold leading-none tracking-[-0.025em] text-ink dark:text-white">
                  {APP_NAME}
                </h1>
                <p className="mt-1 text-[11.5px] font-medium leading-tight text-ink-muted">
                  Manajemen Aset &amp; Risiko Siber
                </p>
              </div>
            </div>
          </div>

          {children}

          <div className="mt-6 flex items-center justify-center gap-1.5 border-t border-line-subtle pt-4 text-[11.5px] font-medium text-ink-muted">
            <Icon name="Lock" size={12.5} className="shrink-0 opacity-80" />
            <span>Lingkungan laboratorium terisolasi</span>
          </div>
        </main>
      </div>
    </div>
  );
}
