const Booking = require('../models/Booking');
const { notifyRenter, notifyOwner } = require('../utils/notify');
const { emitToUser } = require('../utils/socket');

// Expires pending bookings whose expiresAt is in the past
const expireBookings = async () => {
  try {
    const now = new Date();
    const toExpire = await Booking.find({ status: 'pending', expiresAt: { $lte: now } }).populate({ path: 'property', select: 'title owner' }).populate('user', 'email name');
    for (const b of toExpire) {
      b.status = 'rejected';
      b.expiresAt = undefined;
      b.statusHistory.push({
        status: 'rejected',
        note: 'Booking request expired automatically after 24 hours',
      });
      await b.save();
      notifyRenter(b.user.email, `Your booking request for ${b.property.title} has expired.`);
      notifyOwner(b.property.owner, `A booking request for ${b.property.title} has expired.`);
      emitToUser(b.user._id.toString(), 'bookingUpdated', { bookingId: b._id, status: 'rejected' });
    }
  } catch (err) {
    console.error('Error expiring bookings:', err);
  }
};

// Run every 10 minutes
const start = () => {
  expireBookings();
  setInterval(expireBookings, 1000 * 60 * 10);
};

module.exports = { start };
