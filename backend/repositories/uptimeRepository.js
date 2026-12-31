const db = require('../utils/db');

function buildUptimeFilters(filters) {
  const clauses = [];
  const params = [];

  if (filters.unit_id !== undefined) {
    params.push(filters.unit_id);
    clauses.push(`a.unit_id = $${params.length}`);
  }
  if (filters.asset_id) {
    params.push(filters.asset_id);
    clauses.push(`u.asset_id = $${params.length}`);
  }
  if (filters.status) {
    params.push(filters.status);
    clauses.push(`u.status = $${params.length}`);
  }
  if (filters.from) {
    params.push(filters.from);
    clauses.push(`u.checked_at >= $${params.length}::timestamptz`);
  }
  if (filters.to) {
    params.push(filters.to);
    clauses.push(`u.checked_at <= $${params.length}::timestamptz`);
  }

  return {
    whereSql: clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '',
    params,
  };
}

async function listUptimeChecks(filters) {
  const { whereSql, params } = buildUptimeFilters(filters);
  const offset = (filters.page - 1) * filters.limit;

  const countResult = await db.query(
    `
      SELECT COUNT(*)::int AS total
      FROM uptime_checks u
      JOIN assets a ON a.id = u.asset_id
      ${whereSql}
    `,
    params
  );

  const dataParams = [...params, filters.limit, offset];
  const dataResult = await db.query(
    `
      SELECT
        u.id,
        u.asset_id,
        a.name AS asset_name,
        a.hostname,
        a.unit_id,
        un.code AS unit_code,
        u.checked_at,
        u.status,
        u.response_ms,
        u.http_status,
        u.data_origin
      FROM uptime_checks u
      JOIN assets a ON a.id = u.asset_id
      JOIN units un ON un.id = a.unit_id
      ${whereSql}
      ORDER BY u.checked_at DESC, u.id DESC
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

async function getAssetUptimeSummary(filters) {
  const clauses = [];
  const params = [];

  if (filters.unit_id !== undefined) {
    params.push(filters.unit_id);
    clauses.push(`a.unit_id = $${params.length}`);
  }
  if (filters.asset_id) {
    params.push(filters.asset_id);
    clauses.push(`a.id = $${params.length}`);
  }

  params.push(filters.window_hours);
  const hoursParam = `$${params.length}`;
  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';

  const result = await db.query(
    `
      SELECT
        a.id AS asset_id,
        a.name AS asset_name,
        a.hostname,
        a.unit_id,
        un.code AS unit_code,
        latest.status AS current_status,
        latest.response_ms AS last_response_ms,
        latest.http_status AS last_http_status,
        latest.checked_at AS last_checked_at,
        COALESCE(stats.total_checks, 0)::int AS total_checks,
        COALESCE(stats.online_checks, 0)::int AS online_checks,
        COALESCE(stats.offline_checks, 0)::int AS offline_checks,
        CASE
          WHEN COALESCE(stats.total_checks, 0) > 0
            THEN ROUND((stats.online_checks::numeric / stats.total_checks::numeric) * 100, 2)
          ELSE NULL
        END AS availability_pct,
        stats.avg_response_ms
      FROM assets a
      JOIN units un ON un.id = a.unit_id
      LEFT JOIN LATERAL (
        SELECT status, response_ms, http_status, checked_at
        FROM uptime_checks
        WHERE asset_id = a.id
        ORDER BY checked_at DESC, id DESC
        LIMIT 1
      ) latest ON TRUE
      LEFT JOIN LATERAL (
        SELECT
          COUNT(*)::int AS total_checks,
          COUNT(*) FILTER (WHERE status = 'online')::int AS online_checks,
          COUNT(*) FILTER (WHERE status = 'offline')::int AS offline_checks,
          ROUND(AVG(response_ms) FILTER (WHERE response_ms IS NOT NULL), 2) AS avg_response_ms
        FROM uptime_checks
        WHERE asset_id = a.id
          AND checked_at >= now() - (${hoursParam} * INTERVAL '1 hour')
      ) stats ON TRUE
      ${whereSql}
      ORDER BY a.id ASC
    `,
    params
  );

  return result.rows.map((row) => ({
    ...row,
    availability_pct: row.availability_pct !== null ? Number(row.availability_pct) : null,
    avg_response_ms: row.avg_response_ms !== null ? Number(row.avg_response_ms) : null,
    data_origin: 'DERIVED_LAB',
  }));
}

async function insertUptimeCheck({ assetId, status, responseMs = null, httpStatus = null }, client = null) {
  const executor = client || db;
  const result = await executor.query(
    `
      INSERT INTO uptime_checks (asset_id, status, response_ms, http_status, data_origin)
      VALUES ($1, $2, $3, $4, 'OBSERVED_LAB')
      RETURNING id, asset_id, checked_at, status, response_ms, http_status, data_origin
    `,
    [assetId, status, responseMs, httpStatus]
  );
  return result.rows[0];
}

module.exports = {
  listUptimeChecks,
  getAssetUptimeSummary,
  insertUptimeCheck,
};
