const HttpError = require('../utils/httpError');

const DEFAULT_MAX_BATCH_SIZE = 100;
const MAX_PAYLOAD_BYTES = 16 * 1024;
const EVENT_ID_PATTERN = /^[A-Za-z0-9_.:-]{4,128}$/;
const SOURCE_PATTERN = /^[a-z0-9_.:-]{2,40}$/;

function getMaxBatchSize() {
  const configured = Number(process.env.COLLECTOR_BATCH_SIZE);
  if (Number.isInteger(configured) && configured > 0 && configured <= 500) {
    return configured;
  }
  return DEFAULT_MAX_BATCH_SIZE;
}

function validateTimestamp(raw, index) {
  if (typeof raw !== 'string' || !raw.trim()) {
    throw new HttpError(400, `events[${index}].event_at wajib diisi`, 'VALIDATION_ERROR');
  }
  const parsed = new Date(raw.trim());
  if (Number.isNaN(parsed.getTime())) {
    throw new HttpError(400, `events[${index}].event_at bukan timestamp valid`, 'VALIDATION_ERROR');
  }
  return parsed.toISOString();
}

function validateEvent(raw, index) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new HttpError(400, `events[${index}] harus berupa objek`, 'VALIDATION_ERROR');
  }

  const eventId = typeof raw.event_id === 'string' ? raw.event_id.trim() : '';
  if (!EVENT_ID_PATTERN.test(eventId)) {
    throw new HttpError(
      400,
      `events[${index}].event_id tidak valid (4-128 karakter alfanumerik, _, ., :, -)`,
      'VALIDATION_ERROR'
    );
  }

  const assetId = typeof raw.asset_id === 'string' && raw.asset_id.trim()
    ? raw.asset_id.trim().toUpperCase()
    : null;
  const hostname = typeof raw.hostname === 'string' && raw.hostname.trim()
    ? raw.hostname.trim().toLowerCase()
    : null;

  if (!assetId && !hostname) {
    throw new HttpError(
      400,
      `events[${index}] wajib menyertakan asset_id atau hostname`,
      'VALIDATION_ERROR'
    );
  }

  const eventAt = validateTimestamp(raw.event_at, index);

  const source = typeof raw.source === 'string' ? raw.source.trim().toLowerCase() : '';
  if (!SOURCE_PATTERN.test(source)) {
    throw new HttpError(400, `events[${index}].source tidak valid`, 'VALIDATION_ERROR');
  }

  const payload = raw.payload === undefined || raw.payload === null ? {} : raw.payload;
  if (typeof payload !== 'object' || Array.isArray(payload)) {
    throw new HttpError(400, `events[${index}].payload harus berupa objek JSON`, 'VALIDATION_ERROR');
  }
  if (Buffer.byteLength(JSON.stringify(payload), 'utf8') > MAX_PAYLOAD_BYTES) {
    throw new HttpError(413, `events[${index}].payload melebihi batas 16 KB`, 'PAYLOAD_TOO_LARGE');
  }

  if (raw.data_origin !== undefined && raw.data_origin !== null && raw.data_origin !== '') {
    const origin = String(raw.data_origin).trim().toUpperCase();
    if (origin !== 'OBSERVED_LAB') {
      throw new HttpError(
        400,
        `events[${index}].data_origin untuk ingest collector harus OBSERVED_LAB`,
        'VALIDATION_ERROR'
      );
    }
  }

  return {
    event_id: eventId,
    asset_id: assetId,
    hostname,
    event_at: eventAt,
    source,
    payload,
    data_origin: 'OBSERVED_LAB',
  };
}

function validateIngestBatch(body) {
  const container = body && typeof body === 'object' && !Array.isArray(body) ? body : null;
  if (!container || !Array.isArray(container.events)) {
    throw new HttpError(400, 'Payload harus memuat array events', 'VALIDATION_ERROR');
  }

  const maxBatchSize = getMaxBatchSize();
  if (container.events.length === 0) {
    throw new HttpError(400, 'Array events tidak boleh kosong', 'VALIDATION_ERROR');
  }
  if (container.events.length > maxBatchSize) {
    throw new HttpError(
      413,
      `Ukuran batch melebihi batas maksimal ${maxBatchSize} event`,
      'BATCH_TOO_LARGE'
    );
  }

  return container.events.map((item, idx) => validateEvent(item, idx));
}

module.exports = {
  getMaxBatchSize,
  validateIngestBatch,
};
