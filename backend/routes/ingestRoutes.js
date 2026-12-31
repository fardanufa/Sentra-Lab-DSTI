const router = require('express').Router();
const ingestController = require('../controllers/ingestController');
const { requireAgentAuth } = require('../middleware/agentAuthMiddleware');
const { ingestLimiter } = require('../middleware/rateLimiters');

router.post('/logs', ingestLimiter, requireAgentAuth, ingestController.ingestLogs);

module.exports = router;
