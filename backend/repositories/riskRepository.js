const db = require('../utils/db');

async function getAssetRiskInputs(assetId, client = null) {
  const executor = client || db;
  const result = await executor.query(
    `
      SELECT
        a.id AS asset_id,
        a.unit_id,
        a.criticality,
        COALESCE(v.max_score, 0)::numeric AS max_open_vuln_score,
        COALESCE(v.open_count, 0)::int AS open_vulnerabilities,
        COALESCE(u.total_checks, 0)::int AS total_checks,
        COALESCE(u.failed_checks, 0)::int AS failed_checks
      FROM assets a
      LEFT JOIN LATERAL (
        SELECT
          MAX(score) AS max_score,
          COUNT(*)::int AS open_count
        FROM vulnerabilities
        WHERE asset_id = a.id
          AND status <> 'ditutup'
      ) v ON TRUE
      LEFT JOIN LATERAL (
        SELECT
          COUNT(*)::int AS total_checks,
          COUNT(*) FILTER (WHERE status = 'offline')::int AS failed_checks
        FROM uptime_checks
        WHERE asset_id = a.id
          AND checked_at >= now() - INTERVAL '24 hours'
      ) u ON TRUE
      WHERE a.id = $1
      LIMIT 1
    `,
    [assetId]
  );
  return result.rows[0] || null;
}

async function listAllAssetIds(client = null) {
  const executor = client || db;
  const result = await executor.query('SELECT id FROM assets ORDER BY id ASC');
  return result.rows.map((row) => row.id);
}

async function insertRiskAssessment(record, client = null) {
  const executor = client || db;
  const result = await executor.query(
    `
      INSERT INTO risk_assessments (
        asset_id, risk_score, risk_level, v_value, k_value, u_value, formula_version, data_origin
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING
        id, asset_id, scored_at, risk_score, risk_level,
        v_value, k_value, u_value, formula_version, data_origin
    `,
    [
      record.asset_id,
      record.risk_score,
      record.risk_level,
      record.v_value,
      record.k_value,
      record.u_value,
      record.formula_version,
      record.data_origin,
    ]
  );
  return result.rows[0];
}

function buildAssetScope(filters) {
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
  if (filters.search) {
    params.push(`%${filters.search}%`);
    clauses.push(
      `(a.id ILIKE $${params.length} OR a.name ILIKE $${params.length} OR a.hostname ILIKE $${params.length})`
    );
  }

  return {
    whereSql: clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '',
    params,
  };
}

const LATEST_RISK_BASE_SQL = `
  SELECT
    a.id AS asset_id,
    a.name AS asset_name,
    a.hostname,
    a.unit_id,
    un.code AS unit_code,
    un.name AS unit_name,
    a.criticality,
    COALESCE(v.max_score, 0)::numeric AS max_open_vuln_score,
    COALESCE(v.open_count, 0)::int AS open_vulnerabilities,
    COALESCE(u.total_checks, 0)::int AS total_checks_24h,
    COALESCE(u.failed_checks, 0)::int AS failed_checks_24h,
    r.id AS assessment_id,
    r.scored_at,
    r.risk_score,
    r.risk_level,
    r.v_value,
    r.k_value,
    r.u_value,
    r.formula_version,
    r.data_origin
  FROM assets a
  JOIN units un ON un.id = a.unit_id
  LEFT JOIN LATERAL (
    SELECT
      MAX(score) AS max_score,
      COUNT(*)::int AS open_count
    FROM vulnerabilities
    WHERE asset_id = a.id
      AND status <> 'ditutup'
  ) v ON TRUE
  LEFT JOIN LATERAL (
    SELECT
      COUNT(*)::int AS total_checks,
      COUNT(*) FILTER (WHERE status = 'offline')::int AS failed_checks
    FROM uptime_checks
    WHERE asset_id = a.id
      AND checked_at >= now() - INTERVAL '24 hours'
  ) u ON TRUE
  LEFT JOIN LATERAL (
    SELECT
      id, scored_at, risk_score, risk_level,
      v_value, k_value, u_value, formula_version, data_origin
    FROM risk_assessments
    WHERE asset_id = a.id
    ORDER BY scored_at DESC, id DESC
    LIMIT 1
  ) r ON TRUE
`;

async function listLatestRisks(filters) {
  const { whereSql, params } = buildAssetScope(filters);
  const result = await db.query(
    `
      ${LATEST_RISK_BASE_SQL}
      ${whereSql}
      ORDER BY r.risk_score DESC NULLS LAST, a.id ASC
    `,
    params
  );
  return result.rows;
}

async function listRiskHistory(assetId, limit = 30) {
  const result = await db.query(
    `
      SELECT
        id,
        asset_id,
        scored_at,
        risk_score,
        risk_level,
        v_value,
        k_value,
        u_value,
        formula_version,
        data_origin
      FROM risk_assessments
      WHERE asset_id = $1
      ORDER BY scored_at DESC, id DESC
      LIMIT $2
    `,
    [assetId, limit]
  );
  return result.rows;
}

module.exports = {
  getAssetRiskInputs,
  listAllAssetIds,
  insertRiskAssessment,
  listLatestRisks,
  listRiskHistory,
};
