import { DataOriginBadge } from '../atoms';

const VALUE_TONE_CLASSES = {
  teal: 'text-teal-600',
  critical: 'text-risk-critical',
  neutral: 'text-ink',
};

export function StatCard({ label, value, tone = 'teal', hint, origin }) {
  return (
    <div className="flex flex-col justify-between rounded-lg border border-line bg-surface-card p-5">
      <div className="flex items-start justify-between gap-2">
        <span className={`tabular-nums text-3xl font-semibold leading-none ${VALUE_TONE_CLASSES[tone]}`}>
          {value}
        </span>
        {origin && <DataOriginBadge origin={origin} />}
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-2">
        <span className="text-sm text-ink-secondary">{label}</span>
        {hint && <span className="text-xs text-ink-muted">{hint}</span>}
      </div>
    </div>
  );
}
