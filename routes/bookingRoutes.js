const express = require('express');
const {
  createBooking,
  getMyBookings,
  getPendingBookings,
  getBookingById,
  cancelBooking,
  getIncomingRequests,
  getOwnerBookings,
  respondToRequest,
  acceptBooking,
  rejectBooking,
} = require('../controllers/bookingController');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/', protect, createBooking);
router.get('/my', protect, getMyBookings);
router.get('/my-bookings', protect, getMyBookings);
// Convenience endpoint for pending bookings (renter)
router.get('/pending', protect, getPendingBookings);

// Owner endpoints
router.get('/requests', protect, getIncomingRequests);
router.get('/owner', protect, getOwnerBookings);
router.patch('/:id/accept', protect, acceptBooking);
router.patch('/:id/reject', protect, rejectBooking);
router.post('/:id/respond', protect, respondToRequest);

router.get('/:id', protect, getBookingById);
router.delete('/:id', protect, cancelBooking);

module.exports = router;
