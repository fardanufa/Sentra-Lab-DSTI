import { Link } from 'react-router-dom';
import { formatNumber } from '../../utils/format';
import { Icon } from '../atoms';

function SpaceRadarArt() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 86% 78%, rgba(20, 147, 138, 0.28) 0%, rgba(17, 36, 50, 0.45) 45%, rgba(7, 18, 27, 0.96) 85%)',
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(220, 227, 231, 0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(220, 227, 231, 0.5) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />
      <svg
        viewBox="0 0 360 280"
        fill="none"
        className="absolute -right-8 -bottom-8 h-[280px] w-[360px]"
      >
        <circle cx="268" cy="224" r="56" stroke="#14938a" strokeOpacity="0.45" strokeWidth="1.2" />
        <circle
          cx="268"
          cy="224"
          r="104"
          stroke="#14938a"
          strokeOpacity="0.35"
          strokeWidth="1"
          strokeDasharray="4 6"
        />
        <circle cx="268" cy="224" r="154" stroke="#dce3e7" strokeOpacity="0.18" strokeWidth="1" />
        <circle cx="268" cy="224" r="206" stroke="#14938a" strokeOpacity="0.25" strokeWidth="1" />
        <path d="M268 224L138 78" stroke="#5fd1c7" strokeOpacity="0.45" strokeWidth="1.25" />
        <circle cx="268" cy="224" r="4.5" fill="#5fd1c7" />
        <circle cx="192" cy="138" r="3.5" fill="#5fd1c7" />
        <circle cx="142" cy="196" r="2.5" fill="#dce3e7" fillOpacity="0.6" />
        <circle cx="218" cy="84" r="2" fill="#dce3e7" fillOpacity="0.5" />
      </svg>
    </div>
  );
}

export function HeroBanner({ userName, data, delayMs = 200 }) {
  const displayName = userName?.trim() || 'Pengguna';
  const totalAssets = data?.kpis?.total_assets?.value;
  const onlineCount = data?.kpis?.online_services?.value;
  const totalServices = data?.kpis?.online_services?.total;
  const highRisk = data?.kpis?.high_or_critical_risk?.value;

  return (
    <section
      className="animate-enter relative flex h-full min-h-[256px] flex-col justify-between overflow-hidden rounded-2xl border border-navy-800 bg-[#08141e] p-6 text-white shadow-[0_1px_2px_rgba(17,36,50,0.08),0_16px_36px_-16px_rgba(7,18,27,0.45)] sm:p-7"
      style={{ '--enter-delay': `${delayMs}ms` }}
    >
      <SpaceRadarArt />

      <div className="relative z-10 max-w-md space-y-3">
        <span className="inline-flex w-fit items-center gap-2 rounded-[6px] border border-teal-500/35 bg-teal-500/15 px-2.5 py-1 text-[11.5px] font-semibold leading-none text-[#7be0d7]">
          <span className="h-1.5 w-1.5 shrink-0 rounded-[2px] bg-[#5fd1c7]" aria-hidden="true" />
          <span>Pemantauan Laboratorium</span>
        </span>
        <h2 className="text-[26px] font-bold leading-[1.18] tracking-[-0.025em] text-white sm:text-[28px]">
          {displayName}
        </h2>
        <p className="max-w-[44ch] text-[13.5px] leading-[1.6] text-slate-300">
          {data ? (
            <>
              <span className="tabular-nums font-bold text-white">
                {formatNumber(totalAssets)}
              </span>{' '}
              aset terdaftar sedang dipantau.{' '}
              <span className="tabular-nums font-bold text-white">
                {formatNumber(onlineCount)} dari {formatNumber(totalServices)}
              </span>{' '}
              layanan target online dan{' '}
              <span className="tabular-nums font-bold text-white">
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
          className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-teal-600 px-4 text-[13px] font-semibold text-white transition-colors duration-150 hover:bg-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/60"
        >
          <span>Kelola Aset Digital</span>
          <Icon name="ArrowUpRight" size={15} />
        </Link>
        <Link
          to="/risks"
          className="inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-white/15 bg-white/6 px-3.5 text-[13px] font-semibold text-slate-200 transition-colors duration-150 hover:border-white/25 hover:bg-white/12 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/60"
        >
          <span>Tinjau Risiko</span>
          <Icon name="ChevronRight" size={15} />
        </Link>
      </div>
    </section>
  );
}
