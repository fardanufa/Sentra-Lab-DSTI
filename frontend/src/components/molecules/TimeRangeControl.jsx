import { TIME_RANGES } from '../../utils/timeRange';

export function TimeRangeControl({
  value,
  onChange,
  autoRefresh,
  onToggleAutoRefresh,
  disabled = false,
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div
        role="group"
        aria-label="Rentang waktu pemantauan"
        className="inline-flex items-center rounded-lg border border-line bg-surface-card p-0.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
      >
        {TIME_RANGES.map((range) => {
          const active = Number(value) === range.hours;
          return (
            <button
              key={range.key}
              type="button"
              disabled={disabled}
              aria-pressed={active}
              aria-label={`Tampilkan data ${range.label} terakhir`}
              title={`${range.label} terakhir`}
              onClick={() => onChange(range.hours)}
              className={`h-8 rounded-md px-2.5 text-[12px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 disabled:opacity-50 ${
                active
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'text-ink-secondary hover:bg-surface-elevated hover:text-ink'
              }`}
            >
              {range.shortLabel}
            </button>
          );
        })}
      </div>

      {typeof onToggleAutoRefresh === 'function' && (
        <button
          type="button"
          aria-pressed={Boolean(autoRefresh)}
          onClick={onToggleAutoRefresh}
          title={
            autoRefresh
              ? 'Pembaruan otomatis aktif (setiap 15 detik). Klik untuk menjeda.'
              : 'Pembaruan otomatis dijeda. Klik untuk mengaktifkan.'
          }
          className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 ${
            autoRefresh
              ? 'border-brand-500/35 bg-brand-50 text-brand-700 dark:border-brand-400/40 dark:bg-brand-500/15 dark:text-brand-300'
              : 'border-line bg-surface-card text-ink-muted hover:border-line-strong hover:text-ink'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${
              autoRefresh ? 'bg-status-online' : 'bg-ink-muted/50'
            }`}
            aria-hidden="true"
          />
          <span>{autoRefresh ? 'Live' : 'Jeda'}</span>
        </button>
      )}
    </div>
  );
}
