const db = require('../utils/db');

function buildUnitClause(unitId, alias = 'a', params = []) {
  if (unitId === undefined) {
    return { whereSql: '', params };
  }
  const nextParams = [...params, unitId];
  return {
    whereSql: `WHERE ${alias}.unit_id = $${nextParams.length}`,
    params: nextParams,
  };
}

async function getAssetCount(unitId) {
  const { whereSql, params } = buildUnitClause(unitId, 'a');
  const result = await db.query(
    `SELECT COUNT(*)::int AS total FROM assets a ${whereSql}`,
    params
  );
  return result.rows[0].total;
}

async function getMonitoredServices(unitId) {
  const { whereSql, params } = buildUnitClause(unitId, 'a');
  const result = await db.query(
    `
      SELECT
        a.id,
        a.name,
        a.hostname,
        a.unit_id,
        un.name AS unit_name,
        un.code AS unit_code,
        ag.agent_name,
        latest.status,
        latest.response_ms,
        latest.http_status,
        latest.checked_at AS last_checked_at
      FROM assets a
      JOIN units un ON un.id = a.unit_id
      JOIN (
        SELECT
          aa.asset_id,
          STRING_AGG(DISTINCT g.vm_name, ', ' ORDER BY g.vm_name) AS agent_name
        FROM asset_agents aa
        JOIN agents g ON g.id = aa.agent_id
        GROUP BY aa.asset_id
      ) ag ON ag.asset_id = a.id
      LEFT JOIN LATERAL (
        SELECT status, response_ms, http_status, checked_at
        FROM uptime_checks
        WHERE asset_id = a.id
        ORDER BY checked_at DESC, id DESC
        LIMIT 1
      ) latest ON TRUE
      ${whereSql}
      ORDER BY a.id ASC
    `,
    params
  );
  return result.rows;
}

async function getHourlyTraffic(unitId, hours = 24) {
  const safeHours = Math.max(1, Number(hours) || 24);
  const params = [];
  const unitFilterSql = unitId !== undefined
    ? `AND a.unit_id = $${params.push(unitId)}`
    : '';

  let sql;
  if (safeHours <= 1) {
    // 1 jam terakhir: bucket per 5 menit (12 titik)
    sql = `
      WITH now_ref AS (
        SELECT date_trunc('hour', now() AT TIME ZONE 'UTC')
               + floor(EXTRACT(MINUTE FROM (now() AT TIME ZONE 'UTC')) / 5) * INTERVAL '5 minute' AS end_utc
      ),
      buckets AS (
        SELECT generate_series(
          (SELECT end_utc FROM now_ref) - INTERVAL '55 minute',
          (SELECT end_utc FROM now_ref),
          INTERVAL '5 minute'
        ) AS bucket_utc
      ),
      counts AS (
        SELECT
          date_trunc('hour', l.event_at AT TIME ZONE 'UTC')
            + floor(EXTRACT(MINUTE FROM (l.event_at AT TIME ZONE 'UTC')) / 5) * INTERVAL '5 minute' AS bucket_utc,
          COUNT(*)::int AS requests
        FROM log_events l
        JOIN assets a ON a.id = l.asset_id
        WHERE l.event_at >= ((SELECT end_utc FROM now_ref) AT TIME ZONE 'UTC') - INTERVAL '55 minute'
          ${unitFilterSql}
        GROUP BY 1
      )
      SELECT
        (b.bucket_utc AT TIME ZONE 'UTC') AS bucket_at,
        to_char(b.bucket_utc, 'HH24:MI') AS hour,
        COALESCE(c.requests, 0)::int AS requests
      FROM buckets b
      LEFT JOIN counts c ON c.bucket_utc = b.bucket_utc
      ORDER BY b.bucket_utc ASC
    `;
  } else if (safeHours > 48) {
    // Rentang multi-hari (mis. 7 hari / 30 hari): bucket per hari
    const days = Math.max(2, Math.ceil(safeHours / 24));
    const dayParam = params.push(days);
    sql = `
      WITH buckets AS (
        SELECT generate_series(
          date_trunc('day', now() AT TIME ZONE 'UTC') - (($${dayParam} - 1) * INTERVAL '1 day'),
          date_trunc('day', now() AT TIME ZONE 'UTC'),
          INTERVAL '1 day'
        ) AS bucket_utc
      ),
      counts AS (
        SELECT
          date_trunc('day', l.event_at AT TIME ZONE 'UTC') AS bucket_utc,
          COUNT(*)::int AS requests
        FROM log_events l
        JOIN assets a ON a.id = l.asset_id
        WHERE l.event_at >= (date_trunc('day', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC')
                            - (($${dayParam} - 1) * INTERVAL '1 day')
          ${unitFilterSql}
        GROUP BY 1
      )
      SELECT
        (b.bucket_utc AT TIME ZONE 'UTC') AS bucket_at,
        to_char(b.bucket_utc, 'DD Mon') AS hour,
        COALESCE(c.requests, 0)::int AS requests
      FROM buckets b
      LEFT JOIN counts c ON c.bucket_utc = b.bucket_utc
      ORDER BY b.bucket_utc ASC
    `;
  } else {
    const hourParam = params.push(safeHours);
    sql = `
      WITH buckets AS (
        SELECT generate_series(
          date_trunc('hour', now() AT TIME ZONE 'UTC') - (($${hourParam} - 1) * INTERVAL '1 hour'),
          date_trunc('hour', now() AT TIME ZONE 'UTC'),
          INTERVAL '1 hour'
        ) AS bucket_utc
      ),
      counts AS (
        SELECT
          date_trunc('hour', l.event_at AT TIME ZONE 'UTC') AS bucket_utc,
          COUNT(*)::int AS requests
        FROM log_events l
        JOIN assets a ON a.id = l.asset_id
        WHERE l.event_at >= (date_trunc('hour', now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC')
                            - (($${hourParam} - 1) * INTERVAL '1 hour')
          ${unitFilterSql}
        GROUP BY 1
      )
      SELECT
        (b.bucket_utc AT TIME ZONE 'UTC') AS bucket_at,
        to_char(b.bucket_utc, 'HH24:00') AS hour,
        COALESCE(c.requests, 0)::int AS requests
      FROM buckets b
      LEFT JOIN counts c ON c.bucket_utc = b.bucket_utc
      ORDER BY b.bucket_utc ASC
    `;
  }

  const result = await db.query(sql, params);
  return result.rows;
}

async function getOpenVulnerabilityCount(unitId) {
  const params = [];
  const unitFilterSql = unitId !== undefined
    ? `AND a.unit_id = $${params.push(unitId)}`
    : '';
  const result = await db.query(
    `
      SELECT COUNT(*)::int AS total
      FROM vulnerabilities v
      JOIN assets a ON a.id = v.asset_id
      WHERE v.status <> 'ditutup'
        ${unitFilterSql}
    `,
    params
  );
  return result.rows[0].total;
}

async function getPendingOwnershipCount(unitId) {
  const params = [];
  const unitFilterSql = unitId !== undefined
    ? `AND a.unit_id = $${params.push(unitId)}`
    : '';
  const result = await db.query(
    `
      SELECT COUNT(*)::int AS total
      FROM ownership_requests o
      JOIN assets a ON a.id = o.asset_id
      WHERE o.status = 'pending'
        ${unitFilterSql}
    `,
    params
  );
  return result.rows[0].total;
}

module.exports = {
  getAssetCount,
  getMonitoredServices,
  getHourlyTraffic,
  getOpenVulnerabilityCount,
  getPendingOwnershipCount,
};
