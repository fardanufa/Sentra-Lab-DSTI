const db = require('../utils/db');

const REQUEST_SELECT_SQL = `
  SELECT
    o.id,
    o.asset_id,
    a.name AS asset_name,
    a.hostname,
    a.unit_id AS asset_unit_id,
    au.code AS asset_unit_code,
    o.requester_id,
    ru.name AS requester_name,
    ru.email AS requester_email,
    ru.unit_id AS requester_unit_id,
    rqu.code AS requester_unit_code,
    o.action,
    o.reason,
    o.status,
    o.reviewer_id,
    rv.name AS reviewer_name,
    o.review_note,
    o.data_origin,
    o.created_at,
    o.reviewed_at
  FROM ownership_requests o
  JOIN assets a ON a.id = o.asset_id
  JOIN units au ON au.id = a.unit_id
  JOIN users ru ON ru.id = o.requester_id
  JOIN units rqu ON rqu.id = ru.unit_id
  LEFT JOIN users rv ON rv.id = o.reviewer_id
`;

function buildOwnershipFilters(filters) {
  const clauses = [];
  const params = [];

  if (filters.scope_unit_id !== undefined && filters.scope_requester_id !== undefined) {
    params.push(filters.scope_unit_id, filters.scope_requester_id);
    clauses.push(`(a.unit_id = $${params.length - 1} OR o.requester_id = $${params.length})`);
  }
  if (filters.asset_id) {
    params.push(filters.asset_id);
    clauses.push(`o.asset_id = $${params.length}`);
  }
  if (filters.requester_id !== undefined) {
    params.push(filters.requester_id);
    clauses.push(`o.requester_id = $${params.length}`);
  }
  if (filters.unit_id !== undefined) {
    params.push(filters.unit_id);
    clauses.push(`a.unit_id = $${params.length}`);
  }
  if (filters.action) {
    params.push(filters.action);
    clauses.push(`o.action = $${params.length}`);
  }
  if (filters.status) {
    params.push(filters.status);
    clauses.push(`o.status = $${params.length}`);
  }
  if (filters.from) {
    params.push(filters.from);
    clauses.push(`o.created_at >= $${params.length}::timestamptz`);
  }
  if (filters.to) {
    params.push(filters.to);
    clauses.push(`o.created_at <= $${params.length}::timestamptz`);
  }

  return {
    whereSql: clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '',
    params,
  };
}

async function listRequests(filters) {
  const { whereSql, params } = buildOwnershipFilters(filters);
  const offset = (filters.page - 1) * filters.limit;

  const countResult = await db.query(
    `
      SELECT COUNT(*)::int AS total
      FROM ownership_requests o
      JOIN assets a ON a.id = o.asset_id
      ${whereSql}
    `,
    params
  );

  const dataParams = [...params, filters.limit, offset];
  const dataResult = await db.query(
    `
      ${REQUEST_SELECT_SQL}
      ${whereSql}
      ORDER BY o.created_at DESC, o.id DESC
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

async function findById(id, client = null) {
  const executor = client || db;
  const result = await executor.query(
    `${REQUEST_SELECT_SQL} WHERE o.id = $1 LIMIT 1`,
    [id]
  );
  return result.rows[0] || null;
}

async function lockById(id, client) {
  const result = await client.query(
    'SELECT id, status FROM ownership_requests WHERE id = $1 FOR UPDATE',
    [id]
  );
  return result.rows[0] || null;
}

async function findPendingDuplicate({ assetId, requesterId, action }, client) {
  const result = await client.query(
    `
      SELECT id
      FROM ownership_requests
      WHERE asset_id = $1
        AND requester_id = $2
        AND action = $3
        AND status = 'pending'
      LIMIT 1
    `,
    [assetId, requesterId, action]
  );
  return result.rows[0] || null;
}

async function createRequest({ asset_id, requester_id, action, reason }, client) {
  const result = await client.query(
    `
      INSERT INTO ownership_requests (asset_id, requester_id, action, reason, status, data_origin)
      VALUES ($1, $2, $3, $4, 'pending', 'SYNTHETIC')
      RETURNING id
    `,
    [asset_id, requester_id, action, reason]
  );
  return findById(result.rows[0].id, client);
}

async function reviewRequest({ id, status, reviewer_id, review_note }, client) {
  await client.query(
    `
      UPDATE ownership_requests
      SET status = $1,
          reviewer_id = $2,
          review_note = $3,
          reviewed_at = now()
      WHERE id = $4
    `,
    [status, reviewer_id, review_note, id]
  );
  return findById(id, client);
}

module.exports = {
  listRequests,
  findById,
  lockById,
  findPendingDuplicate,
  createRequest,
  reviewRequest,
};
