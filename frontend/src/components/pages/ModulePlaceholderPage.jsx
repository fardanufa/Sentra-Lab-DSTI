import { Link } from 'react-router-dom';
import { DATA_ORIGINS } from '../../utils/constants';
import { Badge, DataOriginBadge, Icon } from '../atoms';

export function ModulePlaceholderPage({
  title,
  icon = 'Globe',
  taskId,
  schedule,
  description,
  origin = DATA_ORIGINS.OBSERVED_LAB,
  plannedItems = [],
}) {
  return (
    <div className="animate-enter space-y-6">
      {/* Space-Navy Radar Module Header */}
      <section className="relative overflow-hidden rounded-2xl border border-navy-800 bg-[#08141e] p-6 text-white shadow-[0_1px_2px_rgba(17,36,50,0.08),0_16px_36px_-16px_rgba(7,18,27,0.45)] sm:p-7">
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 88% 25%, rgba(20, 147, 138, 0.25) 0%, rgba(17, 36, 50, 0.4) 44%, rgba(7, 18, 27, 0.96) 82%)',
          }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(220, 227, 231, 0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(220, 227, 231, 0.5) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
          aria-hidden="true"
        />
        <svg
          viewBox="0 0 320 220"
          fill="none"
          className="pointer-events-none absolute -right-6 -bottom-10 h-[220px] w-[320px]"
          aria-hidden="true"
        >
          <circle cx="240" cy="170" r="56" stroke="#14938a" strokeOpacity="0.4" strokeWidth="1.2" />
          <circle
            cx="240"
            cy="170"
            r="102"
            stroke="#14938a"
            strokeOpacity="0.3"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
          <circle cx="240" cy="170" r="148" stroke="#dce3e7" strokeOpacity="0.16" strokeWidth="1" />
          <circle cx="240" cy="170" r="4" fill="#5fd1c7" />
        </svg>

        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-[6px] border border-teal-500/35 bg-teal-500/15 px-2.5 py-1 text-[11.5px] font-semibold leading-none text-[#7be0d7]">
                <Icon name={icon} size={13} strokeWidth={2} />
                <span>Modul SENTRA LAB</span>
              </span>
              {(taskId || schedule) && (
                <span className="rounded-[6px] border border-white/15 bg-white/8 px-2.5 py-1 text-[11.5px] font-semibold leading-none text-slate-200">
                  {[taskId, schedule].filter(Boolean).join(' · ')}
                </span>
              )}
            </div>

            <h1 className="text-[28px] font-bold leading-tight tracking-[-0.025em] text-white">
              {title}
            </h1>
            <p className="max-w-2xl text-[14px] leading-[1.6] text-slate-300">{description}</p>
          </div>

          <Link
            to="/"
            className="inline-flex h-10 w-fit shrink-0 items-center gap-2 rounded-[10px] bg-teal-600 px-4 text-[13px] font-semibold leading-none text-white transition-colors hover:bg-teal-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/60"
          >
            <Icon name="ChevronLeft" size={15} />
            <span>Kembali ke Dashboard</span>
          </Link>
        </div>
      </section>

      {/* Structured 2-column Bento Content */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <section className="surface-card p-6 lg:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-teal-700 bg-teal-600 text-white">
                <Icon name={icon} size={18} strokeWidth={1.9} />
              </span>
              <div>
                <h2 className="text-[16px] font-bold tracking-[-0.015em] text-ink">
                  Rencana cakupan halaman
                </h2>
                <p className="mt-0.5 text-[12.5px] font-medium text-ink-muted">
                  Kerangka routing aktif dan siap dihubungkan ke endpoint backend
                </p>
              </div>
            </div>

            <Badge tone="teal" showDot>
              Routing aktif
            </Badge>
          </div>

          {plannedItems.length > 0 && (
            <ul className="mt-6 space-y-2.5">
              {plannedItems.map((item, idx) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-xl border border-line-subtle bg-surface-elevated px-4 py-3.5 text-[13.5px] font-medium leading-snug text-ink"
                >
                  <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[6px] border border-risk-low-border bg-risk-low-bg text-[11.5px] font-bold text-risk-low-ink">
                    {idx + 1}
                  </span>
                  <span className="pt-0.5">{item}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="surface-card flex flex-col justify-between p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-bold tracking-[-0.015em] text-ink">
                Tata letak &amp; integrasi data
              </h2>
              <DataOriginBadge origin={origin} showCode />
            </div>
            <p className="mt-1 text-[12.5px] font-medium text-ink-muted">
              Standar tampilan komponen dan pelacakan asal data modul ini
            </p>

            <div className="mt-5 space-y-3">
              <div className="rounded-xl border border-line bg-surface-elevated p-4">
                <p className="text-[12px] font-bold text-ink">Kontrol akses peran</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-ink-secondary">
                  Visibilitas menu dan aksi tulis dikendalikan melalui RBAC backend per unit kerja.
                </p>
              </div>
              <div className="rounded-xl border border-risk-medium-border bg-risk-medium-bg/70 p-4">
                <p className="text-[12px] font-bold text-risk-medium-ink">Pelabelan data lab</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-ink-secondary">
                  Setiap data yang dimuat akan ditandai sesuai sumbernya agar tidak tertukar dengan lingkungan produksi.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-line-subtle pt-4">
            <DataOriginBadge origin={DATA_ORIGINS.OBSERVED_LAB} />
            <DataOriginBadge origin={DATA_ORIGINS.SYNTHETIC} />
            <DataOriginBadge origin={DATA_ORIGINS.DERIVED_LAB} />
          </div>
        </section>
      </div>
    </div>
  );
}
