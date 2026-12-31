const db = require('../utils/db');

function buildLogFilters(filters) {
  const clauses = [];
  const params = [];

  if (filters.unit_id !== undefined) {
    params.push(filters.unit_id);
    clauses.push(`a.unit_id = $${params.length}`);
  }
  if (filters.asset_id) {
    params.push(filters.asset_id);
    clauses.push(`l.asset_id = $${params.length}`);
  }
  if (filters.source) {
    params.push(filters.source);
    clauses.push(`l.source = $${params.length}`);
  }
  if (filters.from) {
    params.push(filters.from);
    clauses.push(`l.event_at >= $${params.length}::timestamptz`);
  }
  if (filters.to) {
    params.push(filters.to);
    clauses.push(`l.event_at <= $${params.length}::timestamptz`);
  }
  if (filters.search) {
    params.push(`%${filters.search}%`);
    clauses.push(
      `(l.event_id ILIKE $${params.length} OR a.hostname ILIKE $${params.length} OR l.payload::text ILIKE $${params.length})`
    );
  }

  return {
    whereSql: clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '',
    params,
  };
}

async function listLogs(filters) {
  const { whereSql, params } = buildLogFilters(filters);
  const offset = (filters.page - 1) * filters.limit;

  const countResult = await db.query(
    `
      SELECT COUNT(*)::int AS total
      FROM log_events l
      JOIN assets a ON a.id = l.asset_id
      ${whereSql}
    `,
    params
  );

  const dataParams = [...params, filters.limit, offset];
  const dataResult = await db.query(
    `
      SELECT
        l.id,
        l.event_id,
        l.asset_id,
        a.name AS asset_name,
        a.hostname,
        a.unit_id,
        un.code AS unit_code,
        l.agent_id,
        l.event_at,
        l.received_at,
        l.source,
        l.payload,
        l.data_origin
      FROM log_events l
      JOIN assets a ON a.id = l.asset_id
      JOIN units un ON un.id = a.unit_id
      ${whereSql}
      ORDER BY l.event_at DESC, l.id DESC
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

module.exports = {
  listLogs,
};
