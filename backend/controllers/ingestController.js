const ingestService = require('../services/ingestService');
const { validateIngestBatch } = require('../validators/ingestValidator');

async function ingestLogs(req, res, next) {
  try {
    const events = validateIngestBatch(req.body);
    const result = await ingestService.ingestLogs({
      agent: req.agent,
      events,
      req,
    });
    return res.status(201).json({ data: result });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  ingestLogs,
};
