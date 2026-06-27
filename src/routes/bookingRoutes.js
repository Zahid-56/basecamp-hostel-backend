const express = require('express');
const {
  createBooking,
  myBookings,
  listBookings,
  updateBookingStatus,
} = require('../controllers/bookingController');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { optionalAuth } = require('../middleware/optionalAuth');

const router = express.Router();

// Anyone can book a bed; if they're logged in, the booking gets linked to their account.
router.post('/', optionalAuth, createBooking);

// Logged-in guest's own bookings.
router.get('/me', requireAuth, myBookings);

// Admin-only.
router.get('/', requireAuth, requireAdmin, listBookings);
router.patch('/:id/status', requireAuth, requireAdmin, updateBookingStatus);

module.exports = router;
