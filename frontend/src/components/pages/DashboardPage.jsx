import { useAuth } from '../../hooks/useAuth';
import { useDashboard } from '../../hooks/useDashboard';
import { DATA_ORIGINS } from '../../utils/constants';
import { formatDateTime, formatNumber } from '../../utils/format';
import { Badge, Button, DataOriginBadge, Icon, Spinner } from '../atoms';
import { StatCard } from '../molecules';
import {
  AvailabilityGauge,
  HeroBanner,
  RiskDistribution,
  ServiceStatusList,
  TrafficBarPanel,
  TrafficChart,
} from '../organisms';

export function DashboardPage() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useDashboard();

  const trafficSeries = data?.hourly_traffic?.series ?? [];
  const totalRequests = trafficSeries.reduce(
    (sum, item) => sum + (Number(item.requests) || 0),
    0
  );
  const peakRequests = trafficSeries.reduce(
    (max, item) => Math.max(max, Number(item.requests) || 0),
    0
  );
  const trafficValues = trafficSeries.map((item) => Number(item.requests) || 0);

  const servicesList = data?.services?.items ?? [];
  const onlineServicesCount = data?.kpis?.online_services?.value;
  const totalServicesCount = data?.kpis?.online_services?.total;
  const onlinePct =
    totalServicesCount > 0 && onlineServicesCount != null
      ? Math.round((onlineServicesCount / totalServicesCount) * 100)
      : null;

  const riskItems = data?.risk_distribution?.items ?? [];
  const criticalCount = Number(riskItems.find((r) => r.level === 'critical')?.count ?? 0);
  const highCount = Number(riskItems.find((r) => r.level === 'high')?.count ?? 0);
  const riskDelta =
    criticalCount > 0 || highCount > 0
      ? `${formatNumber(criticalCount)} kritis · ${formatNumber(highCount)} tinggi`
      : undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className="text-[24px] font-bold leading-tight tracking-[-0.025em] text-ink">
            Ringkasan Pemantauan
          </h1>
          {data?.updated_at && (
            <span className="text-[12.5px] font-medium text-ink-muted">
              Diperbarui {formatDateTime(data.updated_at)}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {data?.is_mock && (
            <Badge tone="amber" showDot>
              Data simulasi
            </Badge>
          )}
          <Button variant="secondary" size="sm" onClick={reload} disabled={loading}>
            <Icon name="RefreshCw" size={14} className={loading ? 'animate-spin' : ''} />
            Muat ulang
          </Button>
        </div>
      </div>

      {loading && !data && (
        <div className="surface-card flex items-center justify-center gap-3 py-24 text-sm font-medium text-ink-secondary">
          <Spinner />
          Memuat ringkasan aset dan status layanan...
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-risk-critical-border bg-risk-critical-bg p-5 text-sm font-medium text-risk-critical-ink sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-2.5">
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
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total aset terdaftar"
              value={formatNumber(data.kpis?.total_assets?.value)}
              unit="aset"
              delta={
                servicesList.length > 0
                  ? `${formatNumber(servicesList.length)} target`
                  : undefined
              }
              icon="Globe"
              tone="indigo"
              chartType="line-dots"
              origin={data.kpis?.total_assets?.data_origin}
              delayMs={40}
            />
            <StatCard
              label="Layanan target online"
              value={formatNumber(onlineServicesCount)}
              unit={
                totalServicesCount != null
                  ? `/ ${formatNumber(totalServicesCount)}`
                  : undefined
              }
              delta={onlinePct != null ? `${onlinePct}% aktif` : undefined}
              icon="Server"
              tone="blue"
              chartType="smooth-dots"
              origin={data.kpis?.online_services?.data_origin}
              delayMs={90}
            />
            <StatCard
              label="Total permintaan HTTP"
              value={formatNumber(totalRequests)}
              unit="req"
              delta={peakRequests > 0 ? `puncak ${formatNumber(peakRequests)}` : undefined}
              icon="Activity"
              tone="amber"
              chartType="area"
              series={trafficValues}
              origin={data.hourly_traffic?.data_origin}
              delayMs={140}
            />
            <StatCard
              label="Risiko tinggi / kritis"
              value={formatNumber(data.kpis?.high_or_critical_risk?.value)}
              unit="aset"
              delta={riskDelta}
              icon="ShieldAlert"
              tone="coral"
              chartType="bars"
              origin={data.kpis?.high_or_critical_risk?.data_origin}
              delayMs={190}
            />
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-12">
            <div className="md:col-span-2 xl:col-span-5">
              <HeroBanner userName={user?.name} data={data} delayMs={200} />
            </div>

            <div className="xl:col-span-3">
              <AvailabilityGauge
                services={data.services?.items}
                origin={data.services?.data_origin}
                delayMs={250}
              />
            </div>

            <div className="xl:col-span-4">
              <RiskDistribution
                items={data.risk_distribution?.items}
                origin={data.risk_distribution?.data_origin}
                delayMs={300}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
            <div className="xl:col-span-7">
              <TrafficChart
                series={trafficSeries}
                origin={data.hourly_traffic?.data_origin}
                delayMs={340}
              />
            </div>

            <div className="xl:col-span-5">
              <TrafficBarPanel series={trafficSeries} delayMs={390} />
            </div>
          </div>

          <ServiceStatusList
            items={data.services?.items}
            origin={data.services?.data_origin}
            delayMs={430}
          />

          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-line-subtle pt-5 text-xs text-ink-muted">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="mr-1 font-semibold text-ink-secondary">Klasifikasi sumber data</span>
              <DataOriginBadge origin={DATA_ORIGINS.OBSERVED_LAB} showCode />
              <DataOriginBadge origin={DATA_ORIGINS.SYNTHETIC} showCode />
              <DataOriginBadge origin={DATA_ORIGINS.DERIVED_LAB} showCode />
            </div>
            <span className="rounded-[6px] border border-line bg-surface-card px-3 py-1.5 font-mono text-[11px] font-semibold text-ink-secondary">
              R = 100 × (0,50V + 0,30K + 0,20U)
            </span>
          </footer>
        </>
      )}
    </div>
  );
}
