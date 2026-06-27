const express = require('express');
const { listGuests, getStats } = require('../controllers/guestController');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.get('/', requireAuth, requireAdmin, listGuests);
router.get('/stats', requireAuth, requireAdmin, getStats);

module.exports = router;
