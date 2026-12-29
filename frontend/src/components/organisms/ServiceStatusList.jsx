import { DataOriginBadge } from '../atoms';
import { ServiceStatusRow } from '../molecules';

export function ServiceStatusList({ items = [], origin }) {
  return (
    <section className="rounded-lg border border-line bg-surface-card p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-ink">Status layanan target</h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            Hasil health check berkala (interval 30 detik, timeout 5 detik)
          </p>
        </div>
        {origin && <DataOriginBadge origin={origin} />}
      </div>

      {items.length === 0 ? (
        <p className="py-6 text-center text-sm text-ink-muted">
          Belum ada data status layanan yang tersedia.
        </p>
      ) : (
        <div className="divide-y divide-line">
          {items.map((service) => (
            <ServiceStatusRow
              key={service.id}
              hostname={service.hostname}
              unitName={service.unit_name}
              agentName={service.agent_name}
              status={service.status}
              responseMs={service.response_ms}
            />
          ))}
        </div>
      )}
    </section>
  );
}
