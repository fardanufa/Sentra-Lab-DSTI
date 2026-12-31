import { useCallback, useEffect, useRef, useState } from 'react';
import { listAuditLogs } from '../../services/moduleServices';
import { ROLE_LABELS } from '../../utils/constants';
import { formatDateTime } from '../../utils/format';
import { AUTO_REFRESH_MS, getTimeRangeBounds, getTimeRangeLabel } from '../../utils/timeRange';
import { Button, Card, Icon, Spinner, StatusDot } from '../atoms';
import { PageHeader, Pagination, SearchBar, TimeRangeControl } from '../molecules';

const PAGE_LIMIT = 20;

const ACTION_META = {
  'asset.created': { label: 'Aset dibuat', tone: 'teal' },
  'asset.updated': { label: 'Aset diperbarui', tone: 'blue' },
  'asset.deleted': { label: 'Aset dihapus', tone: 'amber' },
  'access.denied': { label: 'Akses ditolak', tone: 'red' },
  'vulnerability.created': { label: 'Temuan dibuat', tone: 'amber' },
  'vulnerability.updated': { label: 'Temuan diperbarui', tone: 'blue' },
  'vulnerability.verified': { label: 'Temuan diverifikasi', tone: 'teal' },
  'risk.recalculated': { label: 'Risiko dihitung ulang', tone: 'blue' },
  'ownership_request.created': { label: 'Pengajuan dibuat', tone: 'blue' },
  'ownership_request.approved': { label: 'Pengajuan disetujui', tone: 'teal' },
  'ownership_request.rejected': { label: 'Pengajuan ditolak', tone: 'red' },
  'user.created': { label: 'Pengguna dibuat', tone: 'teal' },
  'user.updated': { label: 'Pengguna diperbarui', tone: 'blue' },
  'user.registered': { label: 'Registrasi akun', tone: 'blue' },
};

export function AuditLogsPage() {
  const [windowHours, setWindowHours] = useState(168);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const hasDataRef = useRef(false);

  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_LIMIT, total: 0, totalPages: 1 });
  const [page, setPage] = useState(1);
  const [actionFilter, setActionFilter] = useState('');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const windowLabel = getTimeRangeLabel(windowHours);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const loadData = useCallback(
    async ({ silent = false } = {}) => {
      if (silent && hasDataRef.current) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError('');
      try {
        const { from, to } = getTimeRangeBounds(windowHours);
        const res = await listAuditLogs({
          page,
          limit: PAGE_LIMIT,
          action: actionFilter || undefined,
          search: debouncedSearch || undefined,
          from,
          to,
        });
        hasDataRef.current = true;
        setLogs(res.data || []);
        setPagination(res.pagination || { page, limit: PAGE_LIMIT, total: 0, totalPages: 1 });
        setLastUpdated(new Date().toISOString());
      } catch (err) {
        setError(err.message || 'Gagal memuat catatan audit.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, actionFilter, debouncedSearch, windowHours]
  );

  useEffect(() => {
    loadData({ silent: hasDataRef.current });
  }, [loadData]);

  useEffect(() => {
    if (!autoRefresh) return undefined;

    const tick = () => {
      if (document.visibilityState === 'visible') {
        loadData({ silent: true });
      }
    };

    const timer = window.setInterval(tick, AUTO_REFRESH_MS);
    document.addEventListener('visibilitychange', tick);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [autoRefresh, loadData]);

  const filtered = logs;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Log"
        description={
          lastUpdated
            ? `Rentang ${windowLabel} · Diperbarui ${formatDateTime(lastUpdated)}${autoRefresh ? ' · Live 15 dtk' : ''}`
            : `Jejak aktivitas perubahan data serta penolakan akses lintas unit (${windowLabel}).`
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <TimeRangeControl
              value={windowHours}
              onChange={(hours) => {
                setWindowHours(hours);
                setPage(1);
              }}
              autoRefresh={autoRefresh}
              onToggleAutoRefresh={() => setAutoRefresh((v) => !v)}
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={() => loadData({ silent: false })}
              disabled={loading || refreshing}
            >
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

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <SearchBar
            id="audit-search"
            value={search}
            onChange={setSearch}
            placeholder="Cari aktor, entitas, atau ringkasan"
            className="w-full sm:w-80"
          />
          <select
            value={actionFilter}
            onChange={(e) => {
              setActionFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter jenis aksi"
            className="h-10 rounded-lg border border-line bg-surface-card px-3 text-[13px] font-medium text-ink transition-colors hover:border-line-strong focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
          >
            <option value="">Semua aktivitas</option>
            <option value="asset.created">Aset dibuat</option>
            <option value="asset.updated">Aset diperbarui</option>
            <option value="asset.deleted">Aset dihapus</option>
            <option value="access.denied">Akses ditolak</option>
            <option value="vulnerability.created">Temuan dibuat</option>
            <option value="vulnerability.updated">Temuan diperbarui</option>
            <option value="vulnerability.verified">Temuan diverifikasi</option>
            <option value="risk.recalculated">Risiko dihitung ulang</option>
            <option value="ownership_request.created">Pengajuan dibuat</option>
            <option value="ownership_request.approved">Pengajuan disetujui</option>
            <option value="ownership_request.rejected">Pengajuan ditolak</option>
            <option value="user.created">Pengguna dibuat</option>
            <option value="user.updated">Pengguna diperbarui</option>
            <option value="user.registered">Registrasi akun</option>
          </select>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 py-16 text-sm text-ink-secondary">
            <Spinner />
            <span>Memuat jejak audit...</span>
          </div>
        ) : error ? (
          <p className="px-6 py-12 text-center text-sm font-medium text-risk-critical-ink">{error}</p>
        ) : filtered.length === 0 ? (
          <p className="px-6 py-12 text-center text-sm font-medium text-ink-muted">
            Tidak ada catatan audit untuk filter saat ini.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left">
              <thead>
                <tr className="border-b border-line-subtle bg-surface-elevated text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  <th className="px-5 py-3">Aktor</th>
                  <th className="px-4 py-3">Aktivitas</th>
                  <th className="px-4 py-3">Entitas</th>
                  <th className="px-4 py-3">Ringkasan</th>
                  <th className="px-5 py-3 text-right">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line-subtle">
                {filtered.map((item) => {
                  const meta = ACTION_META[item.action] || { label: item.action, tone: 'neutral' };
                  return (
                    <tr key={item.id} className="transition-colors hover:bg-surface-elevated">
                      <td className="px-5 py-3.5">
                        <p className="text-[13.5px] font-semibold text-ink">{item.actor_name}</p>
                        <p className="text-[12px] text-ink-muted">
                          {ROLE_LABELS[item.actor_role] || item.actor_role}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusDot tone={meta.tone} label={meta.label} />
                      </td>
                      <td className="tabular-nums px-4 py-3.5 text-[13px] font-medium text-ink-secondary">
                        {item.entity_id}
                      </td>
                      <td className="px-4 py-3.5 text-[13px] text-ink-secondary">
                        {item.detail?.summary || '—'}
                      </td>
                      <td className="tabular-nums px-5 py-3.5 text-right text-[12px] text-ink-muted">
                        {formatDateTime(item.created_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-col gap-2 border-t border-line-subtle px-5 py-3 text-[12.5px] text-ink-muted sm:flex-row sm:items-center sm:justify-between">
          <span className="tabular-nums">
            Menampilkan {filtered.length} dari {pagination.total} catatan audit
          </span>
          <Pagination
            page={page}
            totalPages={Math.max(1, pagination.totalPages || 1)}
            onPageChange={setPage}
          />
        </div>
      </Card>
    </div>
  );
}