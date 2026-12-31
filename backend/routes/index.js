const router = require('express').Router();
const authRoutes = require('./authRoutes');
const assetRoutes = require('./assetRoutes');
const auditRoutes = require('./auditRoutes');
const ingestRoutes = require('./ingestRoutes');
const logRoutes = require('./logRoutes');
const uptimeRoutes = require('./uptimeRoutes');
const vulnerabilityRoutes = require('./vulnerabilityRoutes');
const riskRoutes = require('./riskRoutes');
const ownershipRoutes = require('./ownershipRoutes');
const dashboardRoutes = require('./dashboardRoutes');
const unitRoutes = require('./unitRoutes');
const userRoutes = require('./userRoutes');

router.get('/health', (req, res) => res.json({ status: 'ok' }));
router.use('/auth', authRoutes);
router.use('/assets', assetRoutes);
router.use('/audit-logs', auditRoutes);
router.use('/ingest', ingestRoutes);
router.use('/logs', logRoutes);
router.use('/uptime', uptimeRoutes);
router.use('/vulnerabilities', vulnerabilityRoutes);
router.use('/risks', riskRoutes);
router.use('/ownership-requests', ownershipRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/units', unitRoutes);
router.use('/users', userRoutes);

module.exports = router;
