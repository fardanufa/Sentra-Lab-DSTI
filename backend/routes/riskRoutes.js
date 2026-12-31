const router = require('express').Router();
const riskController = require('../controllers/riskController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');

router.get('/', requireAuth, riskController.list);
router.post('/recalculate', requireAuth, requireRole('admin'), riskController.recalculate);
router.get('/:assetId', requireAuth, riskController.getByAsset);

module.exports = router;
