import { RISK_LEVELS, RISK_ORDER } from '../../utils/risk';
import { DataOriginBadge } from '../atoms';

export function RiskDistribution({ items = [], origin }) {
  const countByLevel = items.reduce((acc, item) => {
    acc[item.level] = Number(item.count) || 0;
    return acc;
  }, {});

  const maxCount = Math.max(1, ...RISK_ORDER.map((level) => countByLevel[level] || 0));

  return (
    <section className="flex flex-col rounded-lg border border-line bg-surface-card p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-ink">Distribusi risiko</h2>
          <p className="mt-0.5 text-xs text-ink-muted">R = 100 × (0,50V + 0,30K + 0,20U)</p>
        </div>
        {origin && <DataOriginBadge origin={origin} />}
      </div>

      <div className="flex flex-1 flex-col justify-center space-y-4">
        {RISK_ORDER.map((level) => {
          const meta = RISK_LEVELS[level];
          const count = countByLevel[level] || 0;
          const widthPct = count > 0 ? Math.max(12, Math.round((count / maxCount) * 100)) : 0;

          return (
            <div key={level} className="grid grid-cols-[68px_minmax(0,1fr)_28px] items-center gap-3">
              <span className="text-xs font-medium text-ink-secondary">{meta.label}</span>
              <div className="h-2.5 overflow-hidden rounded-full bg-surface-muted">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${widthPct}%`, backgroundColor: meta.color }}
                />
              </div>
              <span className="tabular-nums text-right text-sm font-semibold text-ink">{count}</span>
            </div>
          );
        })}
      </div>

      <p className="mt-5 border-t border-line pt-3 text-[11px] text-ink-muted">
        Bobot awal demonstrasi laboratorium; bukan penilaian risiko produksi.
      </p>
    </section>
  );
}
