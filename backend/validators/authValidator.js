const HttpError = require('../utils/httpError');
const { parsePositiveInt } = require('../utils/queryParams');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_PATTERN = /^[a-z0-9][a-z0-9._-]{1,63}$/;

function validateLoginInput(body) {
  const payload = body && typeof body === 'object' ? body : {};
  const rawIdentifier = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const password = typeof payload.password === 'string' ? payload.password : '';

  const isEmail = EMAIL_PATTERN.test(rawIdentifier);
  const isUsername = !rawIdentifier.includes('@') && USERNAME_PATTERN.test(rawIdentifier);

  if (!rawIdentifier || rawIdentifier.length > 160 || (!isEmail && !isUsername)) {
    throw new HttpError(400, 'Format email atau username tidak valid', 'VALIDATION_ERROR');
  }

  if (!password || password.length > 200) {
    throw new HttpError(400, 'Password wajib diisi', 'VALIDATION_ERROR');
  }

  return { email: rawIdentifier, password };
}

function validateRegisterInput(body) {
  const payload = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const name = typeof payload.name === 'string' ? payload.name.trim() : '';
  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const password = typeof payload.password === 'string' ? payload.password : '';

  if (name.length < 2 || name.length > 120) {
    throw new HttpError(400, 'Username minimal 2 karakter (maksimal 120 karakter)', 'VALIDATION_ERROR');
  }
  if (!email || email.length > 160 || !EMAIL_PATTERN.test(email)) {
    throw new HttpError(400, 'Format email tidak valid', 'VALIDATION_ERROR');
  }
  if (password.length < 8 || password.length > 200) {
    throw new HttpError(400, 'Kata sandi minimal 8 karakter', 'VALIDATION_ERROR');
  }
  const unit_id = parsePositiveInt(payload.unit_id, 'unit_id');

  return { name, email, password, unit_id };
}

module.exports = {
  validateLoginInput,
  validateRegisterInput,
};
