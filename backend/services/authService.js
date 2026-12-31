const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userRepository = require('../repositories/userRepository');
const unitRepository = require('../repositories/unitRepository');
const auditService = require('./auditService');
const db = require('../utils/db');
const HttpError = require('../utils/httpError');

const VALID_ROLES = new Set(['admin', 'pic', 'viewer']);
let dummyHash = null;

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new HttpError(500, 'JWT_SECRET belum dikonfigurasi (minimal 32 karakter)');
  }
  return secret;
}

function getDummyHash() {
  if (!dummyHash) {
    dummyHash = bcrypt.hashSync('__sentra_dummy_password__', 10);
  }
  return dummyHash;
}

function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    unit_id: user.unit_id,
    unit_code: user.unit_code,
    unit_name: user.unit_name,
    is_active: user.is_active !== false,
  };
}

function signAccessToken(user) {
  const payload = {
    sub: user.id,
    role: user.role,
    unit_id: user.unit_id,
    email: user.email,
    name: user.name,
  };

  return jwt.sign(payload, getJwtSecret(), {
    algorithm: 'HS256',
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  });
}

function verifyAccessToken(token) {
  let decoded;
  try {
    decoded = jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
  } catch (err) {
    if (err instanceof HttpError) throw err;
    throw new HttpError(401, 'Token tidak valid atau kedaluwarsa', 'INVALID_TOKEN');
  }

  const userId = Number(decoded.sub);
  const unitId = Number(decoded.unit_id);
  if (
    !Number.isInteger(userId) || userId <= 0
    || !Number.isInteger(unitId) || unitId <= 0
    || !VALID_ROLES.has(decoded.role)
  ) {
    throw new HttpError(401, 'Token tidak valid', 'INVALID_TOKEN');
  }

  return {
    id: userId,
    role: decoded.role,
    unit_id: unitId,
    email: decoded.email,
    name: decoded.name,
  };
}

async function login(identifier, password) {
  const user = identifier.includes('@')
    ? await userRepository.findByEmail(identifier)
    : await userRepository.findByEmailPrefixUnique(identifier);
  const hashToCheck = user && user.is_active ? user.password_hash : getDummyHash();
  const isPasswordValid = await bcrypt.compare(password, hashToCheck);

  if (!user || !user.is_active || !isPasswordValid) {
    throw new HttpError(401, 'Email/username atau kata sandi salah', 'INVALID_CREDENTIALS');
  }

  const token = signAccessToken(user);
  return {
    token,
    user: toPublicUser(user),
  };
}

async function register({ name, email, password, unit_id }) {
  try {
    return await db.withTransaction(async (client) => {
      const unit = await unitRepository.findById(unit_id, client);
      if (!unit) {
        throw new HttpError(400, 'Unit kerja tidak valid', 'INVALID_REFERENCE');
      }

      const existing = await userRepository.findByEmail(email, client);
      if (existing) {
        throw new HttpError(409, 'Email sudah terdaftar. Silakan masuk menggunakan akun tersebut.', 'DUPLICATE_EMAIL');
      }

      const passwordHash = await bcrypt.hash(password, 10);
      // Registrasi mandiri selalu mendapatkan role viewer demi keamanan RBAC.
      const created = await userRepository.createUser(
        {
          name,
          email,
          password_hash: passwordHash,
          role: 'viewer',
          unit_id: unit.id,
          is_active: true,
        },
        client
      );

      await auditService.recordAudit({
        actorId: created.id,
        action: 'user.registered',
        entity: 'user',
        entityId: created.id,
        detail: {
          name: created.name,
          email: created.email,
          role: created.role,
          unit_id: created.unit_id,
        },
        client,
      });

      const token = signAccessToken(created);
      return {
        token,
        user: toPublicUser(created),
      };
    });
  } catch (err) {
    if (err && err.code === '23505') {
      throw new HttpError(409, 'Email sudah terdaftar. Silakan masuk menggunakan akun tersebut.', 'DUPLICATE_EMAIL');
    }
    throw err;
  }
}

async function getProfile(userId) {
  const user = await userRepository.findById(userId);
  if (!user || !user.is_active) {
    throw new HttpError(401, 'Akun tidak ditemukan atau tidak aktif', 'INVALID_USER');
  }
  return toPublicUser(user);
}

module.exports = {
  VALID_ROLES,
  login,
  register,
  getProfile,
  signAccessToken,
  verifyAccessToken,
  toPublicUser,
};
