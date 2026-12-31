const HttpError = require('./httpError');

function parsePositiveInt(value, fieldName) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new HttpError(400, `${fieldName} harus bilangan bulat positif`, 'VALIDATION_ERROR');
  }
  return parsed;
}

function parsePagination(query = {}, defaultLimit = 20, maxLimit = 100) {
  const page = query.page !== undefined && query.page !== ''
    ? parsePositiveInt(query.page, 'page')
    : 1;
  const limit = query.limit !== undefined && query.limit !== ''
    ? Math.min(parsePositiveInt(query.limit, 'limit'), maxLimit)
    : defaultLimit;
  return { page, limit };
}

function parseOptionalTimestamp(raw, fieldName) {
  if (raw === undefined || raw === null || raw === '') return undefined;
  const parsed = new Date(String(raw).trim());
  if (Number.isNaN(parsed.getTime())) {
    throw new HttpError(400, `${fieldName} harus berupa timestamp valid`, 'VALIDATION_ERROR');
  }
  return parsed.toISOString();
}

function parseOptionalAssetId(raw) {
  if (raw === undefined || raw === null || raw === '') return undefined;
  const id = String(raw).trim().toUpperCase();
  if (!/^[A-Za-z0-9_-]{3,20}$/.test(id)) {
    throw new HttpError(400, 'Format asset_id tidak valid', 'VALIDATION_ERROR');
  }
  return id;
}

module.exports = {
  parsePositiveInt,
  parsePagination,
  parseOptionalTimestamp,
  parseOptionalAssetId,
};
