const router = require('express').Router();
const { getAdminStats } = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorise } = require('../middleware/roleMiddleware');

router.get('/stats', protect, authorise('admin'), getAdminStats);

module.exports = router;
