const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    // Booking reference
    bookingId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProductRentalBooking',
      required: true,
      index: true,
    },

    // User info
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      sparse: true,
    },

    // Payment amount
    amount: {
      type: Number,
      required: [true, 'Payment amount is required'],
      min: [0, 'Amount must be positive'],
    },

    // Payment gateway
    paymentMethod: {
      type: String,
      enum: ['razorpay', 'stripe', 'card', 'upi'],
      required: true,
    },

    // External payment IDs
    razorpayOrderId: {
      type: String,
      sparse: true,
    },
    razorpayPaymentId: {
      type: String,
      sparse: true,
      unique: true,
      index: true,
    },
    razorpaySignature: String,

    stripePaymentIntentId: {
      type: String,
      sparse: true,
      unique: true,
      index: true,
    },

    // Payment status
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed', 'refunded', 'cancelled'],
      default: 'pending',
      index: true,
    },

    // Refund info
    refundAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    refundStatus: {
      type: String,
      enum: ['none', 'pending', 'completed', 'failed'],
      default: 'none',
    },
    refundId: String,
    refundReason: String,

    // Error handling
    errorMessage: String,
    errorCode: String,
    errorDetails: mongoose.Schema.Types.Mixed,

    // Metadata
    metadata: {
      userAgent: String,
      ipAddress: String,
      description: String,
    },

    // Timestamps for status transitions
    initiatedAt: {
      type: Date,
      default: Date.now,
    },
    processedAt: Date,
    completedAt: Date,
    failedAt: Date,

    // Idempotency key to prevent duplicate charges
    idempotencyKey: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for finding payments by booking
paymentSchema.index({ bookingId: 1, createdAt: -1 });
// Index for finding payments by user
paymentSchema.index({ userId: 1, createdAt: -1 });
// Index for finding incomplete payments
paymentSchema.index({ status: 1, completedAt: 1 });

module.exports = mongoose.model('Payment', paymentSchema);
