const ProductRentalBooking = require('../models/ProductRentalBooking');
const Payment = require('../models/Payment');
const crypto = require('crypto');

// Create a booking
exports.createRentalBooking = async (req, res) => {
  try {
    const { listingId, listingTitle, listingCategory, fullName, phone, email, pickupDate, returnDate, numDays, message, pricing } = req.body;

    // Validate required fields
    if (!listingId || !fullName || !phone || !pickupDate || !returnDate) {
      return res.status(400).json({
        success: false,
        message: 'Missing required booking details',
      });
    }

    // Validate dates
    const pickup = new Date(pickupDate);
    const returnD = new Date(returnDate);

    if (pickup >= returnD) {
      return res.status(400).json({
        success: false,
        message: 'Return date must be after pickup date',
      });
    }

    // Check for existing bookings on same dates
    const existingBooking = await ProductRentalBooking.findOne({
      listingId,
      bookingStatus: { $in: ['pending', 'confirmed'] },
      $or: [
        { pickupDate: { $lt: returnD }, returnDate: { $gt: pickup } },
      ],
    });

    if (existingBooking) {
      return res.status(409).json({
        success: false,
        message: 'This listing is not available for the selected dates',
      });
    }

    // Create booking
    const booking = new ProductRentalBooking({
      listingId,
      listingTitle,
      listingCategory,
      userId: req.user?._id,
      fullName,
      phone,
      email: email || req.user?.email,
      pickupDate: pickup,
      returnDate: returnD,
      numDays,
      message,
      pricing,
      paymentStatus: 'pending',
      bookingStatus: 'pending',
    });

    await booking.save();

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: {
        bookingId: booking._id,
        paymentRequired: true,
        amount: pricing.total,
      },
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating booking',
      error: error.message,
    });
  }
};

// Create payment order
exports.createPaymentOrder = async (req, res) => {
  try {
    const { bookingId, amount, paymentMethod } = req.body;

    if (!bookingId || !amount) {
      return res.status(400).json({
        success: false,
        message: 'Booking ID and amount are required',
      });
    }

    // Verify booking exists
    const booking = await ProductRentalBooking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    // Check if payment already exists
    const existingPayment = await Payment.findOne({
      bookingId,
      status: { $in: ['completed', 'processing'] },
    });

    if (existingPayment) {
      return res.status(400).json({
        success: false,
        message: 'Payment already processed for this booking',
      });
    }

    // Create payment record
    const payment = new Payment({
      bookingId,
      userId: req.user?._id,
      amount,
      paymentMethod: paymentMethod || 'razorpay',
      status: 'pending',
      idempotencyKey: `${bookingId}-${Date.now()}`,
      metadata: {
        userAgent: req.headers['user-agent'],
        ipAddress: req.ip,
      },
    });

    await payment.save();

    // In production, call Razorpay API here
    // For now, return mock order details
    const razorpayOrderId = `order_${Date.now()}`;

    res.status(200).json({
      success: true,
      message: 'Payment order created',
      data: {
        paymentId: payment._id,
        razorpayOrderId,
        amount,
        currency: 'INR',
        description: `Rental booking for ${booking.listingTitle}`,
      },
    });
  } catch (error) {
    console.error('Create payment order error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating payment order',
      error: error.message,
    });
  }
};

// Verify payment
exports.verifyPayment = async (req, res) => {
  try {
    const { paymentId, razorpayPaymentId, razorpayOrderId, razorpaySignature } = req.body;

    if (!paymentId || !razorpayPaymentId) {
      return res.status(400).json({
        success: false,
        message: 'Payment verification failed: Missing payment details',
      });
    }

    // Find payment record
    const payment = await Payment.findById(paymentId);
    if (!payment) {
      return res.status(404).json({
        success: false,
        message: 'Payment record not found',
      });
    }

    // Verify signature (in production, use Razorpay's verification)
    // For demo: mark as completed
    payment.status = 'completed';
    payment.razorpayPaymentId = razorpayPaymentId;
    payment.razorpayOrderId = razorpayOrderId;
    payment.razorpaySignature = razorpaySignature;
    payment.completedAt = new Date();

    await payment.save();

    // Update booking status
    const booking = await ProductRentalBooking.findById(payment.bookingId);
    if (booking) {
      booking.paymentStatus = 'completed';
      booking.bookingStatus = 'confirmed';
      booking.paymentId = razorpayPaymentId;
      booking.razorpayOrderId = razorpayOrderId;
      booking.razorpayPaymentId = razorpayPaymentId;
      booking.paymentMethod = 'razorpay';

      // Add to status history
      booking.statusHistory.push({
        status: 'confirmed',
        notes: 'Payment completed and booking confirmed',
      });

      await booking.save();
    }

    res.status(200).json({
      success: true,
      message: 'Payment verified and booking confirmed',
      data: {
        bookingId: payment.bookingId,
        paymentId: payment._id,
        status: 'confirmed',
      },
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({
      success: false,
      message: 'Error verifying payment',
      error: error.message,
    });
  }
};

// Get booking details
exports.getBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await ProductRentalBooking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    res.status(200).json({
      success: true,
      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching booking',
      error: error.message,
    });
  }
};

// Get user's bookings
exports.getUserBookings = async (req, res) => {
  try {
    const userId = req.user?._id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated',
      });
    }

    const bookings = await ProductRentalBooking.find({ userId }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching bookings',
      error: error.message,
    });
  }
};

// Cancel booking
exports.cancelBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await ProductRentalBooking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found',
      });
    }

    if (booking.bookingStatus === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Booking is already cancelled',
      });
    }

    booking.bookingStatus = 'cancelled';
    booking.statusHistory.push({
      status: 'cancelled',
      notes: 'Booking cancelled by user',
    });

    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully',
      data: booking,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error cancelling booking',
      error: error.message,
    });
  }
};
