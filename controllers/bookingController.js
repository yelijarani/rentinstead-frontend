const Booking = require('../models/Booking');
const Property = require('../models/Property');
const User = require('../models/User');
const { notifyOwner, notifyRenter } = require('../utils/notify');
const { emitToUser } = require('../utils/socket');

const normalizeBookingStatus = (status) => {
  const normalized = String(status || '').toLowerCase().trim();

  if (normalized === 'pending' || normalized === 'confirmed' || normalized === 'rejected') {
    return normalized;
  }

  if (normalized === 'declined' || normalized === 'cancelled' || normalized === 'expired') {
    return 'rejected';
  }

  return 'pending';
};

const propertySelect = 'title description address rent price bedrooms bathrooms imageUrl images location owner';

const populateProperty = {
  path: 'property',
  select: propertySelect,
  populate: {
    path: 'owner',
    select: 'name email phone',
  },
};

const checkDateOverlap = (existingBooking, checkIn, checkOut) => {
  const existingStart = new Date(existingBooking.checkIn);
  const existingEnd = new Date(existingBooking.checkOut);
  return checkIn < existingEnd && checkOut > existingStart;
};

exports.createBooking = async (req, res) => {
  const { propertyId, fullName, email, phoneNumber, checkIn, checkOut, guests, message } = req.body;
  if (!propertyId || !fullName || !email || !phoneNumber || !checkIn || !checkOut || !guests) {
    return res.status(400).json({ message: 'Please fill in all required fields.' });
  }

  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  if (isNaN(checkInDate) || isNaN(checkOutDate)) {
    return res.status(400).json({ message: 'Provided dates are invalid.' });
  }
  if (checkOutDate <= checkInDate) {
    return res.status(400).json({ message: 'Check-out must be after check-in.' });
  }   
  if (Number(guests) <= 0) {
    return res.status(400).json({ message: 'Guests must be greater than 0.' });
  }

  const property = await Property.findById(propertyId);
  if (!property) {
    return res.status(404).json({ message: 'Property not found.' });
  }

  // Prevent overlapping with already confirmed bookings
  const overlapping = await Booking.findOne({
    property: propertyId,
    status: { $in: ['confirmed', 'Confirmed'] },
    $or: [
      { checkIn: { $lt: checkOutDate }, checkOut: { $gt: checkInDate } },
    ],
  });

  if (overlapping) {
    return res.status(400).json({ message: 'This property is already booked for the selected dates.' });
  }

  // Check instant book eligibility
  const renter = await User.findById(req.user._id).select('trusted name email');
  const isInstantEligible = property.instantBook && renter?.trusted;

  const bookingStatus = isInstantEligible ? 'confirmed' : 'pending';
  const bookingData = {
    property: propertyId,
    user: req.user._id,
    fullName,
    email,
    phoneNumber,
    checkIn: checkInDate,
    checkOut: checkOutDate,
    guests: Number(guests),
    message,
    status: bookingStatus,
    statusHistory: [
      {
        status: bookingStatus,
        changedBy: req.user._id,
        note: isInstantEligible ? 'Instant booking confirmed' : 'Booking request submitted',
      },
    ],
  };

  if (!isInstantEligible) {
    bookingData.expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // expires in 24 hours
  }

  const booking = await Booking.create(bookingData);

  // Notify owner of pending request or renter of instant booking
  if (isInstantEligible) {
    notifyRenter(renter.email, `Your booking for ${property.title} was instantly confirmed.`);
    notifyOwner(property.owner, `A booking was instantly confirmed for your property ${property.title}.`);
    emitToUser(req.user._id, 'bookingUpdated', { bookingId: booking._id, status: 'confirmed' });
    emitToUser(property.owner.toString(), 'newBookingRequest', { bookingId: booking._id, status: 'confirmed' });
  } else {
    notifyOwner(property.owner, `New booking request for ${property.title}.`);
    notifyRenter(renter.email, `Your booking request for ${property.title} has been submitted.`);
    emitToUser(property.owner.toString(), 'newBookingRequest', { bookingId: booking._id, status: 'pending' });
  }

  res.status(201).json(booking);
};

exports.getMyBookings = async (req, res) => {
  const rawStatus = String(req.query.status || '').toLowerCase().trim();
  const query = { user: req.user._id };

  if (rawStatus === 'pending' || rawStatus === 'confirmed' || rawStatus === 'rejected') {
    query.status = rawStatus;
  }

  const bookings = await Booking.find(query)
    .populate(populateProperty)
    .sort({ createdAt: -1 });

  const normalizedBookings = bookings.map((booking) => {
    const doc = booking.toObject();
    doc.status = normalizeBookingStatus(doc.status);
    if (doc.property && doc.property.owner) {
      doc.property.owner = doc.property.owner.toObject?.() || doc.property.owner;
    }
    return doc;
  });

  res.json(normalizedBookings);
};

// Renter: get pending bookings for current user
exports.getPendingBookings = async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id, status: 'pending' })
    .populate(populateProperty)
    .sort({ createdAt: -1 });

  const normalizedBookings = bookings.map((booking) => {
    const doc = booking.toObject();
    doc.status = normalizeBookingStatus(doc.status);
    return doc;
  });

  res.json(normalizedBookings);
};

// Owner: get incoming booking requests (Pending)
exports.getIncomingRequests = async (req, res) => {
  const ownerId = req.user._id;
  const requests = await Booking.find({ status: 'pending' })
    .populate({
      path: 'property',
      match: { owner: ownerId },
      select: propertySelect,
    })
    .populate('user', 'name email phone trusted')
    .sort({ createdAt: -1 });

  const filtered = requests.filter((booking) => booking.property && normalizeBookingStatus(booking.status) === 'pending');
  res.json(filtered);
};

exports.getOwnerBookings = async (req, res) => {
  const ownerId = req.user._id;
  const ownerProperties = await Property.find({ owner: ownerId }).select('_id');
  const propertyIds = ownerProperties.map((property) => property._id);

  const bookings = await Booking.find({ property: { $in: propertyIds } })
    .populate(populateProperty)
    .populate('user', 'name email phone trusted')
    .sort({ createdAt: -1 });

  res.json(bookings);
};

exports.acceptBooking = async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate({ path: 'property', select: 'title owner' })
    .populate('user', 'name email');
  if (!booking) return res.status(404).json({ message: 'Booking not found.' });
  if (booking.property.owner.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Not authorized.' });
  if (normalizeBookingStatus(booking.status) !== 'pending') return res.status(400).json({ message: 'Booking is not pending.' });

  const overlapping = await Booking.findOne({
    property: booking.property._id,
    status: 'confirmed',
    $or: [
      { checkIn: { $lt: booking.checkOut }, checkOut: { $gt: booking.checkIn } },
    ],
  });
  if (overlapping) return res.status(400).json({ message: 'Property already booked for those dates.' });

  booking.status = 'confirmed';
  booking.expiresAt = undefined;
  booking.statusHistory.push({
    status: 'confirmed',
    changedBy: req.user._id,
    note: 'Booking accepted by owner',
  });
  await booking.save();
  notifyRenter(booking.user.email, `Your booking request for ${booking.property.title} was confirmed.`);
  notifyOwner(booking.property.owner, `You confirmed a booking request for ${booking.property.title}.`);
  emitToUser(booking.user._id.toString(), 'bookingUpdated', { bookingId: booking._id, status: 'confirmed' });
  return res.json(booking);
};

exports.rejectBooking = async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate({ path: 'property', select: 'title owner' })
    .populate('user', 'name email');
  if (!booking) return res.status(404).json({ message: 'Booking not found.' });
  if (booking.property.owner.toString() !== req.user._id.toString()) return res.status(403).json({ message: 'Not authorized.' });
  if (normalizeBookingStatus(booking.status) !== 'pending') return res.status(400).json({ message: 'Booking is not pending.' });

  booking.status = 'rejected';
  booking.expiresAt = undefined;
  booking.statusHistory.push({
    status: 'rejected',
    changedBy: req.user._id,
    note: 'Booking rejected by owner',
  });
  await booking.save();
  notifyRenter(booking.user.email, `Your booking request for ${booking.property.title} was rejected.`);
  notifyOwner(booking.property.owner, `You rejected a booking request for ${booking.property.title}.`);
  emitToUser(booking.user._id.toString(), 'bookingUpdated', { bookingId: booking._id, status: 'rejected' });
  return res.json(booking);
};

// Owner accepts or declines a booking request via legacy endpoint
exports.respondToRequest = async (req, res) => {
  const { action } = req.body; // 'accept' or 'decline'
  if (action === 'accept') {
    return exports.acceptBooking(req, res);
  }
  if (action === 'decline') {
    return exports.rejectBooking(req, res);
  }
  return res.status(400).json({ message: 'Invalid action.' });
};

exports.getBookingById = async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate(populateProperty)
    .populate('user', 'name email');
  if (!booking) {
    return res.status(404).json({ message: 'Booking not found.' });
  }
  if (booking.user._id.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not authorized to view this booking.' });
  }
  res.json(booking);
};

exports.cancelBooking = async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    return res.status(404).json({ message: 'Booking not found.' });
  }
  if (booking.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: 'Not authorized to cancel this booking.' });
  }

  booking.status = 'rejected';
  booking.expiresAt = undefined;
  booking.statusHistory.push({
    status: 'rejected',
    changedBy: req.user._id,
    note: 'Booking cancelled by renter',
  });
  await booking.save();
  res.json({ message: 'Booking cancelled successfully.', booking });
};
