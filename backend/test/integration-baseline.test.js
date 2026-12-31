const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const { validateIngestBatch } = require('../validators/ingestValidator');
const { hashAgentToken } = require('../middleware/agentAuthMiddleware');
const { calculateRisk, classifyRiskLevel } = require('../utils/riskFormula');
const { resolveProbeTarget } = require('../services/schedulerService');
const app = require('../app');

function requestJson(server, method, path, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const payload = body === undefined ? null : JSON.stringify(body);
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: server.address().port,
        path,
        method,
        headers: {
          ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...headers,
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

test('ingest validator accepts structured collector event and rejects empty batch', () => {
  const events = validateIngestBatch({
    events: [
      {
        event_id: 'a1b2c3d4e5f6',
        hostname: 'akademik.lab.test',
        event_at: '2026-12-31T00:00:00Z',
        source: 'nginx-access',
        data_origin: 'OBSERVED_LAB',
        payload: { method: 'GET', path: '/health', status: 200, request_time: 0.01, test_id: 'I01-1' },
      },
    ],
  });
  assert.equal(events.length, 1);
  assert.equal(events[0].hostname, 'akademik.lab.test');
  assert.equal(events[0].data_origin, 'OBSERVED_LAB');
  assert.equal(events[0].payload.test_id, 'I01-1');

  assert.throws(() => validateIngestBatch({ events: [] }), (err) => err.status === 400);
});

test('agent token hashing returns stable SHA-256 hex', () => {
  const hash = hashAgentToken('change-me-agent-token-t01');
  assert.equal(hash.length, 64);
  assert.equal(hash, hashAgentToken('change-me-agent-token-t01'));
});

test('risk formula matches documented weighting and boundaries', () => {
  const sample = calculateRisk({
    criticality: 'tinggi',
    maxOpenVulnScore: 8,
    totalChecks: 10,
    failedChecks: 1,
  });
  assert.equal(sample.risk_score, 64.5);
  assert.equal(sample.risk_level, 'tinggi');

  const noChecks = calculateRisk({
    criticality: 'sedang',
    maxOpenVulnScore: 5,
    totalChecks: 0,
    failedChecks: 0,
  });
  assert.equal(noChecks.risk_score, null);
  assert.equal(noChecks.risk_level, null);

  assert.equal(classifyRiskLevel(24.99), 'rendah');
  assert.equal(classifyRiskLevel(25), 'sedang');
  assert.equal(classifyRiskLevel(50), 'tinggi');
  assert.equal(classifyRiskLevel(75), 'kritis');
});

test('scheduler resolves tunnel targets with Host header and falls back to endpoint', () => {
  const prevT01 = process.env.SCHEDULER_TUNNEL_T01;
  process.env.SCHEDULER_TUNNEL_T01 = 'http://host.docker.internal:8081';
  try {
    const tunnel = resolveProbeTarget({
      hostname: 'akademik.lab.test',
      endpoint: 'http://akademik.lab.test/health',
    });
    assert.deepEqual(tunnel, {
      url: 'http://host.docker.internal:8081/health',
      host: 'akademik.lab.test',
    });
  } finally {
    if (prevT01 === undefined) delete process.env.SCHEDULER_TUNNEL_T01;
    else process.env.SCHEDULER_TUNNEL_T01 = prevT01;
  }

  const fallback = resolveProbeTarget({
    hostname: 'other.lab.test',
    endpoint: 'https://other.lab.test/health',
  });
  assert.deepEqual(fallback, {
    url: 'https://other.lab.test/health',
    host: 'other.lab.test',
  });
});

test('HTTP routes respond on health and enforce auth on dashboard and ingest', async () => {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  try {
    const health = await requestJson(server, 'GET', '/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.status, 'ok');

    const dash = await requestJson(server, 'GET', '/api/dashboard');
    assert.equal(dash.status, 401);

    const ingest = await requestJson(server, 'POST', '/api/ingest/logs', { events: [] });
    assert.equal(ingest.status, 401);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
