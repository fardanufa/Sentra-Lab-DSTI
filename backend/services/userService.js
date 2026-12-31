const bcrypt = require('bcryptjs');
const db = require('../utils/db');
const HttpError = require('../utils/httpError');
const userRepository = require('../repositories/userRepository');
const unitRepository = require('../repositories/unitRepository');
const auditService = require('./auditService');

function toSafeUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    unit_id: row.unit_id,
    unit_code: row.unit_code,
    unit_name: row.unit_name,
    is_active: row.is_active,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function mapPgError(err) {
  if (err && err.code === '23505') {
    return new HttpError(409, 'Email sudah terdaftar', 'DUPLICATE_EMAIL');
  }
  if (err && err.code === '23503') {
    return new HttpError(400, 'Unit yang dipilih tidak ditemukan', 'INVALID_REFERENCE');
  }
  return err;
}

async function listUsers({ filters }) {
  const { rows, total } = await userRepository.listUsers(filters);
  return {
    data: rows.map(toSafeUser),
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      total_pages: Math.ceil(total / filters.limit) || 1,
    },
  };
}

async function createUser({ actor, data }) {
  try {
    return await db.withTransaction(async (client) => {
      const unit = await unitRepository.findById(data.unit_id, client);
      if (!unit) {
        throw new HttpError(400, 'Unit yang dipilih tidak ditemukan', 'INVALID_REFERENCE');
      }

      const passwordHash = await bcrypt.hash(data.password, 10);
      const created = await userRepository.createUser(
        {
          name: data.name,
          email: data.email,
          password_hash: passwordHash,
          role: data.role,
          unit_id: unit.id,
          is_active: data.is_active,
        },
        client
      );

      await auditService.recordAudit({
        actorId: actor.id,
        action: 'user.created',
        entity: 'user',
        entityId: created.id,
        detail: {
          name: created.name,
          email: created.email,
          role: created.role,
          unit_id: created.unit_id,
          is_active: created.is_active,
        },
        client,
      });

      return toSafeUser(created);
    });
  } catch (err) {
    throw mapPgError(err);
  }
}

async function updateUser({ actor, id, updates }) {
  if (Number(actor.id) === Number(id)) {
    if (updates.is_active === false) {
      throw new HttpError(400, 'Admin tidak dapat menonaktifkan akun sendiri', 'SELF_LOCKOUT');
    }
    if (updates.role !== undefined && updates.role !== 'admin') {
      throw new HttpError(400, 'Admin tidak dapat menurunkan peran akun sendiri', 'SELF_DEMOTION');
    }
  }

  try {
    return await db.withTransaction(async (client) => {
      const existing = await userRepository.findById(id, client);
      if (!existing) {
        throw new HttpError(404, 'Pengguna tidak ditemukan', 'USER_NOT_FOUND');
      }

      if (updates.unit_id !== undefined) {
        const unit = await unitRepository.findById(updates.unit_id, client);
        if (!unit) {
          throw new HttpError(400, 'Unit yang dipilih tidak ditemukan', 'INVALID_REFERENCE');
        }
      }

      const dbUpdates = { ...updates };
      const passwordChanged = Object.prototype.hasOwnProperty.call(dbUpdates, 'password');
      if (passwordChanged) {
        dbUpdates.password_hash = await bcrypt.hash(dbUpdates.password, 10);
        delete dbUpdates.password;
      }

      const updated = await userRepository.updateUser(id, dbUpdates, client);
      const changes = {};
      for (const key of ['name', 'email', 'role', 'unit_id', 'is_active']) {
        if (Object.prototype.hasOwnProperty.call(updates, key) && existing[key] !== updated[key]) {
          changes[key] = { before: existing[key], after: updated[key] };
        }
      }
      if (passwordChanged) {
        changes.password = '[RESET]';
      }

      await auditService.recordAudit({
        actorId: actor.id,
        action: 'user.updated',
        entity: 'user',
        entityId: updated.id,
        detail: {
          email: updated.email,
          changes,
        },
        client,
      });

      return toSafeUser(updated);
    });
  } catch (err) {
    throw mapPgError(err);
  }
}

module.exports = {
  toSafeUser,
  listUsers,
  createUser,
  updateUser,
};
