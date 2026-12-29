const router = require('express').Router();
const authRoutes = require('./authRoutes');
const assetRoutes = require('./assetRoutes');
const auditRoutes = require('./auditRoutes');

router.get('/health', (req, res) => res.json({ status: 'ok' }));
router.use('/auth', authRoutes);
router.use('/assets', assetRoutes);
router.use('/audit-logs', auditRoutes);

module.exports = router;
