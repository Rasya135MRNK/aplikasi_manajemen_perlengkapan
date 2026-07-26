const router = require('express').Router();
const transactionController = require('../controllers/transactionController');
const authenticate = require('../middlewares/auth');

router.get('/', authenticate, transactionController.index);

module.exports = router;
