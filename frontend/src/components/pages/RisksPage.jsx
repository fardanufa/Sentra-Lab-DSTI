import { useMemo, useState } from 'react';
import { getMockRisks } from '../../services/moduleServices';
import { DATA_ORIGINS } from '../../utils/constants';
import { Card, CardContent, DataOriginBadge, RiskBadge } from '../atoms';
import { PageHeader } from '../molecules';

const BAR_COLORS = {
  kritis: 'bg-risk-critical',
  tinggi: 'bg-risk-high',
  sedang: 'bg-risk-medium',
  rendah: 'bg-risk-low',
};

export function RisksPage() {
  const risks = useMemo(() => getMockRisks(), []);
  const [levelFilter, setLevelFilter] = useState('');

  const filtered = useMemo(() => {
    const sorted = [...risks].sort((a, b) => b.risk_score - a.risk_score);
    if (!levelFilter) return sorted;
    return sorted.filter((item) => item.risk_level === levelFilter);
  }, [risks, levelFilter]);

  const avgScore = useMemo(() => {
    if (!risks.length) return 0;
    return Math.round((risks.reduce((s, r) => s + r.risk_score, 0) / risks.length) * 10) / 10;
  }, [risks]);

  const highCount = risks.filter((r) => r.risk_level === 'kritis' || r.risk_level === 'tinggi').length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Risiko"
        description="Pemeringkatan skor risiko aset berdasarkan komponen kerentanan (V), kritikalitas (K), dan downtime (U)."
        actions={<DataOriginBadge origin={DATA_ORIGINS.DERIVED_LAB} />}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card>
          <CardContent className="pt-5">
            <p className="text-[12px] font-medium text-ink-muted">Rata-rata skor risiko</p>
            <p className="tabular-nums mt-1.5 text-[28px] font-bold leading-none text-ink">
              {avgScore}
              <span className="ml-1 text-[13px] font-medium text-ink-muted">/ 100</span>
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-[12px] font-medium text-ink-muted">Aset prioritas (Tinggi / Kritis)</p>
            <p className="tabular-nums mt-1.5 text-[28px] font-bold leading-none text-ink">
              {highCount}
              <span className="ml-1 text-[13px] font-medium text-ink-muted">dari {risks.length} aset</span>
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-[12px] font-medium text-ink-muted">Formula laboratorium</p>
            <p className="tabular-nums mt-2 text-[14px] font-semibold text-teal-600 dark:text-[#5fd1c7]">
              Skor = (0,50 × V + 0,30 × K + 0,20 × U) × 100
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-[15.5px] font-bold text-ink">Peringkat risiko aset</h2>
            <p className="mt-0.5 text-[12.5px] text-ink-muted">
              Urutan prioritas penanganan berdasarkan kalkulasi terbaru sistem
            </p>
          </div>
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            aria-label="Filter tingkat risiko"
            className="h-10 rounded-lg border border-line bg-surface-card px-3 text-[13px] font-medium text-ink transition-colors hover:border-line-strong focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
          >
            <option value="">Semua tingkat</option>
            <option value="kritis">Kritis</option>
            <option value="tinggi">Tinggi</option>
            <option value="sedang">Sedang</option>
            <option value="rendah">Rendah</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left">
            <thead>
              <tr className="border-b border-line-subtle bg-surface-elevated text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                <th className="px-5 py-3">Aset</th>
                <th className="px-4 py-3 text-right">V (50%)</th>
                <th className="px-4 py-3 text-right">K (30%)</th>
                <th className="px-4 py-3 text-right">U (20%)</th>
                <th className="px-4 py-3">Tingkat</th>
                <th className="px-5 py-3">Skor akhir</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line-subtle">
              {filtered.map((item) => (
                <tr key={item.asset_id} className="transition-colors hover:bg-surface-elevated">
                  <td className="px-5 py-3.5">
                    <p className="text-[13.5px] font-semibold text-ink">{item.name}</p>
                    <p className="mt-0.5 text-[12px] text-ink-muted">
                      {item.hostname} &middot; {item.unit_name}
                    </p>
                  </td>
                  <td className="tabular-nums px-4 py-3.5 text-right text-[13px] font-medium text-ink-secondary">
                    {item.v_value.toFixed(2)}
                  </td>
                  <td className="tabular-nums px-4 py-3.5 text-right text-[13px] font-medium text-ink-secondary">
                    {item.k_value.toFixed(2)}
                  </td>
                  <td className="tabular-nums px-4 py-3.5 text-right text-[13px] font-medium text-ink-secondary">
                    {item.u_value.toFixed(2)}
                  </td>
                  <td className="px-4 py-3.5">
                    <RiskBadge level={item.risk_level} />
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <span className="tabular-nums w-11 text-[13.5px] font-bold text-ink">
                        {item.risk_score.toFixed(1)}
                      </span>
                      <div className="h-2 w-28 overflow-hidden rounded-full bg-surface-muted">
                        <div
                          className={`h-full rounded-full ${BAR_COLORS[item.risk_level] || 'bg-teal-600'}`}
                          style={{ width: `${Math.min(100, item.risk_score)}%` }}
                        />
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}