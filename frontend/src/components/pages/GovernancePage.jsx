import { useMemo, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { MOCK_ASSETS } from '../../services/mockModuleData';
import { getMockOwnershipRequests } from '../../services/moduleServices';
import { DATA_ORIGINS, ROLES } from '../../utils/constants';
import { formatDateTime } from '../../utils/format';
import { Button, Card, CardContent, DataOriginBadge, Icon, Input, StatusDot } from '../atoms';
import { PageHeader } from '../molecules';

const REQUEST_STATUS_META = {
  pending: { label: 'Menunggu tinjauan', tone: 'amber' },
  approved: { label: 'Disetujui', tone: 'teal' },
  rejected: { label: 'Ditolak', tone: 'red' },
};

const ACTION_LABELS = {
  claim: 'Klaim kepemilikan',
  release: 'Pelepasan aset',
};

export function GovernancePage() {
  const { user } = useAuth();
  const isAdmin = user?.role === ROLES.ADMIN;
  const canSubmit = user?.role === ROLES.PIC || isAdmin;

  const [requests, setRequests] = useState(() => getMockOwnershipRequests());
  const [statusFilter, setStatusFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [assetId, setAssetId] = useState(MOCK_ASSETS[0]?.id || 'AST-001');
  const [action, setAction] = useState('claim');
  const [reason, setReason] = useState('');
  const [feedback, setFeedback] = useState('');

  const filtered = useMemo(() => {
    if (!statusFilter) return requests;
    return requests.filter((r) => r.status === statusFilter);
  }, [requests, statusFilter]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!reason.trim()) return;
    const asset = MOCK_ASSETS.find((a) => a.id === assetId);
    const next = {
      id: Date.now(),
      asset_id: assetId,
      hostname: asset?.hostname || assetId,
      requester_name: user?.name || 'Pengguna Lab',
      unit_name: user?.unit_name || 'Unit Teknologi Informasi',
      action,
      reason: reason.trim(),
      status: 'pending',
      reviewer_name: null,
      created_at: new Date().toISOString(),
      data_origin: DATA_ORIGINS.SYNTHETIC,
    };
    setRequests((prev) => [next, ...prev]);
    setReason('');
    setShowForm(false);
    setFeedback(`Pengajuan ${ACTION_LABELS[action].toLowerCase()} untuk ${next.hostname} telah dikirim.`);
  }

  function handleDecision(id, decision) {
    setRequests((prev) =>
      prev.map((row) =>
        row.id === id
          ? {
              ...row,
              status: decision,
              reviewer_name: user?.name || 'Admin SENTRA',
            }
          : row
      )
    );
    setFeedback(decision === 'approved' ? 'Pengajuan telah disetujui.' : 'Pengajuan telah ditolak.');
  }

  const selectClass =
    'h-10 rounded-lg border border-line bg-surface-card px-3 text-[13px] font-medium text-ink transition-colors hover:border-line-strong focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tata Kelola"
        description="Alur pengajuan klaim dan pelepasan kepemilikan aset digital antar unit laboratorium."
        actions={
          <>
            <DataOriginBadge origin={DATA_ORIGINS.SYNTHETIC} />
            {canSubmit && (
              <Button size="sm" onClick={() => setShowForm((v) => !v)}>
                <Icon name={showForm ? 'X' : 'Plus'} size={15} />
                <span>{showForm ? 'Tutup form' : 'Ajukan perubahan'}</span>
              </Button>
            )}
          </>
        }
      />

      {feedback && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-risk-low-border bg-risk-low-bg px-4 py-3 text-[13px] font-medium text-risk-low-ink">
          <div className="flex items-center gap-2">
            <Icon name="CheckCircle2" size={16} />
            <span>{feedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback('')}
            aria-label="Tutup pemberitahuan"
            className="opacity-70 hover:opacity-100"
          >
            <Icon name="X" size={15} />
          </button>
        </div>
      )}

      {showForm && canSubmit && (
        <Card className="animate-enter">
          <CardContent className="pt-5">
            <h2 className="text-[15px] font-bold text-ink">Formulir pengajuan kepemilikan</h2>
            <p className="mt-0.5 text-[12.5px] text-ink-muted">
              Pengajuan baru akan masuk ke antrean tinjauan Admin (simulasi lokal).
            </p>
            <form onSubmit={handleSubmit} className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-12">
              <select
                value={assetId}
                onChange={(e) => setAssetId(e.target.value)}
                aria-label="Pilih aset"
                className={`${selectClass} md:col-span-4`}
              >
                {MOCK_ASSETS.map((a) => (
                  <option key={a.id} value={a.id}>{a.id} — {a.hostname}</option>
                ))}
              </select>
              <select
                value={action}
                onChange={(e) => setAction(e.target.value)}
                aria-label="Pilih jenis pengajuan"
                className={`${selectClass} md:col-span-3`}
              >
                <option value="claim">Klaim kepemilikan</option>
                <option value="release">Pelepasan aset</option>
              </select>
              <Input
                placeholder="Alasan pengajuan"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
                className="md:col-span-3"
              />
              <Button type="submit" className="md:col-span-2">Kirim</Button>
            </form>
          </CardContent>
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[15.5px] font-bold text-ink">Daftar pengajuan</h2>
            <p className="mt-0.5 text-[12.5px] text-ink-muted">
              {filtered.length} catatan pengajuan kepemilikan aset
            </p>
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter status pengajuan"
            className={selectClass}
          >
            <option value="">Semua status</option>
            <option value="pending">Menunggu tinjauan</option>
            <option value="approved">Disetujui</option>
            <option value="rejected">Ditolak</option>
          </select>
        </div>

        <div className="divide-y divide-line-subtle">
          {filtered.map((item) => {
            const meta = REQUEST_STATUS_META[item.status] || REQUEST_STATUS_META.pending;
            return (
              <div
                key={item.id}
                className="flex flex-col gap-4 px-5 py-4 transition-colors hover:bg-surface-elevated lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-ink-muted">
                    <span className="font-semibold text-teal-600 dark:text-[#a78bfa]">
                      {ACTION_LABELS[item.action] || item.action}
                    </span>
                    <span className="tabular-nums">{item.asset_id}</span>
                    <span>&middot;</span>
                    <span className="tabular-nums">{formatDateTime(item.created_at)}</span>
                  </div>
                  <h3 className="text-[14.5px] font-semibold text-ink">{item.hostname}</h3>
                  <p className="text-[12.5px] leading-relaxed text-ink-secondary">{item.reason}</p>
                  <p className="text-[12px] text-ink-muted">
                    Diajukan oleh <span className="font-medium text-ink-secondary">{item.requester_name}</span> ({item.unit_name})
                    {item.reviewer_name ? ` · Ditinjau oleh ${item.reviewer_name}` : ''}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                  <StatusDot tone={meta.tone} label={meta.label} />
                  {isAdmin && item.status === 'pending' && (
                    <>
                      <Button size="sm" onClick={() => handleDecision(item.id, 'approved')}>
                        <Icon name="Check" size={14} />
                        <span>Setujui</span>
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleDecision(item.id, 'rejected')}
                      >
                        <Icon name="X" size={14} />
                        <span>Tolak</span>
                      </Button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <p className="px-6 py-12 text-center text-sm font-medium text-ink-muted">
              Tidak ada pengajuan untuk status yang dipilih.
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}