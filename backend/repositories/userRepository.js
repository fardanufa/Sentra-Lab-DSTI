const db = require('../utils/db');

const USER_WITH_UNIT_SQL = `
  SELECT
    u.id,
    u.unit_id,
    un.code AS unit_code,
    un.name AS unit_name,
    u.name,
    u.email,
    u.password_hash,
    u.role,
    u.is_active,
    u.created_at,
    u.updated_at
  FROM users u
  JOIN units un ON un.id = u.unit_id
`;

const ALLOWED_UPDATE_COLUMNS = [
  'name',
  'email',
  'password_hash',
  'role',
  'unit_id',
  'is_active',
];

async function findByEmail(email, client = null) {
  const executor = client || db;
  const result = await executor.query(
    `${USER_WITH_UNIT_SQL} WHERE LOWER(u.email) = LOWER($1) LIMIT 1`,
    [email]
  );
  return result.rows[0] || null;
}

async function findByEmailPrefixUnique(prefix) {
  const result = await db.query(
    `${USER_WITH_UNIT_SQL} WHERE LOWER(SPLIT_PART(u.email, '@', 1)) = LOWER($1) LIMIT 2`,
    [prefix]
  );
  return result.rows.length === 1 ? result.rows[0] : null;
}

async function findById(id, client = null) {
  const executor = client || db;
  const result = await executor.query(
    `${USER_WITH_UNIT_SQL} WHERE u.id = $1 LIMIT 1`,
    [id]
  );
  return result.rows[0] || null;
}

function buildUserFilters(filters) {
  const clauses = [];
  const params = [];

  if (filters.unit_id !== undefined) {
    params.push(filters.unit_id);
    clauses.push(`u.unit_id = $${params.length}`);
  }
  if (filters.role) {
    params.push(filters.role);
    clauses.push(`u.role = $${params.length}`);
  }
  if (filters.is_active !== undefined) {
    params.push(filters.is_active);
    clauses.push(`u.is_active = $${params.length}`);
  }
  if (filters.search) {
    params.push(`%${filters.search}%`);
    clauses.push(
      `(u.name ILIKE $${params.length} OR u.email ILIKE $${params.length} OR un.name ILIKE $${params.length})`
    );
  }

  return {
    whereSql: clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '',
    params,
  };
}

async function listUsers(filters) {
  const { whereSql, params } = buildUserFilters(filters);
  const offset = (filters.page - 1) * filters.limit;

  const countResult = await db.query(
    `
      SELECT COUNT(*)::int AS total
      FROM users u
      JOIN units un ON un.id = u.unit_id
      ${whereSql}
    `,
    params
  );

  const dataParams = [...params, filters.limit, offset];
  const dataResult = await db.query(
    `
      SELECT
        u.id,
        u.unit_id,
        un.code AS unit_code,
        un.name AS unit_name,
        u.name,
        u.email,
        u.role,
        u.is_active,
        u.created_at,
        u.updated_at
      FROM users u
      JOIN units un ON un.id = u.unit_id
      ${whereSql}
      ORDER BY u.id ASC
      LIMIT $${dataParams.length - 1}
      OFFSET $${dataParams.length}
    `,
    dataParams
  );

  return {
    rows: dataResult.rows,
    total: countResult.rows[0].total,
  };
}

async function createUser(data, client = null) {
  const executor = client || db;
  const result = await executor.query(
    `
      INSERT INTO users (unit_id, name, email, password_hash, role, is_active)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id
    `,
    [
      data.unit_id,
      data.name,
      data.email,
      data.password_hash,
      data.role,
      data.is_active !== false,
    ]
  );
  return findById(result.rows[0].id, executor);
}

async function updateUser(id, updates, client) {
  const sets = [];
  const params = [];

  for (const col of ALLOWED_UPDATE_COLUMNS) {
    if (Object.prototype.hasOwnProperty.call(updates, col)) {
      params.push(updates[col]);
      sets.push(`${col} = $${params.length}`);
    }
  }

  sets.push('updated_at = now()');
  params.push(id);

  await client.query(
    `UPDATE users SET ${sets.join(', ')} WHERE id = $${params.length}`,
    params
  );
  return findById(id, client);
}

module.exports = {
  findByEmail,
  findByEmailPrefixUnique,
  findById,
  listUsers,
  createUser,
  updateUser,
};
