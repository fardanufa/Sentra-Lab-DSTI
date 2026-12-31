import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getUptimeSummary, listLogs } from '../../services/moduleServices';
import { formatDateTime, formatLatency } from '../../utils/format';
import { AUTO_REFRESH_MS, getTimeRangeBounds, getTimeRangeLabel } from '../../utils/timeRange';
import { Button, Card, CardContent, Icon, Spinner, StatusDot } from '../atoms';
import { PageHeader, Pagination, SearchBar, TimeRangeControl } from '../molecules';

const PAGE_LIMIT = 20;

function getHttpTone(status) {
  if (status >= 500) return 'red';
  if (status >= 400) return 'amber';
  if (status > 0) return 'teal';
  return 'neutral';
}

function formatHttpLabel(status) {
  return status > 0 ? `HTTP ${status}` : '—';
}

export function LogsPage() {
  const [windowHours, setWindowHours] = useState(24);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const hasLogsRef = useRef(false);
  const hasUptimeRef = useRef(false);

  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_LIMIT, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [uptimeSummary, setUptimeSummary] = useState(null);
  const [uptimeLoading, setUptimeLoading] = useState(true);
  const [uptimeError, setUptimeError] = useState('');

  const windowLabel = getTimeRangeLabel(windowHours);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadData = useCallback(
    async ({ silent = false } = {}) => {
      if (silent && hasLogsRef.current) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError('');
      try {
        const { from, to } = getTimeRangeBounds(windowHours);
        const res = await listLogs({
          page,
          limit: PAGE_LIMIT,
          source: sourceFilter || undefined,
          search: debouncedSearch,
          from,
          to,
        });
        hasLogsRef.current = true;
        setLogs(res.data || []);
        setPagination(res.pagination || { page, limit: PAGE_LIMIT, total: 0, totalPages: 1 });
        setLastUpdated(new Date().toISOString());
      } catch (err) {
        setError(err.message || 'Gagal memuat event log.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, sourceFilter, debouncedSearch, windowHours]
  );

  const loadUptime = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent || !hasUptimeRef.current) {
        setUptimeLoading(true);
      }
      setUptimeError('');
      try {
        const res = await getUptimeSummary({ page: 1, limit: 20, hours: windowHours });
        hasUptimeRef.current = true;
        setUptimeSummary(res.summary || null);
      } catch (err) {
        setUptimeError(err.message || 'Gagal memuat ringkasan uptime.');
      } finally {
        setUptimeLoading(false);
      }
    },
    [windowHours]
  );

  useEffect(() => {
    loadData({ silent: hasLogsRef.current });
  }, [loadData]);

  useEffect(() => {
    loadUptime({ silent: hasUptimeRef.current });
  }, [loadUptime]);

  useEffect(() => {
    if (!autoRefresh) return undefined;

    const tick = () => {
      if (document.visibilityState === 'visible') {
        loadData({ silent: true });
        loadUptime({ silent: true });
      }
    };

    const timer = window.setInterval(tick, AUTO_REFRESH_MS);
    document.addEventListener('visibilitychange', tick);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [autoRefresh, loadData, loadUptime]);

  function handleReload() {
    loadData({ silent: false });
    loadUptime({ silent: false });
  }

  function handleRangeChange(hours) {
    setWindowHours(hours);
    setPage(1);
  }

  const filtered = logs;

  const stats = useMemo(() => {
    const pageTotal = logs.length;
    const total = pagination.total || pageTotal;
    const okCount = logs.filter((l) => l.status >= 200 && l.status < 400).length;
    const errCount = logs.filter((l) => l.status >= 400).length;
    const timedLogs = logs.filter((l) => typeof l.request_time === 'number' && l.request_time > 0);
    const avgMs = timedLogs.length
      ? Math.round((timedLogs.reduce((acc, l) => acc + l.request_time * 1000, 0) / timedLogs.length) * 10) / 10
      : 0;
    return [
      { label: 'Total event tercatat', value: total, icon: 'Activity' },
      { label: 'Respons normal (2xx/3xx)', value: okCount, icon: 'CheckCircle2' },
      { label: 'Respons galat (4xx/5xx)', value: errCount, icon: 'AlertCircle' },
      { label: 'Rata-rata waktu respons', value: timedLogs.length ? `${avgMs} ms` : '—', icon: 'Clock' },
    ];
  }, [logs, pagination.total]);

  const overallUptime = uptimeSummary?.overall;
  const monitoredAssets = useMemo(
    () => (uptimeSummary?.assets || []).filter((item) => item.total_checks > 0),
    [uptimeSummary]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Log & Uptime"
        description={
          lastUpdated
            ? `Rentang ${windowLabel} · Diperbarui ${formatDateTime(lastUpdated)}${autoRefresh ? ' · Live 15 dtk' : ''}`
            : `Event terstruktur Nginx dari collector laboratorium dan hasil pemantauan (${windowLabel}).`
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <TimeRangeControl
              value={windowHours}
              onChange={handleRangeChange}
              autoRefresh={autoRefresh}
              onToggleAutoRefresh={() => setAutoRefresh((v) => !v)}
            />
            <Button variant="secondary" size="sm" onClick={handleReload} disabled={loading || refreshing}>
              <Icon
                name="RefreshCw"
                size={14}
                className={loading || refreshing ? 'animate-spin' : ''}
              />
              Muat ulang
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <Card key={item.label}>
            <CardContent className="flex items-center gap-3.5 pt-5">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-surface-elevated text-brand-600 dark:text-brand-400">
                <Icon name={item.icon} size={18} strokeWidth={1.8} />
              </span>
              <div className="min-w-0">
                <p className="text-[12px] font-medium leading-snug text-ink-muted">{item.label}</p>
                <p className="tabular-nums mt-0.5 whitespace-nowrap text-[22px] font-bold leading-tight text-ink">
                  {item.value}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-2 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[15.5px] font-bold text-ink">Ringkasan uptime ({windowLabel})</h2>
            <p className="mt-0.5 text-[12.5px] text-ink-muted">
              Hasil agregasi health check scheduler per aset terpantau.
            </p>
          </div>
          {overallUptime && overallUptime.total_checks > 0 && (
            <div className="flex flex-wrap items-center gap-3 text-[12.5px] font-semibold text-ink-secondary">
              <span className="tabular-nums text-brand-600 dark:text-brand-400">
                {overallUptime.availability_pct !== null ? `${overallUptime.availability_pct.toFixed(1)}%` : '—'} tersedia
              </span>
              <span className="tabular-nums text-ink-muted">
                {overallUptime.online_now}/{overallUptime.monitored_assets} online
              </span>
            </div>
          )}
        </div>

        {uptimeLoading ? (
          <div className="flex items-center justify-center gap-3 py-10 text-sm text-ink-secondary">
            <Spinner />
            <span>Memuat ringkasan uptime...</span>
          </div>
        ) : uptimeError ? (
          <p className="px-6 py-8 text-center text-sm font-medium text-risk-critical-ink">
            {uptimeError}
          </p>
        ) : !uptimeSummary || monitoredAssets.length === 0 ? (
          <p className="px-6 py-8 text-center text-sm font-medium text-ink-muted">
            Belum ada data health check dalam {windowLabel} terakhir.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left">
              <thead>
                <tr className="border-b border-line-subtle bg-surface-elevated text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  <th className="px-5 py-2.5">Aset</th>
                  <th className="px-4 py-2.5">Unit</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5 text-right">Ketersediaan</th>
                  <th className="px-4 py-2.5 text-right">Rata-rata latensi</th>
                  <th className="px-5 py-2.5 text-right">Cek (ok/total)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-subtle">
                {monitoredAssets.map((item) => {
                  const tone =
                    item.current_status === 'online'
                      ? 'teal'
                      : item.current_status === 'offline'
                        ? 'red'
                        : 'neutral';
                  const label =
                    item.current_status === 'online'
                      ? 'Online'
                      : item.current_status === 'offline'
                        ? 'Offline'
                        : 'Belum ada data';
                  return (
                    <tr key={item.asset_id} className="transition-colors hover:bg-surface-elevated">
                      <td className="px-5 py-3">
                        <p className="text-[13px] font-semibold text-ink">{item.hostname}</p>
                        <p className="text-[11.5px] text-ink-muted">{item.asset_id}</p>
                      </td>
                      <td className="px-4 py-3 text-[12.5px] font-medium text-ink-secondary">
                        {item.unit_code || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <StatusDot tone={tone} label={label} />
                      </td>
                      <td className="tabular-nums px-4 py-3 text-right text-[13px] font-semibold text-ink">
                        {item.availability_pct !== null ? `${item.availability_pct.toFixed(1)}%` : '—'}
                      </td>
                      <td className="tabular-nums px-4 py-3 text-right text-[13px] font-medium text-ink-secondary">
                        {item.avg_response_ms !== null ? formatLatency(item.avg_response_ms) : '—'}
                      </td>
                      <td className="tabular-nums px-5 py-3 text-right text-[12.5px] text-ink-muted">
                        {item.online_checks}/{item.total_checks}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <Card className={`${selected ? 'xl:col-span-8' : 'xl:col-span-12'} overflow-hidden`}>
          <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <SearchBar
              id="logs-search"
              value={search}
              onChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
              placeholder="Cari hostname, path, atau test ID"
              className="w-full sm:w-72"
            />
            <select
              value={sourceFilter}
              onChange={(e) => {
                setSourceFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter sumber log"
              className="h-10 rounded-lg border border-line bg-surface-card px-3 text-[13px] font-medium text-ink transition-colors hover:border-line-strong focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            >
              <option value="">Semua sumber</option>
              <option value="nginx-access">nginx-access</option>
              <option value="nginx-error">nginx-error</option>
            </select>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-3 py-16 text-sm text-ink-secondary">
              <Spinner />
              <span>Memuat event log...</span>
            </div>
          ) : error ? (
            <p className="px-6 py-12 text-center text-sm font-medium text-risk-critical-ink">{error}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left">
                <thead>
                  <tr className="border-b border-line-subtle bg-surface-elevated text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                    <th className="px-5 py-3">Layanan</th>
                    <th className="px-4 py-3">Permintaan</th>
                    <th className="px-4 py-3">Node</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Latensi</th>
                    <th className="px-5 py-3 text-right">Waktu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line-subtle">
                  {filtered.map((item) => (
                    <tr
                      key={item.id}
                      aria-selected={selected?.id === item.id}
                      onClick={() => setSelected(item)}
                      className={`cursor-pointer transition-colors hover:bg-surface-elevated ${
                        selected?.id === item.id ? 'bg-surface-elevated/80' : ''
                      }`}
                    >
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelected(item);
                          }}
                          aria-label={`Lihat detail event ${item.hostname} ${item.path}`}
                          className="block rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50"
                        >
                          <p className="text-[13.5px] font-semibold text-ink">{item.hostname}</p>
                          <p className="mt-0.5 text-xs text-ink-muted">{item.test_id}</p>
                        </button>
                      </td>
                      <td className="px-4 py-3.5 text-[13px] font-medium text-ink-secondary">
                        <span className="font-semibold text-ink">{item.method}</span> {item.path}
                      </td>
                      <td className="px-4 py-3.5 text-[12.5px] font-semibold text-ink-muted">
                        {item.agent_id}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusDot
                          tone={getHttpTone(item.status)}
                          label={formatHttpLabel(item.status)}
                        />
                      </td>
                      <td className="tabular-nums px-4 py-3.5 text-right text-[13px] font-semibold text-ink">
                        {Math.round(item.request_time * 1000)} ms
                      </td>
                      <td className="tabular-nums px-5 py-3.5 text-right text-[12px] text-ink-muted">
                        {formatDateTime(item.event_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {!loading && !error && filtered.length === 0 && (
            <p className="px-6 py-12 text-center text-sm font-medium text-ink-muted">
              Tidak ada event log yang cocok dengan pencarian Anda.
            </p>
          )}

          <div className="flex flex-col gap-2 border-t border-line-subtle px-5 py-3 text-[12.5px] text-ink-muted sm:flex-row sm:items-center sm:justify-between">
            <span className="tabular-nums">
              Menampilkan {logs.length} dari {pagination.total} event log
            </span>
            <Pagination
              page={page}
              totalPages={Math.max(1, pagination.totalPages || 1)}
              onPageChange={setPage}
            />
          </div>
        </Card>

        {selected && (
          <Card className="animate-enter xl:col-span-4">
            <CardContent className="space-y-4 pt-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[12px] font-medium text-ink-muted">Detail event</p>
                  <h2 className="mt-0.5 text-[15px] font-bold text-ink">{selected.hostname}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Tutup detail event"
                  className="touch-target inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-surface-elevated hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40"
                >
                  <Icon name="X" size={16} />
                </button>
              </div>
              <dl className="space-y-3 rounded-xl border border-line-subtle bg-surface-elevated p-4 text-[12.5px]">
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">Event ID</dt>
                  <dd className="tabular-nums font-semibold text-ink">{selected.event_id}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">Sumber</dt>
                  <dd className="font-semibold text-ink">{selected.source}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">Label X-Test-Id</dt>
                  <dd className="font-semibold text-brand-600 dark:text-brand-400">{selected.test_id}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">Metode &amp; path</dt>
                  <dd className="font-semibold text-ink">{selected.method} {selected.path}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">Status respons</dt>
                  <dd>
                    <StatusDot
                      tone={getHttpTone(selected.status)}
                      label={formatHttpLabel(selected.status)}
                    />
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">Waktu respons</dt>
                  <dd className="tabular-nums font-semibold text-ink">{Math.round(selected.request_time * 1000)} ms</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-ink-muted">Stempel waktu</dt>
                  <dd className="tabular-nums font-semibold text-ink">{formatDateTime(selected.event_at)}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
