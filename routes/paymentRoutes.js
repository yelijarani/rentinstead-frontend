const express = require('express');
const {
  createRentalBooking,
  createPaymentOrder,
  verifyPayment,
  getBooking,
  getUserBookings,
  cancelBooking,
} = require('../controllers/paymentController');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

// Booking endpoints
router.post('/bookings/create', createRentalBooking);
router.get('/bookings/:bookingId', getBooking);
router.get('/bookings', protect, getUserBookings);
router.delete('/bookings/:bookingId/cancel', cancelBooking);

// Payment endpoints
router.post('/payment/create-order', protect, createPaymentOrder);
router.post('/payment/verify', protect, verifyPayment);

module.exports = router;
