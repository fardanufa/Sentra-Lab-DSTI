const HttpError = require('../utils/httpError');
const assetRepository = require('../repositories/assetRepository');
const uptimeRepository = require('../repositories/uptimeRepository');
const auditService = require('./auditService');

async function getUptime({ user, filters, req }) {
  const effectiveFilters = { ...filters };

  if (user.role !== 'admin') {
    if (filters.unit_id !== undefined && Number(filters.unit_id) !== Number(user.unit_id)) {
      await auditService.recordAccessDenied({
        req,
        entity: 'uptime_check',
        entityId: null,
        reason: `cross_unit_uptime:${filters.unit_id}`,
      });
      throw new HttpError(403, 'Akses ditolak untuk data uptime unit lain', 'FORBIDDEN_UNIT');
    }

    if (filters.asset_id) {
      const asset = await assetRepository.findById(filters.asset_id);
      if (asset && Number(asset.unit_id) !== Number(user.unit_id)) {
        await auditService.recordAccessDenied({
          req,
          entity: 'uptime_check',
          entityId: asset.id,
          reason: `cross_unit_asset_uptime:${asset.unit_id}`,
        });
        throw new HttpError(403, 'Akses ditolak untuk data uptime aset unit lain', 'FORBIDDEN_UNIT');
      }
    }

    effectiveFilters.unit_id = user.unit_id;
  }

  const [{ rows, total }, summary] = await Promise.all([
    uptimeRepository.listUptimeChecks(effectiveFilters),
    uptimeRepository.getAssetUptimeSummary(effectiveFilters),
  ]);

  const monitored = summary.filter((item) => item.total_checks > 0);
  const overallTotals = monitored.reduce(
    (acc, item) => ({
      total_checks: acc.total_checks + item.total_checks,
      online_checks: acc.online_checks + item.online_checks,
      offline_checks: acc.offline_checks + item.offline_checks,
      online_now: acc.online_now + (item.current_status === 'online' ? 1 : 0),
      offline_now: acc.offline_now + (item.current_status === 'offline' ? 1 : 0),
    }),
    { total_checks: 0, online_checks: 0, offline_checks: 0, online_now: 0, offline_now: 0 }
  );

  const overallAvailability = overallTotals.total_checks > 0
    ? Math.round((overallTotals.online_checks / overallTotals.total_checks) * 10000) / 100
    : null;

  return {
    data: rows,
    summary: {
      window_hours: effectiveFilters.window_hours,
      data_origin: 'DERIVED_LAB',
      overall: {
        ...overallTotals,
        monitored_assets: monitored.length,
        availability_pct: overallAvailability,
      },
      assets: summary,
    },
    pagination: {
      page: effectiveFilters.page,
      limit: effectiveFilters.limit,
      total,
      total_pages: Math.ceil(total / effectiveFilters.limit) || 1,
    },
  };
}

module.exports = {
  getUptime,
};
