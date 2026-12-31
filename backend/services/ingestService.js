const db = require('../utils/db');
const HttpError = require('../utils/httpError');
const ingestRepository = require('../repositories/ingestRepository');
const auditService = require('./auditService');

async function ingestLogs({ agent, events, req }) {
  return db.withTransaction(async (client) => {
    const mappedAssets = await ingestRepository.listAgentAssets(agent.id, client);
    const byId = new Set(mappedAssets.map((a) => a.id));
    const byHostname = new Map(mappedAssets.map((a) => [a.hostname, a.id]));

    const seenEventIds = new Set();
    const rowsToInsert = [];
    let batchDuplicates = 0;

    for (const ev of events) {
      let resolvedAssetId = null;

      if (ev.asset_id) {
        if (byId.has(ev.asset_id)) {
          if (ev.hostname && byHostname.get(ev.hostname) !== ev.asset_id) {
            await auditService.recordAccessDenied({
              req,
              entity: 'ingest',
              entityId: ev.asset_id,
              reason: `asset_hostname_mismatch:${ev.hostname}`,
            });
            throw new HttpError(
              400,
              `asset_id ${ev.asset_id} tidak cocok dengan hostname ${ev.hostname}`,
              'ASSET_HOSTNAME_MISMATCH'
            );
          }
          resolvedAssetId = ev.asset_id;
        }
      } else if (ev.hostname && byHostname.has(ev.hostname)) {
        resolvedAssetId = byHostname.get(ev.hostname);
      }

      if (!resolvedAssetId) {
        await auditService.recordAccessDenied({
          req,
          entity: 'ingest',
          entityId: ev.asset_id || ev.hostname,
          reason: `unmapped_asset_for_agent:${agent.id}`,
        });
        throw new HttpError(
          403,
          `Agen ${agent.id} tidak diizinkan mengirim log untuk aset ${ev.asset_id || ev.hostname}`,
          'AGENT_ASSET_FORBIDDEN'
        );
      }

      if (seenEventIds.has(ev.event_id)) {
        batchDuplicates += 1;
        continue;
      }
      seenEventIds.add(ev.event_id);

      rowsToInsert.push({
        event_id: ev.event_id,
        asset_id: resolvedAssetId,
        agent_id: agent.id,
        event_at: ev.event_at,
        source: ev.source,
        payload: auditService.sanitizeDetail(ev.payload),
        data_origin: 'OBSERVED_LAB',
      });
    }

    const inserted = await ingestRepository.insertLogEventsBatch(rowsToInsert, client);
    await ingestRepository.touchAgentLastSeen(agent.id, client);

    const duplicates = batchDuplicates + (rowsToInsert.length - inserted);
    return {
      agent_id: agent.id,
      data_origin: 'OBSERVED_LAB',
      received: events.length,
      inserted,
      duplicates,
    };
  });
}

module.exports = {
  ingestLogs,
};
