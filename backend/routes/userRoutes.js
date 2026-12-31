const router = require('express').Router();
const userController = require('../controllers/userController');
const { requireAuth, requireRole } = require('../middleware/authMiddleware');

router.use(requireAuth, requireRole('admin'));

router.get('/', userController.list);
router.post('/', userController.create);
router.patch('/:id', userController.update);

module.exports = router;
