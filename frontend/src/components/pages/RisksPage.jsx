import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { listRisks, recalculateRisks } from '../../services/moduleServices';
import { ROLES } from '../../utils/constants';
import { Badge, Button, Card, Icon, Spinner } from '../atoms';
import { PageHeader } from '../molecules';

const RISK_HIGHLIGHT = {
  kritis: {
    label: 'Kritis',
    rowClass:
      'border-[var(--row-critical-ring)] bg-[var(--row-critical-bg)] hover:bg-[var(--row-critical-hover)]',
    ink: 'text-[var(--row-critical-ink)]',
    muted: 'text-[var(--row-critical-muted)]',
    iconClass:
      'border-[var(--row-critical-icon-border)] bg-[var(--row-critical-icon-bg)] text-[var(--row-critical-icon-ink)]',
    pillClass: 'bg-[var(--row-critical-pill-bg)] text-[var(--row-critical-pill-ink)]',
    trackClass: 'bg-[var(--row-critical-track)]',
    barClass: 'bg-[var(--row-critical-bar)]',
    rankPill:
      'border border-[var(--row-critical-icon-border)] bg-[var(--rank-critical-bg)] text-[var(--rank-critical-ink)]',
  },
  tinggi: {
    label: 'Tinggi',
    rowClass:
      'border-[var(--row-high-ring)] bg-[var(--row-high-bg)] hover:bg-[var(--row-high-hover)]',
    ink: 'text-[var(--row-high-ink)]',
    muted: 'text-[var(--row-high-muted)]',
    iconClass:
      'border-[var(--row-high-icon-border)] bg-[var(--row-high-icon-bg)] text-[var(--row-high-icon-ink)]',
    pillClass: 'bg-[var(--row-high-pill-bg)] text-[var(--row-high-pill-ink)]',
    trackClass: 'bg-[var(--row-high-track)]',
    barClass: 'bg-[var(--row-high-bar)]',
    rankPill:
      'border border-[var(--row-high-icon-border)] bg-[var(--rank-high-bg)] text-[var(--rank-high-ink)]',
  },
  sedang: {
    label: 'Sedang',
    rowClass:
      'border-[var(--row-medium-ring)] bg-[var(--row-medium-bg)] hover:bg-[var(--row-medium-hover)]',
    ink: 'text-[var(--row-medium-ink)]',
    muted: 'text-[var(--row-medium-muted)]',
    iconClass:
      'border-[var(--row-medium-icon-border)] bg-[var(--row-medium-icon-bg)] text-[var(--row-medium-icon-ink)]',
    pillClass: 'bg-[var(--row-medium-pill-bg)] text-[var(--row-medium-pill-ink)]',
    trackClass: 'bg-[var(--row-medium-track)]',
    barClass: 'bg-[var(--row-medium-bar)]',
    rankPill:
      'border border-[var(--row-medium-icon-border)] bg-[var(--rank-medium-bg)] text-[var(--rank-medium-ink)]',
  },
  rendah: {
    label: 'Rendah',
    rowClass:
      'border-[var(--row-low-ring)] bg-[var(--row-low-bg)] hover:bg-[var(--row-low-hover)]',
    ink: 'text-[var(--row-low-ink)]',
    muted: 'text-[var(--row-low-muted)]',
    iconClass:
      'border-[var(--row-low-icon-border)] bg-[var(--row-low-icon-bg)] text-[var(--row-low-icon-ink)]',
    pillClass: 'bg-[var(--row-low-pill-bg)] text-[var(--row-low-pill-ink)]',
    trackClass: 'bg-[var(--row-low-track)]',
    barClass: 'bg-[var(--row-low-bar)]',
    rankPill:
      'border border-[var(--row-low-icon-border)] bg-[var(--rank-low-bg)] text-[var(--rank-low-ink)]',
  },
  belum_tersedia: {
    label: 'Belum dinilai',
    rowClass: 'border-line bg-surface-elevated hover:bg-surface-muted/70',
    ink: 'text-ink',
    muted: 'text-ink-muted',
    iconClass: 'border-line-strong bg-surface-card text-ink-muted',
    pillClass: 'bg-surface-muted text-ink-secondary',
    trackClass: 'bg-surface-muted',
    barClass: 'bg-ink-muted/40',
    rankPill: 'border border-line-strong bg-surface-card text-ink-secondary',
  },
};

function fmtNum(val, digits = 2) {
  return typeof val === 'number' && !Number.isNaN(val) ? val.toFixed(digits) : '—';
}

const LEVEL_TABS = [
  { key: '', label: 'Semua' },
  { key: 'kritis', label: 'Kritis' },
  { key: 'tinggi', label: 'Tinggi' },
  { key: 'sedang', label: 'Sedang' },
  { key: 'rendah', label: 'Rendah' },
  { key: 'belum_tersedia', label: 'Belum dinilai' },
];

export function RisksPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === ROLES.ADMIN;

  const [risks, setRisks] = useState([]);
  const [levelFilter, setLevelFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [recalculating, setRecalculating] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await listRisks({ page: 1, limit: 100 });
      setRisks(res.data || []);
    } catch (err) {
      setError(err.message || 'Gagal memuat pemeringkatan risiko.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleRecalculate() {
    setRecalculating(true);
    setError('');
    setFeedback('');
    try {
      const res = await recalculateRisks();
      await loadData();
      setFeedback(`Skor risiko berhasil dihitung ulang (${res?.recalculated ?? risks.length} aset).`);
    } catch (err) {
      setError(err.message || 'Gagal menghitung ulang risiko.');
    } finally {
      setRecalculating(false);
    }
  }

  const counts = useMemo(
    () => ({
      '': risks.length,
      kritis: risks.filter((r) => r.risk_level === 'kritis').length,
      tinggi: risks.filter((r) => r.risk_level === 'tinggi').length,
      sedang: risks.filter((r) => r.risk_level === 'sedang').length,
      rendah: risks.filter((r) => r.risk_level === 'rendah').length,
      belum_tersedia: risks.filter((r) => !r.risk_level).length,
    }),
    [risks]
  );

  const filtered = useMemo(() => {
    const sorted = [...risks].sort((a, b) => {
      const sa = typeof a.risk_score === 'number' ? a.risk_score : -1;
      const sb = typeof b.risk_score === 'number' ? b.risk_score : -1;
      return sb - sa;
    });
    if (!levelFilter) return sorted;
    if (levelFilter === 'belum_tersedia') {
      return sorted.filter((item) => !item.risk_level);
    }
    return sorted.filter((item) => item.risk_level === levelFilter);
  }, [risks, levelFilter]);

  const scoredRisks = useMemo(
    () => risks.filter((r) => typeof r.risk_score === 'number' && !Number.isNaN(r.risk_score)),
    [risks]
  );

  const avgScore = useMemo(() => {
    if (!scoredRisks.length) return 0;
    return (
      Math.round(
        (scoredRisks.reduce((s, r) => s + r.risk_score, 0) / scoredRisks.length) * 10
      ) / 10
    );
  }, [scoredRisks]);

  const highCount = counts.kritis + counts.tinggi;
  const maxScore = useMemo(
    () => (scoredRisks.length ? Math.max(...scoredRisks.map((r) => r.risk_score)) : 0),
    [scoredRisks]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Risiko"
        description="Pemeringkatan skor risiko aset berdasarkan komponen kerentanan (V), kritikalitas (K), dan downtime (U)."
        actions={
          isAdmin && (
            <Button variant="secondary" size="sm" onClick={handleRecalculate} disabled={recalculating || loading}>
              <Icon name="RefreshCw" size={14} className={recalculating ? 'animate-spin' : ''} />
              <span>{recalculating ? 'Menghitung...' : 'Hitung ulang'}</span>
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
            className="touch-target inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-risk-low-ink hover:bg-risk-low-border/40"
          >
            <Icon name="X" size={16} />
          </button>
        </div>
      )}

      {error && (
        <p className="rounded-xl border border-risk-critical-border bg-risk-critical-bg px-4 py-3 text-sm font-medium text-risk-critical-ink">
          {error}
        </p>
      )}

      {/* Solid full-color summary cards (purple family, no gradient/top-bar) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-[var(--stat-indigo-border)] bg-[var(--stat-indigo-bg)] p-5 text-white shadow-[var(--shadow-card)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[12.5px] font-semibold text-white/88">Rata-rata skor risiko</p>
              <p className="tabular-nums mt-2 text-[30px] font-bold leading-none tracking-[-0.03em]">
                {avgScore.toFixed(1)}
                <span className="ml-1.5 text-[13px] font-semibold tracking-normal text-white/80">/ 100</span>
              </p>
              <p className="mt-2 text-[11.5px] font-medium text-white/80">
                Skor tertinggi:{' '}
                <span className="tabular-nums font-bold text-white">{maxScore.toFixed(1)}</span>
              </p>
            </div>
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/16 text-white">
              <Icon name="BarChart3" size={18} strokeWidth={1.9} />
            </span>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/20 dark:bg-black/35">
            <div
              className="animate-bar-x h-full rounded-full bg-white dark:bg-brand-300/75"
              style={{ width: `${Math.min(100, avgScore)}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--stat-navy-border)] bg-[var(--stat-navy-bg)] p-5 text-white shadow-[var(--shadow-card)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[12.5px] font-semibold text-white/88">
                Aset prioritas (Tinggi / Kritis)
              </p>
              <p className="tabular-nums mt-2 text-[30px] font-bold leading-none tracking-[-0.03em]">
                {highCount}
                <span className="ml-2 text-[13px] font-semibold tracking-normal text-white/75">
                  dari {risks.length} aset
                </span>
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <Badge tone="red">{counts.kritis} kritis</Badge>
                <Badge tone="orange">{counts.tinggi} tinggi</Badge>
              </div>
            </div>
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/14 text-white">
              <Icon name="ShieldAlert" size={18} strokeWidth={1.9} />
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--stat-blue-border)] bg-[var(--stat-blue-bg)] p-5 text-white shadow-[var(--shadow-card)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[12.5px] font-semibold text-white/88">Bobot formula risiko</p>
              <p className="tabular-nums mt-2 text-[14px] font-bold text-white">
                R = 100 × (0,50V + 0,30K + 0,20U)
              </p>
            </div>
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/16 text-white">
              <Icon name="Activity" size={18} strokeWidth={1.9} />
            </span>
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-white/18 dark:bg-black/35">
              <span className="h-full bg-white dark:bg-brand-200/75" style={{ width: '50%' }} title="Kerentanan 50%" />
              <span className="h-full bg-brand-300 dark:bg-brand-400/60" style={{ width: '30%' }} title="Kritikalitas 30%" />
              <span className="h-full bg-[var(--chart-accent-light)] dark:bg-brand-500/55" style={{ width: '20%' }} title="Downtime 20%" />
            </div>
            <div className="flex items-center justify-between text-[11px] font-semibold text-white/90">
              <span>V 50%</span>
              <span>K 30%</span>
              <span>U 20%</span>
            </div>
          </div>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line bg-surface-elevated px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-[15.5px] font-bold text-ink">Peringkat risiko aset</h2>
            <p className="mt-0.5 text-[12.5px] text-ink-muted">
              Urutan prioritas penanganan disorot sesuai tingkat risiko masing-masing aset
            </p>
          </div>

          <div
            className="flex w-full flex-wrap items-center gap-1 rounded-xl border border-line bg-surface-card p-1 lg:w-auto"
            role="group"
            aria-label="Filter tingkat risiko"
          >
            {LEVEL_TABS.map((tab) => {
              const active = levelFilter === tab.key;
              return (
                <button
                  key={tab.label}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setLevelFilter(tab.key)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40 ${
                    active
                      ? 'bg-[var(--badge-brand-bg)] text-[var(--badge-brand-ink)]'
                      : 'text-ink-secondary hover:bg-surface-elevated hover:text-ink'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`tabular-nums rounded-full px-1.5 py-0.5 text-[11px] leading-none ${
                      active ? 'bg-white/22 text-white dark:bg-white/14 dark:text-brand-100' : 'bg-surface-muted text-ink-muted'
                    }`}
                  >
                    {counts[tab.key]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="overflow-x-auto p-4">
          <div className="min-w-[760px] space-y-2.5">
            {/* Symmetrical column header */}
            <div className="grid grid-cols-[44px_minmax(220px,1fr)_76px_76px_76px_96px_192px] items-center gap-3 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              <span className="text-center">#</span>
              <span>Aset</span>
              <span className="text-center">V (50%)</span>
              <span className="text-center">K (30%)</span>
              <span className="text-center">U (20%)</span>
              <span className="text-center">Tingkat</span>
              <span className="text-left">Skor akhir</span>
            </div>

            {loading ? (
              <div className="flex items-center justify-center gap-3 py-14 text-sm text-ink-secondary">
                <Spinner />
                <span>Memuat peringkat risiko...</span>
              </div>
            ) : filtered.map((item, idx) => {
              const highlight = RISK_HIGHLIGHT[item.risk_level] || RISK_HIGHLIGHT.belum_tersedia;
              const hasScore = typeof item.risk_score === 'number' && !Number.isNaN(item.risk_score);
              return (
                <div
                  key={item.asset_id}
                  className={`grid grid-cols-[44px_minmax(220px,1fr)_76px_76px_76px_96px_192px] items-center gap-3 rounded-xl border px-4 py-3.5 transition-colors ${highlight.rowClass}`}
                >
                  <div className="flex justify-center">
                    <span
                      className={`tabular-nums inline-flex h-8 w-8 items-center justify-center rounded-lg text-[12px] font-bold ${highlight.rankPill}`}
                    >
                      {idx + 1}
                    </span>
                  </div>

                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${highlight.iconClass}`}
                    >
                      <Icon name="Globe" size={16} strokeWidth={1.85} />
                    </span>
                    <div className="min-w-0">
                      <p className={`truncate text-[13.5px] font-bold ${highlight.ink}`}>
                        {item.name}
                      </p>
                      <p className={`mt-0.5 truncate text-[12px] font-medium ${highlight.muted}`}>
                        {item.hostname} &middot; {item.unit_name}
                      </p>
                    </div>
                  </div>

                  <span className={`tabular-nums text-center text-[13px] font-semibold ${highlight.ink}`}>
                    {fmtNum(item.v_value, 2)}
                  </span>
                  <span className={`tabular-nums text-center text-[13px] font-semibold ${highlight.ink}`}>
                    {fmtNum(item.k_value, 2)}
                  </span>
                  <span className={`tabular-nums text-center text-[13px] font-semibold ${highlight.ink}`}>
                    {fmtNum(item.u_value, 2)}
                  </span>

                  <div className="flex justify-center">
                    <span
                      className={`inline-flex w-[88px] items-center justify-center rounded-full px-2.5 py-1 text-xs font-bold leading-none whitespace-nowrap ${highlight.pillClass}`}
                    >
                      {highlight.label}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span
                      className={`tabular-nums inline-flex w-[52px] shrink-0 justify-center rounded-lg px-2 py-1 text-[13px] font-bold leading-none ${highlight.pillClass}`}
                    >
                      {hasScore ? item.risk_score.toFixed(1) : '—'}
                    </span>
                    <div className={`h-2.5 flex-1 overflow-hidden rounded-full ${highlight.trackClass}`}>
                      <div
                        className={`animate-bar-x h-full rounded-full ${highlight.barClass}`}
                        style={{
                          width: `${hasScore ? Math.min(100, item.risk_score) : 0}%`,
                          '--enter-delay': `${120 + idx * 45}ms`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}

            {!loading && filtered.length === 0 && (
              <div className="rounded-xl border border-line bg-surface-elevated px-6 py-12 text-center text-sm font-medium text-ink-muted">
                Tidak ada aset pada tingkat risiko yang dipilih.
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
