const crypto = require('crypto');
const ingestRepository = require('../repositories/ingestRepository');
const auditService = require('../services/auditService');
const HttpError = require('../utils/httpError');

function extractAgentToken(req) {
  const headerToken = req.headers['x-agent-token'];
  if (typeof headerToken === 'string' && headerToken.trim()) {
    return headerToken.trim();
  }
  const authHeader = req.headers.authorization || '';
  if (authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice('Bearer '.length).trim();
    return bearer || null;
  }
  return null;
}

function hashAgentToken(token) {
  return crypto.createHash('sha256').update(token, 'utf8').digest('hex');
}

function timingSafeHexEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
}

async function requireAgentAuth(req, res, next) {
  try {
    const token = extractAgentToken(req);
    if (!token) {
      await auditService.recordAccessDenied({
        req,
        entity: 'ingest',
        entityId: null,
        reason: 'missing_agent_token',
      });
      throw new HttpError(401, 'Token agen diperlukan', 'AGENT_TOKEN_REQUIRED');
    }

    const tokenHash = hashAgentToken(token);
    const agent = await ingestRepository.findAgentByTokenHash(tokenHash);
    if (!agent || !timingSafeHexEqual(tokenHash, agent.token_hash)) {
      await auditService.recordAccessDenied({
        req,
        entity: 'ingest',
        entityId: null,
        reason: 'invalid_agent_token',
      });
      throw new HttpError(401, 'Token agen tidak valid', 'INVALID_AGENT_TOKEN');
    }

    req.agent = {
      id: agent.id,
      vm_name: agent.vm_name,
      ip: agent.ip,
    };
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  hashAgentToken,
  requireAgentAuth,
};
