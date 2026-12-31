import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import {
  createVulnerability,
  listAssets,
  listVulnerabilities,
  updateVulnerability,
} from '../../services/moduleServices';
import { DATA_ORIGINS, ROLES } from '../../utils/constants';
import { Badge, Button, Card, CardContent, Icon, Input, Spinner } from '../atoms';
import { FormField, PageHeader, SearchBar } from '../molecules';

const STATUS_META = {
  terbuka: {
    label: 'Terbuka',
    caption: 'Menunggu penanganan',
    tone: 'red',
    icon: 'AlertCircle',
    cardClass: 'border-[var(--stat-indigo-border)] bg-[var(--stat-indigo-bg)]',
  },
  ditangani: {
    label: 'Ditangani',
    caption: 'Dalam proses perbaikan',
    tone: 'yellow',
    icon: 'Clock',
    cardClass: 'border-[var(--stat-blue-border)] bg-[var(--stat-blue-bg)]',
  },
  menunggu_verifikasi: {
    label: 'Menunggu verifikasi',
    caption: 'Perlu cek ulang admin',
    tone: 'purple',
    icon: 'Shield',
    cardClass: 'border-[var(--stat-slate-border)] bg-[var(--stat-slate-bg)]',
  },
  ditutup: {
    label: 'Ditutup',
    caption: 'Remediasi terverifikasi',
    tone: 'green',
    icon: 'CheckCircle2',
    cardClass: 'border-[var(--stat-navy-border)] bg-[var(--stat-navy-bg)]',
  },
};

const LEVEL_HIGHLIGHT = {
  kritis: {
    label: 'Kritis',
    scoreClass:
      'border border-[var(--row-critical-ring)] bg-[var(--row-critical-bg)] text-[var(--row-critical-ink)]',
  },
  tinggi: {
    label: 'Tinggi',
    scoreClass:
      'border border-[var(--row-high-ring)] bg-[var(--row-high-bg)] text-[var(--row-high-ink)]',
  },
  sedang: {
    label: 'Sedang',
    scoreClass:
      'border border-[var(--row-medium-ring)] bg-[var(--row-medium-bg)] text-[var(--row-medium-ink)]',
  },
  rendah: {
    label: 'Rendah',
    scoreClass:
      'border border-[var(--row-low-ring)] bg-[var(--row-low-bg)] text-[var(--row-low-ink)]',
  },
};

const EMPTY_FORM = {
  sim_code: '',
  asset_id: '',
  title: '',
  score: '5.0',
  description: '',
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

  const [items, setItems] = useState([]);
  const [assets, setAssets] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const [evidenceTargetId, setEvidenceTargetId] = useState(null);
  const [evidenceText, setEvidenceText] = useState('');
  const [evidenceError, setEvidenceError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [vulnRes, assetRes] = await Promise.all([
        listVulnerabilities({ page: 1, limit: 100, user }),
        isAdmin ? listAssets({ page: 1, limit: 100, user }) : Promise.resolve({ data: [] }),
      ]);
      setItems(vulnRes.data || []);
      const assetList = assetRes.data || [];
      setAssets(assetList);
      setForm((prev) => (prev.asset_id ? prev : { ...prev, asset_id: assetList[0]?.id || '' }));
    } catch (err) {
      setError(err.message || 'Gagal memuat daftar kerentanan.');
    } finally {
      setLoading(false);
    }
  }, [user, isAdmin]);

  useEffect(() => {
    loadData();
  }, [loadData]);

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
        item.sim_code?.toLowerCase().includes(q) ||
        item.title?.toLowerCase().includes(q) ||
        item.hostname?.toLowerCase().includes(q)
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

  async function updateStatus(id, nextStatus, evidence) {
    setActionError('');
    setFeedback('');
    try {
      const res = await updateVulnerability(id, {
        status: nextStatus,
        ...(evidence ? { remediation_evidence: evidence } : {}),
      });
      setItems((prev) =>
        prev.map((row) =>
          row.id === id
            ? {
                ...row,
                ...(res.data || {}),
                status: nextStatus,
                remediation_evidence:
                  res.data?.remediation_evidence ?? evidence ?? row.remediation_evidence,
              }
            : row
        )
      );
      setEvidenceTargetId(null);
      setEvidenceText('');
      setEvidenceError('');
      setFeedback(`Status temuan diperbarui ke "${STATUS_META[nextStatus]?.label || nextStatus}".`);
    } catch (err) {
      setActionError(err.message || 'Gagal memperbarui status temuan.');
    }
  }

  function handleOpenEvidence(item) {
    setEvidenceTargetId(item.id);
    setEvidenceText(item.remediation_evidence || '');
    setEvidenceError('');
  }

  async function handleSubmitEvidence(e, id) {
    e.preventDefault();
    const trimmed = evidenceText.trim();
    if (!trimmed) {
      setEvidenceError('Bukti remediasi wajib diisi sebelum mengajukan verifikasi.');
      return;
    }
    await updateStatus(id, 'menunggu_verifikasi', trimmed);
  }

  async function handleCreate(e) {
    e.preventDefault();
    setActionError('');
    setFeedback('');
    const simCode = form.sim_code.trim().toUpperCase();
    const title = form.title.trim();
    const numericScore = Number(form.score);
    if (!simCode || !form.asset_id || !title) {
      setActionError('Kode temuan, aset, dan judul wajib diisi.');
      return;
    }
    if (!Number.isFinite(numericScore) || numericScore < 0 || numericScore > 10) {
      setActionError('Skor kerentanan harus berada di rentang 0 sampai 10.');
      return;
    }

    setSubmitting(true);
    try {
      const asset = assets.find((a) => a.id === form.asset_id);
      const res = await createVulnerability({
        sim_code: simCode,
        asset_id: form.asset_id,
        title,
        description: form.description.trim() || null,
        score: Math.round(numericScore * 10) / 10,
        status: 'terbuka',
        data_origin: DATA_ORIGINS.SYNTHETIC,
      });
      const created = {
        ...res.data,
        hostname: res.data?.hostname || asset?.hostname || form.asset_id,
        unit_id: res.data?.unit_id ?? asset?.unit_id,
        unit_name:
          res.data?.unit_name && res.data.unit_name !== '—'
            ? res.data.unit_name
            : asset?.unit_name || asset?.unit_code || '—',
      };
      setItems((prev) => [created, ...prev]);
      setForm({ ...EMPTY_FORM, asset_id: assets[0]?.id || '' });
      setShowForm(false);
      setFeedback(`Temuan ${created.sim_code || simCode} berhasil ditambahkan.`);
    } catch (err) {
      setActionError(err.message || 'Gagal menambahkan temuan baru.');
    } finally {
      setSubmitting(false);
    }
  }

  const selectClass =
    'h-10 rounded-lg border border-line-strong bg-surface-card pl-3 pr-8 text-[13px] font-medium text-ink shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-colors hover:border-brand-500/50 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kerentanan"
        description="Pelacakan temuan simulasi laboratorium (SIM-VULN-*) dan alur verifikasi remediasi."
        actions={
          isAdmin && (
            <Button size="sm" onClick={() => setShowForm((v) => !v)}>
              <Icon name={showForm ? 'X' : 'Plus'} size={15} />
              <span>{showForm ? 'Tutup form' : 'Tambah temuan'}</span>
            </Button>
          )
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
            className="touch-target inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-risk-low-ink transition-colors hover:bg-risk-low-border/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40"
          >
            <Icon name="X" size={16} />
          </button>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-risk-critical-border bg-risk-critical-bg px-4 py-3 text-[13px] font-medium text-risk-critical-ink"
        >
          <div className="flex items-center gap-2">
            <Icon name="AlertCircle" size={16} />
            <span>{actionError}</span>
          </div>
          <button
            type="button"
            onClick={() => setActionError('')}
            aria-label="Tutup pesan galat"
            className="touch-target inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-risk-critical-ink transition-colors hover:bg-risk-critical-border/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-risk-critical/40"
          >
            <Icon name="X" size={16} />
          </button>
        </div>
      )}

      {showForm && isAdmin && (
        <Card className="animate-enter">
          <CardContent className="pt-5">
            <h2 className="text-[15px] font-bold text-ink">Tambah temuan simulasi baru</h2>
            <p className="mt-0.5 text-[12.5px] text-ink-muted">
              Temuan baru diberi label SYNTHETIC dan otomatis memicu perhitungan ulang skor risiko aset terkait.
            </p>
            <form onSubmit={handleCreate} className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-12">
              <div className="md:col-span-3">
                <FormField
                  id="vuln-sim-code"
                  label="Kode temuan"
                  placeholder="SIM-VULN-009"
                  value={form.sim_code}
                  onChange={(e) => setForm((f) => ({ ...f, sim_code: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-1.5 md:col-span-3">
                <label htmlFor="vuln-asset" className="block text-[13px] font-medium leading-none text-ink">
                  Aset target <span className="text-risk-critical">*</span>
                </label>
                <select
                  id="vuln-asset"
                  value={form.asset_id}
                  onChange={(e) => setForm((f) => ({ ...f, asset_id: e.target.value }))}
                  className={`${selectClass} w-full`}
                  required
                >
                  {assets.map((asset) => (
                    <option key={asset.id} value={asset.id}>
                      {asset.id} — {asset.hostname}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-4">
                <FormField
                  id="vuln-title"
                  label="Judul temuan"
                  placeholder="Contoh: Header CSP belum dikonfigurasi"
                  value={form.title}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  required
                />
              </div>
              <div className="md:col-span-2">
                <FormField
                  id="vuln-score"
                  label="Skor (0–10)"
                  type="number"
                  min="0"
                  max="10"
                  step="0.1"
                  value={form.score}
                  onChange={(e) => setForm((f) => ({ ...f, score: e.target.value }))}
                  required
                />
              </div>
              <div className="space-y-1.5 md:col-span-10">
                <label htmlFor="vuln-description" className="block text-[13px] font-medium leading-none text-ink">
                  Deskripsi (opsional)
                </label>
                <Input
                  id="vuln-description"
                  placeholder="Ringkasan skenario sintetis atau dampak temuan"
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                />
              </div>
              <div className="flex items-end md:col-span-2">
                <Button type="submit" className="w-full" disabled={submitting}>
                  <Icon name="Check" size={15} />
                  <span>{submitting ? 'Menyimpan...' : 'Simpan'}</span>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Solid full-color purple-family status summary cards */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {Object.entries(STATUS_META).map(([key, meta]) => {
          const active = statusFilter === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setStatusFilter((prev) => (prev === key ? '' : key))}
              className={`flex flex-col justify-between rounded-2xl border p-5 text-left text-white shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-app ${meta.cardClass} ${
                active ? 'ring-2 ring-brand-500 ring-offset-2 ring-offset-surface-app' : ''
              }`}
            >
              <div className="flex w-full items-start justify-between gap-2.5">
                <p className="text-[12.5px] font-semibold text-white/88">{meta.label}</p>
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/16 text-white">
                  <Icon name={meta.icon} size={17} strokeWidth={1.9} />
                </span>
              </div>
              <div className="mt-3">
                <p className="tabular-nums text-[28px] font-bold leading-none tracking-[-0.03em] text-white">
                  {counts[key]}
                </p>
                <p className="mt-1.5 text-xs font-medium text-white/90">{meta.caption}</p>
              </div>
            </button>
          );
        })}
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line bg-surface-elevated px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <SearchBar
            id="vuln-search"
            value={search}
            onChange={setSearch}
            placeholder="Cari kode temuan, judul, atau aset"
            className="w-full sm:w-80"
          />
          <div className="flex w-full items-center gap-2.5 sm:w-auto">
            {statusFilter && (
              <Button variant="ghost" size="sm" onClick={() => setStatusFilter('')}>
                <Icon name="X" size={14} />
                <span>Reset</span>
              </Button>
            )}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter status remediasi"
              className={`${selectClass} w-full sm:w-auto`}
            >
              <option value="">Semua status ({scopedItems.length})</option>
              <option value="terbuka">Terbuka ({counts.terbuka})</option>
              <option value="ditangani">Ditangani ({counts.ditangani})</option>
              <option value="menunggu_verifikasi">
                Menunggu verifikasi ({counts.menunggu_verifikasi})
              </option>
              <option value="ditutup">Ditutup ({counts.ditutup})</option>
            </select>
          </div>
        </div>

        <div className="space-y-3 p-4">
          {loading && (
            <div className="flex items-center justify-center gap-3 py-14 text-sm text-ink-secondary">
              <Spinner />
              <span>Memuat daftar kerentanan...</span>
            </div>
          )}
          {!loading && error && (
            <p className="rounded-xl border border-risk-critical-border bg-risk-critical-bg px-4 py-3 text-sm font-medium text-risk-critical-ink">
              {error}
            </p>
          )}
          {!loading && filtered.map((item) => {
            const statusMeta = STATUS_META[item.status] || STATUS_META.terbuka;
            const numericScore = Number(item.score) || 0;
            const level = scoreToLevel(numericScore);
            const levelMeta = LEVEL_HIGHLIGHT[level] || LEVEL_HIGHLIGHT.rendah;

            const hasAction =
              (canEdit && (item.status === 'terbuka' || item.status === 'ditangani')) ||
              (isAdmin && item.status === 'menunggu_verifikasi');
            const isEditingEvidence = evidenceTargetId === item.id;

            return (
              <div
                key={item.id}
                className="rounded-xl border border-line bg-surface-card p-4 transition-colors hover:border-line-strong hover:bg-surface-elevated sm:p-5"
              >
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-[64px_minmax(0,1fr)_172px] lg:items-center lg:gap-5">
                  {/* Col 1: Colored severity score tile */}
                  <div className="flex items-center gap-3.5 lg:block">
                    <div
                      className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl shadow-sm ${levelMeta.scoreClass}`}
                      title={`Skor kerentanan ${numericScore.toFixed(1)} (${levelMeta.label})`}
                    >
                      <span className="tabular-nums text-[18px] font-extrabold leading-none">
                        {numericScore.toFixed(1)}
                      </span>
                      <span className="mt-1 text-[11px] font-bold uppercase tracking-wider opacity-95">
                        {levelMeta.label}
                      </span>
                    </div>

                    {/* Mobile inline status pill next to score tile */}
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 lg:hidden">
                      <span className="tabular-nums rounded-md border border-line bg-surface-elevated px-2 py-0.5 text-[11px] font-semibold text-ink-secondary">
                        {item.sim_code}
                      </span>
                      <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                    </div>
                  </div>

                  {/* Col 2: Balanced title + description + metadata rail */}
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[15px] font-bold leading-snug tracking-[-0.01em] text-ink">
                        {item.title}
                      </h3>
                    </div>

                    <p className="text-[13px] leading-relaxed text-ink-secondary">
                      {item.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1 text-[12px] text-ink-muted">
                      <span className="tabular-nums hidden rounded-md border border-line bg-surface-elevated px-2 py-0.5 text-[11px] font-semibold text-ink-secondary lg:inline-flex">
                        {item.sim_code}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-medium text-ink-secondary">
                        <Icon name="Globe" size={13} className="text-ink-muted" />
                        {item.hostname}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Icon name="Users" size={12.5} className="shrink-0 text-ink-muted" />
                        <span>{item.unit_name}</span>
                      </span>
                    </div>

                    {item.remediation_evidence && !isEditingEvidence && (
                      <div className="mt-2 inline-flex items-center gap-2 rounded-lg border border-line bg-surface-elevated px-3 py-1.5 text-xs font-medium text-ink-secondary">
                        <Icon name="FileCheck2" size={14} className="shrink-0 text-brand-600 dark:text-brand-400" />
                        <span>Bukti: {item.remediation_evidence}</span>
                      </div>
                    )}
                  </div>

                  {/* Col 3: Fixed-width symmetrical status + action rail */}
                  <div className="flex flex-col gap-2 lg:w-[172px] lg:justify-center">
                    <div className="hidden lg:flex">
                      <Badge tone={statusMeta.tone} className="w-full justify-center py-1.5">
                        {statusMeta.label}
                      </Badge>
                    </div>

                    {canEdit && item.status === 'terbuka' && (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="w-full justify-center"
                        onClick={() => updateStatus(item.id, 'ditangani')}
                      >
                        <Icon name="Pencil" size={13} />
                        <span>Mulai tangani</span>
                      </Button>
                    )}
                    {canEdit && item.status === 'ditangani' && !isEditingEvidence && (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="w-full justify-center"
                        onClick={() => handleOpenEvidence(item)}
                      >
                        <Icon name="ShieldCheck" size={14} />
                        <span>Ajukan verifikasi</span>
                      </Button>
                    )}
                    {isAdmin && item.status === 'menunggu_verifikasi' && (
                      <Button
                        size="sm"
                        className="w-full justify-center"
                        onClick={() => updateStatus(item.id, 'ditutup')}
                      >
                        <Icon name="Check" size={14} />
                        <span>Verifikasi tutup</span>
                      </Button>
                    )}
                    {!hasAction && (
                      <span className="hidden text-center text-[11.5px] font-medium text-ink-muted lg:block">
                        Selesai diverifikasi
                      </span>
                    )}
                  </div>
                </div>

                {isEditingEvidence && (
                  <form
                    onSubmit={(e) => handleSubmitEvidence(e, item.id)}
                    className="mt-4 space-y-2.5 border-t border-line-subtle pt-4"
                  >
                    <label
                      htmlFor={`evidence-${item.id}`}
                      className="block text-[12.5px] font-semibold text-ink"
                    >
                      Bukti remediasi <span className="text-risk-critical">*</span>
                    </label>
                    <textarea
                      id={`evidence-${item.id}`}
                      rows={2}
                      placeholder="Contoh: Header HSTS & CSP sudah ditambahkan di konfigurasi Nginx lab dan diuji dengan curl -I."
                      value={evidenceText}
                      onChange={(e) => {
                        setEvidenceText(e.target.value);
                        if (evidenceError) setEvidenceError('');
                      }}
                      className="w-full rounded-lg border border-line-strong bg-surface-elevated px-3 py-2 text-[13px] text-ink placeholder:text-ink-muted focus:border-brand-600 focus:bg-surface-card focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    />
                    {evidenceError && (
                      <p role="alert" className="text-xs font-medium text-risk-critical-ink">
                        {evidenceError}
                      </p>
                    )}
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEvidenceTargetId(null);
                          setEvidenceText('');
                          setEvidenceError('');
                        }}
                      >
                        Batal
                      </Button>
                      <Button type="submit" size="sm">
                        <Icon name="ShieldCheck" size={14} />
                        <span>Kirim verifikasi</span>
                      </Button>
                    </div>
                  </form>
                )}
              </div>
            );
          })}
          {!loading && !error && filtered.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-line bg-surface-elevated text-ink-muted">
                <Icon name="ShieldCheck" size={20} />
              </span>
              <p className="text-sm font-semibold text-ink">Tidak ada temuan</p>
              <p className="text-xs text-ink-muted">
                Tidak ada temuan kerentanan yang cocok dengan filter atau kata kunci saat ini.
              </p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
