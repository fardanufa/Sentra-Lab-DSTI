const authService = require('../services/authService');
const HttpError = require('../utils/httpError');

function extractBearerToken(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return null;
  }
  const token = header.slice('Bearer '.length).trim();
  return token || null;
}

function requireAuth(req, res, next) {
  try {
    const token = extractBearerToken(req);
    if (!token) {
      throw new HttpError(401, 'Autentikasi diperlukan', 'AUTH_REQUIRED');
    }
    req.user = authService.verifyAccessToken(token);
    return next();
  } catch (err) {
    return next(err);
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new HttpError(401, 'Autentikasi diperlukan', 'AUTH_REQUIRED'));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new HttpError(403, 'Akses ditolak', 'FORBIDDEN_ROLE'));
    }
    return next();
  };
}

function canAccessUnit(user, targetUnitId) {
  if (!user) return false;
  if (user.role === 'admin') return true;
  return Number(targetUnitId) === Number(user.unit_id);
}

function requireUnitAccess(getUnitId) {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        throw new HttpError(401, 'Autentikasi diperlukan', 'AUTH_REQUIRED');
      }
      if (req.user.role === 'admin') {
        return next();
      }
      const targetUnitId = await getUnitId(req);
      if (targetUnitId == null) {
        throw new HttpError(404, 'Tidak ditemukan', 'NOT_FOUND');
      }
      if (!canAccessUnit(req.user, targetUnitId)) {
        throw new HttpError(403, 'Akses ditolak untuk unit lain', 'FORBIDDEN_UNIT');
      }
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

module.exports = {
  requireAuth,
  requireRole,
  requireUnitAccess,
  canAccessUnit,
};
