import { useMemo, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { getMockVulnerabilities } from '../../services/moduleServices';
import { DATA_ORIGINS, ROLES } from '../../utils/constants';
import { Button, Card, CardContent, DataOriginBadge, Icon, RiskBadge, StatusDot } from '../atoms';
import { PageHeader, SearchBar } from '../molecules';

const STATUS_META = {
  terbuka: { label: 'Terbuka', tone: 'red' },
  ditangani: { label: 'Ditangani', tone: 'amber' },
  menunggu_verifikasi: { label: 'Menunggu verifikasi', tone: 'blue' },
  ditutup: { label: 'Ditutup', tone: 'teal' },
};

function scoreToLevel(score) {
  if (score >= 9.0) return 'kritis';
  if (score >= 7.0) return 'tinggi';
  if (score >= 4.0) return 'sedang';
  return 'rendah';
}

export function VulnerabilitiesPage() {
  const { user } = useAuth();
  const canEdit = user?.role === ROLES.ADMIN || user?.role === ROLES.PIC;
  const isAdmin = user?.role === ROLES.ADMIN;

  const [items, setItems] = useState(() => getMockVulnerabilities());
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const scopedItems = useMemo(() => {
    if (isAdmin || !user?.unit_id) return items;
    return items.filter((item) => item.unit_id === user.unit_id);
  }, [items, isAdmin, user]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return scopedItems.filter((item) => {
      if (statusFilter && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.sim_code.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q) ||
        item.hostname.toLowerCase().includes(q)
      );
    });
  }, [scopedItems, search, statusFilter]);

  const counts = useMemo(
    () => ({
      terbuka: scopedItems.filter((i) => i.status === 'terbuka').length,
      ditangani: scopedItems.filter((i) => i.status === 'ditangani').length,
      menunggu_verifikasi: scopedItems.filter((i) => i.status === 'menunggu_verifikasi').length,
      ditutup: scopedItems.filter((i) => i.status === 'ditutup').length,
    }),
    [scopedItems]
  );

  function updateStatus(id, nextStatus) {
    setItems((prev) =>
      prev.map((row) =>
        row.id === id
          ? {
              ...row,
              status: nextStatus,
              remediation_evidence:
                nextStatus === 'menunggu_verifikasi'
                  ? 'Perbaikan telah diterapkan pada konfigurasi lab.'
                  : row.remediation_evidence,
            }
          : row
      )
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kerentanan"
        description="Pelacakan temuan simulasi laboratorium (SIM-VULN-*) dan alur verifikasi remediasi."
        actions={<DataOriginBadge origin={DATA_ORIGINS.SYNTHETIC} />}
      />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {Object.entries(STATUS_META).map(([key, meta]) => (
          <Card key={key}>
            <CardContent className="pt-5">
              <StatusDot tone={meta.tone} label={meta.label} />
              <p className="tabular-nums mt-2 text-[26px] font-bold leading-none text-ink">
                {counts[key]}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <SearchBar
            id="vuln-search"
            value={search}
            onChange={setSearch}
            placeholder="Cari kode temuan, judul, atau aset"
            className="w-full sm:w-80"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter status remediasi"
            className="h-10 rounded-lg border border-line bg-surface-card px-3 text-[13px] font-medium text-ink transition-colors hover:border-line-strong focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          >
            <option value="">Semua status</option>
            <option value="terbuka">Terbuka</option>
            <option value="ditangani">Ditangani</option>
            <option value="menunggu_verifikasi">Menunggu verifikasi</option>
            <option value="ditutup">Ditutup</option>
          </select>
        </div>

        <div className="divide-y divide-line-subtle">
          {filtered.map((item) => {
            const statusMeta = STATUS_META[item.status] || STATUS_META.terbuka;
            return (
              <div
                key={item.id}
                className="flex flex-col gap-4 px-5 py-4 transition-colors hover:bg-surface-elevated lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="tabular-nums text-[12px] font-semibold text-ink-muted">
                      {item.sim_code}
                    </span>
                    <RiskBadge level={scoreToLevel(item.score)} />
                    <span className="tabular-nums text-[12px] font-semibold text-ink-secondary">
                      Skor {item.score.toFixed(1)}
                    </span>
                  </div>
                  <h3 className="text-[14.5px] font-semibold text-ink">{item.title}</h3>
                  <p className="text-[12.5px] leading-relaxed text-ink-muted">
                    {item.hostname} &middot; {item.unit_name} &middot; {item.description}
                  </p>
                  {item.remediation_evidence && (
                    <p className="pt-0.5 text-[12px] font-medium text-teal-600 dark:text-[#a78bfa]">
                      Bukti: {item.remediation_evidence}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-3">
                  <StatusDot tone={statusMeta.tone} label={statusMeta.label} />
                  {canEdit && item.status === 'terbuka' && (
                    <Button variant="secondary" size="sm" onClick={() => updateStatus(item.id, 'ditangani')}>
                      Mulai tangani
                    </Button>
                  )}
                  {canEdit && item.status === 'ditangani' && (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => updateStatus(item.id, 'menunggu_verifikasi')}
                    >
                      Ajukan verifikasi
                    </Button>
                  )}
                  {isAdmin && item.status === 'menunggu_verifikasi' && (
                    <Button size="sm" onClick={() => updateStatus(item.id, 'ditutup')}>
                      <Icon name="Check" size={14} />
                      <span>Verifikasi tutup</span>
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <p className="px-6 py-12 text-center text-sm font-medium text-ink-muted">
              Tidak ada temuan kerentanan untuk filter ini.
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}