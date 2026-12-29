import { Link } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme';
import { formatNumber } from '../../utils/format';
import { Icon } from '../atoms';

function SpaceRadarArt({ isDark }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div
        className="absolute inset-0"
        style={{
          background: isDark
            ? 'radial-gradient(circle at 86% 78%, rgba(124, 110, 240, 0.25) 0%, rgba(40, 32, 92, 0.32) 44%, rgba(11, 17, 32, 0.96) 84%)'
            : 'radial-gradient(circle at 86% 78%, rgba(107, 92, 231, 0.14) 0%, rgba(167, 139, 250, 0.08) 45%, rgba(255, 255, 255, 0) 80%)',
        }}
      />
      <div
        className={isDark ? 'absolute inset-0 opacity-[0.07]' : 'absolute inset-0 opacity-[0.05]'}
        style={{
          backgroundImage: isDark
            ? 'linear-gradient(to right, rgba(224, 231, 255, 0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(224, 231, 255, 0.5) 1px, transparent 1px)'
            : 'linear-gradient(to right, rgba(107, 92, 231, 0.45) 1px, transparent 1px), linear-gradient(to bottom, rgba(107, 92, 231, 0.45) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <svg
        viewBox="0 0 360 280"
        fill="none"
        className="absolute -right-8 -bottom-8 h-[280px] w-[360px]"
      >
        <circle
          cx="268"
          cy="224"
          r="56"
          stroke={isDark ? '#a78bfa' : '#6b5ce7'}
          strokeOpacity={isDark ? '0.42' : '0.28'}
          strokeWidth="1.2"
        />
        <circle
          cx="268"
          cy="224"
          r="104"
          stroke={isDark ? '#8b7cf6' : '#7c6ef0'}
          strokeOpacity={isDark ? '0.35' : '0.22'}
          strokeWidth="1"
          strokeDasharray="4 6"
        />
        <circle
          cx="268"
          cy="224"
          r="154"
          stroke={isDark ? '#e0e7ff' : '#5848d6'}
          strokeOpacity={isDark ? '0.18' : '0.14'}
          strokeWidth="1"
        />
        <circle
          cx="268"
          cy="224"
          r="206"
          stroke={isDark ? '#a78bfa' : '#8b7cf6'}
          strokeOpacity={isDark ? '0.24' : '0.18'}
          strokeWidth="1"
        />
        <path
          d="M268 224L138 78"
          stroke={isDark ? '#c4b5fd' : '#6b5ce7'}
          strokeOpacity={isDark ? '0.45' : '0.3'}
          strokeWidth="1.25"
        />
        <circle cx="268" cy="224" r="4.5" fill={isDark ? '#c4b5fd' : '#6b5ce7'} />
        <circle cx="192" cy="138" r="3.5" fill={isDark ? '#a78bfa' : '#7c6ef0'} />
        <circle
          cx="142"
          cy="196"
          r="2.5"
          fill={isDark ? '#e0e7ff' : '#5848d6'}
          fillOpacity={isDark ? '0.6' : '0.4'}
        />
        <circle
          cx="218"
          cy="84"
          r="2"
          fill={isDark ? '#e0e7ff' : '#5848d6'}
          fillOpacity={isDark ? '0.5' : '0.35'}
        />
      </svg>
    </div>
  );
}

export function HeroBanner({ userName, data, delayMs = 200 }) {
  const { isDark } = useTheme();
  const displayName = userName?.trim() || 'Pengguna';
  const totalAssets = data?.kpis?.total_assets?.value;
  const onlineCount = data?.kpis?.online_services?.value;
  const totalServices = data?.kpis?.online_services?.total;
  const highRisk = data?.kpis?.high_or_critical_risk?.value;

  return (
    <section
      className="animate-enter relative flex h-full min-h-[256px] flex-col justify-between overflow-hidden rounded-2xl border border-line bg-surface-card p-6 text-ink shadow-[var(--shadow-card)] dark:border-navy-800 dark:bg-[#0f172a] dark:text-white dark:shadow-[0_1px_2px_rgba(15,23,42,0.08),0_16px_36px_-16px_rgba(2,6,23,0.5)] sm:p-7"
      style={{ '--enter-delay': `${delayMs}ms` }}
    >
      <SpaceRadarArt isDark={isDark} />

      <div className="relative z-10 max-w-md space-y-3">
        <p className="text-[11.5px] font-semibold uppercase tracking-wider text-teal-600 dark:text-[#a78bfa]">
          Pemantauan Laboratorium
        </p>
        <h2 className="text-[26px] font-bold leading-[1.18] tracking-[-0.025em] text-ink dark:text-white sm:text-[28px]">
          {displayName}
        </h2>
        <p className="max-w-[44ch] text-[13.5px] leading-[1.6] text-ink-secondary dark:text-slate-300">
          {data ? (
            <>
              <span className="tabular-nums font-bold text-ink dark:text-white">
                {formatNumber(totalAssets)}
              </span>{' '}
              aset terdaftar sedang dipantau.{' '}
              <span className="tabular-nums font-bold text-ink dark:text-white">
                {formatNumber(onlineCount)} dari {formatNumber(totalServices)}
              </span>{' '}
              layanan target online dan{' '}
              <span className="tabular-nums font-bold text-ink dark:text-white">
                {formatNumber(highRisk)}
              </span>{' '}
              aset berada pada risiko tinggi/kritis.
            </>
          ) : (
            'Ringkasan aset digital, status layanan target, dan distribusi risiko keamanan siber.'
          )}
        </p>
      </div>

      <div className="relative z-10 mt-6 flex flex-wrap items-center gap-4">
        <Link
          to="/assets"
          className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-teal-600 px-4 text-[13px] font-semibold text-white transition-colors duration-150 hover:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/50 dark:bg-teal-600 dark:hover:bg-teal-500"
        >
          <span>Kelola Aset Digital</span>
          <Icon name="ArrowUpRight" size={15} />
        </Link>
        <Link
          to="/risks"
          className="inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-line bg-surface-elevated px-3.5 text-[13px] font-semibold text-ink-secondary transition-colors duration-150 hover:border-teal-500/40 hover:bg-teal-50 hover:text-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/40 dark:border-white/15 dark:bg-white/6 dark:text-slate-200 dark:hover:border-white/25 dark:hover:bg-white/12 dark:hover:text-white"
        >
          <span>Tinjau Risiko</span>
          <Icon name="ChevronRight" size={15} />
        </Link>
      </div>
    </section>
  );
}
