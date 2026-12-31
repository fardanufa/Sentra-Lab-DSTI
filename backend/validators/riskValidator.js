const {
  parsePositiveInt,
  parsePagination,
  parseOptionalAssetId,
} = require('../utils/queryParams');
const HttpError = require('../utils/httpError');

const VALID_RISK_LEVELS = ['rendah', 'sedang', 'tinggi', 'kritis', 'belum_tersedia'];

function validateRiskQuery(query = {}) {
  const { page, limit } = parsePagination(query, 20, 100);
  const asset_id = parseOptionalAssetId(query.asset_id);
  const unit_id = query.unit_id !== undefined && query.unit_id !== ''
    ? parsePositiveInt(query.unit_id, 'unit_id')
    : undefined;

  let risk_level;
  if (query.risk_level !== undefined && query.risk_level !== '') {
    risk_level = String(query.risk_level).trim().toLowerCase();
    if (!VALID_RISK_LEVELS.includes(risk_level)) {
      throw new HttpError(
        400,
        'Parameter risk_level harus rendah, sedang, tinggi, kritis, atau belum_tersedia',
        'VALIDATION_ERROR'
      );
    }
  }

  const search = typeof query.search === 'string' && query.search.trim()
    ? query.search.trim().slice(0, 120)
    : undefined;

  return { page, limit, asset_id, unit_id, risk_level, search };
}

function validateRiskAssetId(rawId) {
  const assetId = parseOptionalAssetId(rawId);
  if (!assetId) {
    throw new HttpError(400, 'asset_id wajib diisi', 'VALIDATION_ERROR');
  }
  return assetId;
}

module.exports = {
  VALID_RISK_LEVELS,
  validateRiskQuery,
  validateRiskAssetId,
};
