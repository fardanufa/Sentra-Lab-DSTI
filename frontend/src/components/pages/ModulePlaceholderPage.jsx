import { Badge } from '../atoms';

export function ModulePlaceholderPage({ title, taskId, schedule, description, plannedItems = [] }) {
  return (
    <div className="space-y-5">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold text-ink">{title}</h1>
          {taskId && <Badge tone="neutral">{taskId}</Badge>}
          {schedule && <Badge tone="blue">{schedule}</Badge>}
        </div>
        <p className="mt-1.5 text-sm text-ink-secondary">{description}</p>
      </div>

      <section className="rounded-lg border border-line bg-surface-card p-6">
        <h2 className="text-sm font-semibold text-ink">Rencana cakupan halaman</h2>
        <p className="mt-1 text-xs text-ink-muted">
          Halaman ini disiapkan pada kerangka routing Tahap 4 (T4-01) dan akan dihubungkan ke API
          pada sprint berikutnya.
        </p>

        {plannedItems.length > 0 && (
          <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-ink-secondary">
            {plannedItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
