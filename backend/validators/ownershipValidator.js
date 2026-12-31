const {
  parsePositiveInt,
  parsePagination,
  parseOptionalAssetId,
  parseOptionalTimestamp,
} = require('../utils/queryParams');
const HttpError = require('../utils/httpError');

const VALID_ACTIONS = ['claim', 'release'];
const VALID_STATUSES = ['pending', 'approved', 'rejected'];
const REVIEW_STATUSES = ['approved', 'rejected'];

function parseRequestId(rawId) {
  return parsePositiveInt(rawId, 'id');
}

function validateOwnershipQuery(query = {}) {
  const { page, limit } = parsePagination(query, 20, 100);
  const asset_id = parseOptionalAssetId(query.asset_id);
  const requester_id = query.requester_id !== undefined && query.requester_id !== ''
    ? parsePositiveInt(query.requester_id, 'requester_id')
    : undefined;
  const unit_id = query.unit_id !== undefined && query.unit_id !== ''
    ? parsePositiveInt(query.unit_id, 'unit_id')
    : undefined;

  let action;
  if (query.action !== undefined && query.action !== '') {
    action = String(query.action).trim().toLowerCase();
    if (!VALID_ACTIONS.includes(action)) {
      throw new HttpError(400, 'Parameter action harus claim atau release', 'VALIDATION_ERROR');
    }
  }

  let status;
  if (query.status !== undefined && query.status !== '') {
    status = String(query.status).trim().toLowerCase();
    if (!VALID_STATUSES.includes(status)) {
      throw new HttpError(
        400,
        'Parameter status harus pending, approved, atau rejected',
        'VALIDATION_ERROR'
      );
    }
  }

  const from = parseOptionalTimestamp(query.from, 'from');
  const to = parseOptionalTimestamp(query.to, 'to');
  if (from && to && new Date(from) > new Date(to)) {
    throw new HttpError(400, 'Parameter from tidak boleh lebih besar dari to', 'VALIDATION_ERROR');
  }

  return { page, limit, asset_id, requester_id, unit_id, action, status, from, to };
}

function validateCreateOwnershipRequest(body = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Body request harus berupa objek JSON', 'VALIDATION_ERROR');
  }

  const asset_id = parseOptionalAssetId(body.asset_id);
  if (!asset_id) {
    throw new HttpError(400, 'asset_id wajib diisi', 'VALIDATION_ERROR');
  }

  const action = typeof body.action === 'string' ? body.action.trim().toLowerCase() : '';
  if (!VALID_ACTIONS.includes(action)) {
    throw new HttpError(400, 'action wajib bernilai claim atau release', 'VALIDATION_ERROR');
  }

  const reason = typeof body.reason === 'string' ? body.reason.trim() : '';
  if (reason.length < 5) {
    throw new HttpError(400, 'reason wajib diisi minimal 5 karakter', 'VALIDATION_ERROR');
  }
  if (reason.length > 1000) {
    throw new HttpError(400, 'reason maksimal 1000 karakter', 'VALIDATION_ERROR');
  }

  return { asset_id, action, reason };
}

function validateReviewOwnershipRequest(body = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Body request harus berupa objek JSON', 'VALIDATION_ERROR');
  }

  const status = typeof body.status === 'string' ? body.status.trim().toLowerCase() : '';
  if (!REVIEW_STATUSES.includes(status)) {
    throw new HttpError(400, 'status review wajib bernilai approved atau rejected', 'VALIDATION_ERROR');
  }

  let review_note = null;
  if (body.review_note !== undefined && body.review_note !== null && body.review_note !== '') {
    if (typeof body.review_note !== 'string') {
      throw new HttpError(400, 'review_note harus berupa teks', 'VALIDATION_ERROR');
    }
    const trimmed = body.review_note.trim();
    if (trimmed.length > 1000) {
      throw new HttpError(400, 'review_note maksimal 1000 karakter', 'VALIDATION_ERROR');
    }
    review_note = trimmed || null;
  }

  return { status, review_note };
}

module.exports = {
  VALID_ACTIONS,
  VALID_STATUSES,
  parseRequestId,
  validateOwnershipQuery,
  validateCreateOwnershipRequest,
  validateReviewOwnershipRequest,
};
