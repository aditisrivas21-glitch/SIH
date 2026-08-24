const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  createBooking,
  getBooking,
  updateBookingStatus,
} = require('../controllers/bookingController');

router.post('/', protect, createBooking);
router.get('/:id', getBooking);
router.patch('/:id/status', updateBookingStatus);

module.exports = router;
