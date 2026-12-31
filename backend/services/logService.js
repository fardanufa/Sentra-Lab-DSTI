const HttpError = require('../utils/httpError');
const assetRepository = require('../repositories/assetRepository');
const logRepository = require('../repositories/logRepository');
const auditService = require('./auditService');

async function listLogs({ user, filters, req }) {
  const effectiveFilters = { ...filters };

  if (user.role !== 'admin') {
    if (filters.unit_id !== undefined && Number(filters.unit_id) !== Number(user.unit_id)) {
      await auditService.recordAccessDenied({
        req,
        entity: 'log_event',
        entityId: null,
        reason: `cross_unit_logs:${filters.unit_id}`,
      });
      throw new HttpError(403, 'Akses ditolak untuk log unit lain', 'FORBIDDEN_UNIT');
    }

    if (filters.asset_id) {
      const asset = await assetRepository.findById(filters.asset_id);
      if (asset && Number(asset.unit_id) !== Number(user.unit_id)) {
        await auditService.recordAccessDenied({
          req,
          entity: 'log_event',
          entityId: asset.id,
          reason: `cross_unit_asset_logs:${asset.unit_id}`,
        });
        throw new HttpError(403, 'Akses ditolak untuk log aset unit lain', 'FORBIDDEN_UNIT');
      }
    }

    effectiveFilters.unit_id = user.unit_id;
  }

  const { rows, total } = await logRepository.listLogs(effectiveFilters);
  return {
    data: rows,
    pagination: {
      page: effectiveFilters.page,
      limit: effectiveFilters.limit,
      total,
      total_pages: Math.ceil(total / effectiveFilters.limit) || 1,
    },
  };
}

module.exports = {
  listLogs,
};
