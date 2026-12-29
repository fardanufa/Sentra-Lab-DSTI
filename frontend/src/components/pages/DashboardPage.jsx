import { useDashboard } from '../../hooks/useDashboard';
import { DATA_ORIGINS } from '../../utils/constants';
import { formatDateTime, formatNumber } from '../../utils/format';
import { Badge, Button, DataOriginBadge, Icon, Spinner } from '../atoms';
import { StatCard } from '../molecules';
import { RiskDistribution, ServiceStatusList, TrafficChart } from '../organisms';

export function DashboardPage() {
  const { data, loading, error, reload } = useDashboard();

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-ink">Ringkasan aset digital</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Sumber: {data?.source_label || 'laboratorium'} |{' '}
            {data ? `${formatNumber(data.monitored_services)} layanan dipantau` : 'memuat layanan'}
            {data?.updated_at && (
              <span className="text-ink-muted"> · Diperbarui {formatDateTime(data.updated_at)}</span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {data?.is_mock && <Badge tone="amber">Data Mock</Badge>}
          <Button variant="secondary" size="sm" onClick={reload} disabled={loading}>
            <Icon name="RefreshCw" size={14} className={loading ? 'animate-spin' : ''} />
            Muat ulang
          </Button>
        </div>
      </div>

      {loading && !data && (
        <div className="flex items-center justify-center gap-2.5 rounded-lg border border-line bg-surface-card py-16 text-sm text-ink-secondary">
          <Spinner />
          Memuat ringkasan aset dan status layanan...
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-3 rounded-lg border border-[#e9c8c8] bg-risk-critical-bg p-4 text-sm text-risk-critical sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-2">
            <Icon name="AlertCircle" size={16} className="shrink-0" />
            <span>{error}</span>
          </div>
          <Button variant="secondary" size="sm" onClick={reload}>
            Coba lagi
          </Button>
        </div>
      )}

      {data && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              label="Aset terdaftar"
              value={formatNumber(data.kpis?.total_assets?.value)}
              tone="teal"
              origin={data.kpis?.total_assets?.data_origin}
            />
            <StatCard
              label="Layanan online"
              value={formatNumber(data.kpis?.online_services?.value)}
              tone="teal"
              hint={`dari ${formatNumber(data.kpis?.online_services?.total)}`}
              origin={data.kpis?.online_services?.data_origin}
            />
            <StatCard
              label="Risiko tinggi/kritis"
              value={formatNumber(data.kpis?.high_or_critical_risk?.value)}
              tone="critical"
              origin={data.kpis?.high_or_critical_risk?.data_origin}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
            <TrafficChart
              series={data.hourly_traffic?.series}
              origin={data.hourly_traffic?.data_origin}
            />
            <RiskDistribution
              items={data.risk_distribution?.items}
              origin={data.risk_distribution?.data_origin}
            />
          </div>

          <ServiceStatusList items={data.services?.items} origin={data.services?.data_origin} />

          <footer className="flex flex-wrap items-center gap-2 pt-1 text-xs text-ink-muted">
            <span>Legenda asal data:</span>
            <DataOriginBadge origin={DATA_ORIGINS.OBSERVED_LAB} />
            <DataOriginBadge origin={DATA_ORIGINS.SYNTHETIC} />
            <DataOriginBadge origin={DATA_ORIGINS.DERIVED_LAB} />
          </footer>
        </>
      )}
    </div>
  );
}
