const db = require('../utils/db');

async function findAgentByTokenHash(tokenHash) {
  const result = await db.query(
    `
      SELECT id, vm_name, HOST(ip) AS ip, token_hash, last_seen
      FROM agents
      WHERE token_hash = $1
      LIMIT 1
    `,
    [tokenHash]
  );
  return result.rows[0] || null;
}

async function listAgentAssets(agentId, client = null) {
  const executor = client || db;
  const result = await executor.query(
    `
      SELECT a.id, LOWER(a.hostname) AS hostname
      FROM asset_agents aa
      JOIN assets a ON a.id = aa.asset_id
      WHERE aa.agent_id = $1
    `,
    [agentId]
  );
  return result.rows;
}

async function insertLogEventsBatch(events, client) {
  if (events.length === 0) {
    return 0;
  }

  const values = [];
  const params = [];

  for (const ev of events) {
    const base = params.length;
    params.push(
      ev.event_id,
      ev.asset_id,
      ev.agent_id,
      ev.event_at,
      ev.source,
      JSON.stringify(ev.payload),
      ev.data_origin
    );
    values.push(
      `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}::timestamptz, $${base + 5}, $${base + 6}::jsonb, $${base + 7})`
    );
  }

  const result = await client.query(
    `
      INSERT INTO log_events (event_id, asset_id, agent_id, event_at, source, payload, data_origin)
      VALUES ${values.join(', ')}
      ON CONFLICT (event_id) DO NOTHING
      RETURNING event_id
    `,
    params
  );

  return result.rowCount || 0;
}

async function touchAgentLastSeen(agentId, client) {
  await client.query(
    'UPDATE agents SET last_seen = now() WHERE id = $1',
    [agentId]
  );
}

module.exports = {
  findAgentByTokenHash,
  listAgentAssets,
  insertLogEventsBatch,
  touchAgentLastSeen,
};
