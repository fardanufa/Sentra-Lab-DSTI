const router = require('express').Router();
const ownershipController = require('../controllers/ownershipController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');

router.get('/', requireAuth, ownershipController.list);
router.get('/:id', requireAuth, ownershipController.getById);
router.post('/', requireAuth, requireRole('pic'), ownershipController.create);
router.patch('/:id', requireAuth, requireRole('admin'), ownershipController.review);

module.exports = router;
