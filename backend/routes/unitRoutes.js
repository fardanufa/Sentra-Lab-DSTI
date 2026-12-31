const router = require('express').Router();
const unitController = require('../controllers/unitController');

router.get('/', unitController.list);

module.exports = router;
