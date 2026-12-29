import { formatLatency } from '../../utils/format';

export function ServiceStatusRow({ hostname, unitName, agentName, status, responseMs }) {
  const isOnline = status === 'online';
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-4 py-2.5 text-sm">
      <div className="min-w-0">
        <p className="truncate font-mono text-[13px] font-medium text-ink">{hostname}</p>
        <p className="truncate text-xs text-ink-muted">
          {unitName} · {agentName}
        </p>
      </div>
      <span
        className={`text-xs font-semibold tracking-wide ${
          isOnline ? 'text-teal-600' : 'text-risk-critical'
        }`}
      >
        {isOnline ? 'ONLINE' : 'OFFLINE'}
      </span>
      <span className="tabular-nums w-16 text-right font-mono text-xs text-ink-secondary">
        {isOnline ? formatLatency(responseMs) : '-'}
      </span>
    </div>
  );
}
