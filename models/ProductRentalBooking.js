const mongoose = require('mongoose');

const productRentalBookingSchema = new mongoose.Schema(
  {
    // Listing/Product info
    listingId: {
      type: String,
      required: [true, 'Listing ID is required'],
      index: true,
    },
    listingTitle: {
      type: String,
      required: true,
    },
    listingCategory: {
      type: String,
      enum: ['cameras', 'electronics', 'dj-lights', 'bikes', 'apartments', 'gaming'],
      required: true,
    },

    // User info
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      sparse: true, // Optional for guest bookings
    },

    // Guest details
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      match: [/^[0-9]{10}$/, 'Please provide a valid 10-digit phone number'],
    },
    email: {
      type: String,
      trim: true,
    },

    // Booking dates
    pickupDate: {
      type: Date,
      required: [true, 'Pickup date is required'],
    },
    returnDate: {
      type: Date,
      required: [true, 'Return date is required'],
    },
    numDays: {
      type: Number,
      required: true,
      min: [1, 'Rental must be at least 1 day'],
    },

    // Message to owner
    message: {
      type: String,
      default: '',
      trim: true,
    },

    // Pricing breakdown
    pricing: {
      rentalCost: {
        type: Number,
        required: true,
        min: 0,
      },
      serviceFee: {
        type: Number,
        required: true,
        min: 0,
      },
      securityDeposit: {
        type: Number,
        required: true,
        min: 0,
      },
      total: {
        type: Number,
        required: true,
        min: 0,
      },
    },

    // Payment status
    paymentStatus: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed', 'refunded'],
      default: 'pending',
      index: true,
    },

    // Booking status
    bookingStatus: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'completed'],
      default: 'pending',
      index: true,
    },

    // Payment reference
    paymentId: {
      type: String,
      sparse: true,
      unique: true,
    },

    // Payment method
    paymentMethod: {
      type: String,
      enum: ['razorpay', 'stripe', 'card', 'upi'],
      sparse: true,
    },

    // Razorpay specific
    razorpayOrderId: String,
    razorpayPaymentId: String,
    razorpaySignature: String,

    // Status history for tracking
    statusHistory: [
      {
        status: String,
        timestamp: {
          type: Date,
          default: Date.now,
        },
        notes: String,
      },
    ],

    // Expiration (requests expire after 24 hours if not confirmed)
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours from now
      index: { expireAfterSeconds: 0 }, // TTL index
    },
  },
  {
    timestamps: true,
  }
);

// Index for finding bookings by user
productRentalBookingSchema.index({ userId: 1, createdAt: -1 });
// Index for finding bookings by listing
productRentalBookingSchema.index({ listingId: 1, createdAt: -1 });
// Index for finding pending payments
productRentalBookingSchema.index({ paymentStatus: 1, bookingStatus: 1 });

module.exports = mongoose.model('ProductRentalBooking', productRentalBookingSchema);
