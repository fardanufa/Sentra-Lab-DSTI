const HttpError = require('../utils/httpError');
const dashboardRepository = require('../repositories/dashboardRepository');
const riskRepository = require('../repositories/riskRepository');
const { calculateRisk } = require('../utils/riskFormula');
const auditService = require('./auditService');

function summarizeRiskLevels(rows) {
  const counts = {
    kritis: 0,
    tinggi: 0,
    sedang: 0,
    rendah: 0,
    belum_tersedia: 0,
  };

  for (const row of rows) {
    const hasStored = row.assessment_id !== null && row.assessment_id !== undefined;
    const riskLevel = hasStored
      ? row.risk_level
      : calculateRisk({
        criticality: row.criticality,
        maxOpenVulnScore: row.max_open_vuln_score,
        totalChecks: row.total_checks_24h,
        failedChecks: row.failed_checks_24h,
      }).risk_level;

    if (riskLevel && Object.prototype.hasOwnProperty.call(counts, riskLevel)) {
      counts[riskLevel] += 1;
    } else {
      counts.belum_tersedia += 1;
    }
  }

  return counts;
}

async function getDashboardSummary({ user, filters, req }) {
  let effectiveUnitId = filters.unit_id;

  if (user.role !== 'admin') {
    if (filters.unit_id !== undefined && Number(filters.unit_id) !== Number(user.unit_id)) {
      await auditService.recordAccessDenied({
        req,
        entity: 'dashboard',
        entityId: null,
        reason: `cross_unit_dashboard:${filters.unit_id}`,
      });
      throw new HttpError(403, 'Akses ditolak untuk ringkasan unit lain', 'FORBIDDEN_UNIT');
    }
    effectiveUnitId = user.unit_id;
  }

  const [
    totalAssets,
    services,
    hourlyTraffic,
    riskRows,
    openVulnerabilities,
    pendingOwnershipRequests,
  ] = await Promise.all([
    dashboardRepository.getAssetCount(effectiveUnitId),
    dashboardRepository.getMonitoredServices(effectiveUnitId),
    dashboardRepository.getHourlyTraffic(effectiveUnitId, filters.hours),
    riskRepository.listLatestRisks({ unit_id: effectiveUnitId }),
    dashboardRepository.getOpenVulnerabilityCount(effectiveUnitId),
    dashboardRepository.getPendingOwnershipCount(effectiveUnitId),
  ]);

  const riskCounts = summarizeRiskLevels(riskRows);
  const onlineServicesCount = services.filter((item) => item.status === 'online').length;
  const highOrCriticalRiskCount = riskCounts.kritis + riskCounts.tinggi;

  return {
    data_origin: 'DERIVED_LAB',
    updated_at: new Date().toISOString(),
    monitored_services: services.length,
    source_label: 'laboratorium',
    kpis: {
      total_assets: {
        value: totalAssets,
        data_origin: 'SYNTHETIC',
      },
      online_services: {
        value: onlineServicesCount,
        total: services.length,
        data_origin: 'DERIVED_LAB',
      },
      high_or_critical_risk: {
        value: highOrCriticalRiskCount,
        data_origin: 'DERIVED_LAB',
      },
    },
    open_vulnerabilities: {
      value: openVulnerabilities,
      data_origin: 'SYNTHETIC',
    },
    pending_ownership_requests: {
      value: pendingOwnershipRequests,
      data_origin: 'SYNTHETIC',
    },
    unscored_risk_assets: {
      value: riskCounts.belum_tersedia,
      data_origin: 'DERIVED_LAB',
    },
    hourly_traffic: {
      window_hours: filters.hours,
      data_origin: 'DERIVED_LAB',
      series: hourlyTraffic.map((row) => ({
        hour: row.hour,
        bucket_at: row.bucket_at,
        requests: row.requests,
      })),
    },
    risk_distribution: {
      data_origin: 'DERIVED_LAB',
      items: [
        { level: 'kritis', count: riskCounts.kritis },
        { level: 'tinggi', count: riskCounts.tinggi },
        { level: 'sedang', count: riskCounts.sedang },
        { level: 'rendah', count: riskCounts.rendah },
      ],
    },
    services: {
      data_origin: 'OBSERVED_LAB',
      items: services.map((row) => ({
        id: row.id,
        name: row.name,
        hostname: row.hostname,
        unit_id: row.unit_id,
        unit_code: row.unit_code,
        unit_name: row.unit_name,
        agent_name: row.agent_name,
        status: row.status || 'unknown',
        response_ms: row.response_ms !== null ? Number(row.response_ms) : null,
        http_status: row.http_status !== null ? Number(row.http_status) : null,
        last_checked_at: row.last_checked_at || null,
      })),
    },
  };
}

module.exports = {
  summarizeRiskLevels,
  getDashboardSummary,
};
