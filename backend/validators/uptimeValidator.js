const {
  parsePositiveInt,
  parsePagination,
  parseOptionalTimestamp,
  parseOptionalAssetId,
} = require('../utils/queryParams');
const HttpError = require('../utils/httpError');

const VALID_STATUSES = ['online', 'offline'];

function validateUptimeQuery(query = {}) {
  const { page, limit } = parsePagination(query, 20, 100);
  const asset_id = parseOptionalAssetId(query.asset_id);
  const unit_id = query.unit_id !== undefined && query.unit_id !== ''
    ? parsePositiveInt(query.unit_id, 'unit_id')
    : undefined;

  let status;
  if (query.status !== undefined && query.status !== '') {
    status = String(query.status).trim().toLowerCase();
    if (!VALID_STATUSES.includes(status)) {
      throw new HttpError(400, 'Parameter status harus online atau offline', 'VALIDATION_ERROR');
    }
  }

  const from = parseOptionalTimestamp(query.from, 'from');
  const to = parseOptionalTimestamp(query.to, 'to');
  if (from && to && new Date(from) > new Date(to)) {
    throw new HttpError(400, 'Parameter from tidak boleh lebih besar dari to', 'VALIDATION_ERROR');
  }

  const windowHours = query.hours !== undefined && query.hours !== ''
    ? Math.min(parsePositiveInt(query.hours, 'hours'), 720)
    : 24;

  return { page, limit, asset_id, unit_id, status, from, to, window_hours: windowHours };
}

module.exports = {
  VALID_STATUSES,
  validateUptimeQuery,
};
