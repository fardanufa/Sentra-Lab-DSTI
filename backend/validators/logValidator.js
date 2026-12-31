const {
  parsePositiveInt,
  parsePagination,
  parseOptionalTimestamp,
  parseOptionalAssetId,
} = require('../utils/queryParams');
const HttpError = require('../utils/httpError');

function validateLogQuery(query = {}) {
  const { page, limit } = parsePagination(query, 20, 100);
  const asset_id = parseOptionalAssetId(query.asset_id);
  const unit_id = query.unit_id !== undefined && query.unit_id !== ''
    ? parsePositiveInt(query.unit_id, 'unit_id')
    : undefined;
  const source = typeof query.source === 'string' && query.source.trim()
    ? query.source.trim().toLowerCase().slice(0, 40)
    : undefined;
  const search = typeof query.search === 'string' && query.search.trim()
    ? query.search.trim().slice(0, 120)
    : undefined;
  const from = parseOptionalTimestamp(query.from, 'from');
  const to = parseOptionalTimestamp(query.to, 'to');

  if (from && to && new Date(from) > new Date(to)) {
    throw new HttpError(400, 'Parameter from tidak boleh lebih besar dari to', 'VALIDATION_ERROR');
  }

  return { page, limit, asset_id, unit_id, source, search, from, to };
}

module.exports = {
  validateLogQuery,
};
