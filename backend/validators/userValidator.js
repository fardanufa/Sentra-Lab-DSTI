const { parsePositiveInt, parsePagination } = require('../utils/queryParams');
const HttpError = require('../utils/httpError');

const VALID_ROLES = ['admin', 'pic', 'viewer'];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function parseUserId(rawId) {
  return parsePositiveInt(rawId, 'id');
}

function validateUserQuery(query = {}) {
  const { page, limit } = parsePagination(query, 50, 100);
  const unit_id = query.unit_id !== undefined && query.unit_id !== ''
    ? parsePositiveInt(query.unit_id, 'unit_id')
    : undefined;

  let role;
  if (query.role !== undefined && query.role !== '') {
    role = String(query.role).trim().toLowerCase();
    if (!VALID_ROLES.includes(role)) {
      throw new HttpError(400, 'Parameter role harus admin, pic, atau viewer', 'VALIDATION_ERROR');
    }
  }

  let is_active;
  if (query.is_active !== undefined && query.is_active !== '') {
    const raw = String(query.is_active).trim().toLowerCase();
    if (raw === 'true') is_active = true;
    else if (raw === 'false') is_active = false;
    else throw new HttpError(400, 'Parameter is_active harus true atau false', 'VALIDATION_ERROR');
  }

  const search = typeof query.search === 'string' && query.search.trim()
    ? query.search.trim().slice(0, 120)
    : undefined;

  return { page, limit, unit_id, role, is_active, search };
}

function validateCreateUser(body = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Body request harus berupa objek JSON', 'VALIDATION_ERROR');
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (name.length < 2 || name.length > 120) {
    throw new HttpError(400, 'Nama wajib diisi (2-120 karakter)', 'VALIDATION_ERROR');
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!email || email.length > 160 || !EMAIL_PATTERN.test(email)) {
    throw new HttpError(400, 'Format email tidak valid', 'VALIDATION_ERROR');
  }

  const password = typeof body.password === 'string' ? body.password : '';
  if (password.length < 8 || password.length > 200) {
    throw new HttpError(400, 'Password wajib minimal 8 karakter', 'VALIDATION_ERROR');
  }

  const role = typeof body.role === 'string' ? body.role.trim().toLowerCase() : 'viewer';
  if (!VALID_ROLES.includes(role)) {
    throw new HttpError(400, 'role wajib bernilai admin, pic, atau viewer', 'VALIDATION_ERROR');
  }

  const unit_id = parsePositiveInt(body.unit_id, 'unit_id');
  const is_active = body.is_active === undefined ? true : Boolean(body.is_active);

  return { name, email, password, role, unit_id, is_active };
}

function validateUpdateUser(body = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Body request harus berupa objek JSON', 'VALIDATION_ERROR');
  }

  const updates = {};

  if (Object.prototype.hasOwnProperty.call(body, 'name')) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (name.length < 2 || name.length > 120) {
      throw new HttpError(400, 'Nama wajib 2-120 karakter', 'VALIDATION_ERROR');
    }
    updates.name = name;
  }

  if (Object.prototype.hasOwnProperty.call(body, 'email')) {
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    if (!email || email.length > 160 || !EMAIL_PATTERN.test(email)) {
      throw new HttpError(400, 'Format email tidak valid', 'VALIDATION_ERROR');
    }
    updates.email = email;
  }

  if (Object.prototype.hasOwnProperty.call(body, 'role')) {
    const role = typeof body.role === 'string' ? body.role.trim().toLowerCase() : '';
    if (!VALID_ROLES.includes(role)) {
      throw new HttpError(400, 'role wajib bernilai admin, pic, atau viewer', 'VALIDATION_ERROR');
    }
    updates.role = role;
  }

  if (Object.prototype.hasOwnProperty.call(body, 'unit_id')) {
    updates.unit_id = parsePositiveInt(body.unit_id, 'unit_id');
  }

  if (Object.prototype.hasOwnProperty.call(body, 'is_active')) {
    if (typeof body.is_active !== 'boolean') {
      throw new HttpError(400, 'is_active harus boolean', 'VALIDATION_ERROR');
    }
    updates.is_active = body.is_active;
  }

  if (Object.prototype.hasOwnProperty.call(body, 'password')) {
    const password = typeof body.password === 'string' ? body.password : '';
    if (password.length < 8 || password.length > 200) {
      throw new HttpError(400, 'Password baru wajib minimal 8 karakter', 'VALIDATION_ERROR');
    }
    updates.password = password;
  }

  if (Object.keys(updates).length === 0) {
    throw new HttpError(400, 'Tidak ada field valid untuk diperbarui', 'VALIDATION_ERROR');
  }

  return updates;
}

module.exports = {
  VALID_ROLES,
  parseUserId,
  validateUserQuery,
  validateCreateUser,
  validateUpdateUser,
};
