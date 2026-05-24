const User = require('../models/User');
const Property = require('../models/Property');
const Booking = require('../models/Booking');
const Payment = require('../models/Payment');
const Category = require('../models/Category');

const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const getConfiguredAdminEmail = () => process.env.ADMIN_EMAIL?.trim().toLowerCase();

const ensureSingleAdminRoleAssignment = (req, role) => {
  if (role !== 'admin') {
    return;
  }

  const configuredAdminEmail = getConfiguredAdminEmail();
  if (!configuredAdminEmail) {
    throw new Error('ADMIN_EMAIL is not configured. Admin access is unavailable.');
  }

  if (req.user?.email?.toLowerCase() !== configuredAdminEmail) {
    throw new Error('Only the configured admin can grant admin access.');
  }
};

const buildMonthSeries = (entries) => {
  const data = Array.from({ length: 12 }, (_, index) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (11 - index));

    return {
      name: monthNames[date.getMonth()],
      amount: 0,
      month: date.getMonth() + 1,
      year: date.getFullYear(),
    };
  });

  entries.forEach((entry) => {
    const target = data.find((item) => item.month === entry._id.month && item.year === entry._id.year);
    if (target) {
      target.amount = entry.total;
    }
  });

  return data;
};

const buildArrayFilter = (search) => {
  if (!search) {
    return [];
  }

  const term = search.trim();
  if (!term) {
    return [];
  }

  return [
    { name: { $regex: term, $options: 'i' } },
    { email: { $regex: term, $options: 'i' } },
  ];
};

const normalizeCategorySlug = (value) => {
  const slug = (value || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return slug;
};

const getCategories = async (req, res) => {
  const categories = await Category.find().sort({ group: 1, title: 1 });
  res.json(categories);
};

const createCategory = async (req, res) => {
  const title = req.body.title?.trim();
  const slug = normalizeCategorySlug(req.body.slug || title);

  if (!title) {
    res.status(400);
    throw new Error('Category title is required');
  }

  if (!slug) {
    res.status(400);
    throw new Error('Category slug is required');
  }

  const existing = await Category.findOne({ slug });
  if (existing) {
    res.status(409);
    throw new Error('Category slug already exists');
  }

  const category = await Category.create({
    title,
    slug,
    label: title,
    description: req.body.description?.trim() || '',
    emoji: req.body.emoji || '✨',
    accent: req.body.accent || 'from-emerald-500 to-lime-600',
    group: req.body.group || 'Custom',
    isBuiltIn: false,
  });

  res.status(201).json(category);
};

const updateCategory = async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug });
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  if (req.body.title !== undefined) {
    category.title = req.body.title.trim();
    category.label = req.body.title.trim();
  }

  if (req.body.slug !== undefined) {
    const nextSlug = normalizeCategorySlug(req.body.slug);
    if (!nextSlug) {
      res.status(400);
      throw new Error('Category slug is required');
    }

    const duplicate = await Category.findOne({ slug: nextSlug, _id: { $ne: category._id } });
    if (duplicate) {
      res.status(409);
      throw new Error('Category slug already exists');
    }

    category.slug = nextSlug;
  }

  if (req.body.description !== undefined) {
    category.description = req.body.description.trim();
  }

  if (req.body.emoji !== undefined) {
    category.emoji = req.body.emoji;
  }

  if (req.body.accent !== undefined) {
    category.accent = req.body.accent;
  }

  if (req.body.group !== undefined) {
    category.group = req.body.group;
  }

  await category.save();
  res.json(category);
};

const deleteCategory = async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug });
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  if (category.isBuiltIn) {
    res.status(400);
    throw new Error('Cannot delete built-in categories');
  }

  await Category.deleteOne({ _id: category._id });
  res.json({ message: 'Category removed' });
};

const getUsers = async (req, res) => {
  const search = req.query.search || '';
  const role = req.query.role || 'all';
  const status = req.query.status || 'all';
  const query = {};

  if (role !== 'all') query.role = role;
  if (status !== 'all') query.status = status;

  if (search) {
    query.$or = buildArrayFilter(search);
  }

  const users = await User.find(query).select('-password').sort({ createdAt: -1 });
  res.json(users);
};

const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (user.role === 'admin') {
    res.status(400);
    throw new Error('Cannot delete admin user');
  }

  await User.deleteOne({ _id: user._id });
  res.json({ message: 'User removed' });
};

const banUser = async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (user.role === 'admin') {
    res.status(400);
    throw new Error('Cannot ban admin user');
  }

  user.status = user.status === 'banned' ? 'active' : 'banned';
  const updatedUser = await user.save();

  res.json({
    _id: updatedUser._id,
    name: updatedUser.name,
    email: updatedUser.email,
    status: updatedUser.status,
  });
};

const updateUserRole = async (req, res) => {
  const { role } = req.body;
  const allowedRoles = ['user', 'owner', 'admin'];

  if (!allowedRoles.includes(role)) {
    res.status(400);
    throw new Error('Invalid role');
  }

  ensureSingleAdminRoleAssignment(req, role);

  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  if (user.role === 'admin' && role !== 'admin') {
    res.status(400);
    throw new Error('Cannot change the configured admin role');
  }

  user.role = role;
  await user.save();

  res.json({
    _id: user._id,
    role: user.role,
    status: user.status,
    trusted: user.trusted,
  });
};

const verifyKYC = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  user.trusted = req.body.trusted ?? !user.trusted;
  await user.save();

  res.json({
    _id: user._id,
    trusted: user.trusted,
    status: user.status,
  });
};

const getListings = async (req, res) => {
  const search = req.query.search || '';
  const status = req.query.status || 'all';
  const query = {};

  if (status !== 'all') query.status = status;
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { category: { $regex: search, $options: 'i' } },
    ];
  }

  const properties = await Property.find(query)
    .populate('owner', 'name email')
    .sort({ createdAt: -1 });

  res.json(properties);
};

const updateListing = async (req, res) => {
  const property = await Property.findById(req.params.id);

  if (!property) {
    res.status(404);
    throw new Error('Listing not found');
  }

  const updates = {};
  const fields = ['title', 'description', 'category', 'condition', 'price', 'replacementValue', 'location', 'availability', 'imageUrl', 'images', 'status', 'featured', 'rent', 'instantBook', 'bedrooms', 'bathrooms', 'address'];

  fields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  if (updates.price !== undefined) {
    updates.price = Number(updates.price);
  }

  if (updates.replacementValue !== undefined) {
    updates.replacementValue = Number(updates.replacementValue);
  }

  const updatedProperty = await Property.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  }).populate('owner', 'name email');

  res.json(updatedProperty);
};

const deleteListing = async (req, res) => {
  const property = await Property.findById(req.params.id);

  if (!property) {
    res.status(404);
    throw new Error('Listing not found');
  }

  await Property.deleteOne({ _id: property._id });
  res.json({ message: 'Listing removed' });
};

const approveListing = async (req, res) => {
  const { status = 'approved' } = req.body;
  const property = await Property.findById(req.params.id);

  if (!property) {
    res.status(404);
    throw new Error('Listing not found');
  }

  property.status = status;
  const updatedProperty = await property.save();
  res.json(updatedProperty);
};

const getBookings = async (req, res) => {
  const search = req.query.search || '';
  const status = req.query.status || 'all';
  const query = {};

  if (status !== 'all') query.status = status;
  if (search) {
    query.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }

  const bookings = await Booking.find(query)
    .populate('user', 'name email')
    .populate('property', 'title price images')
    .sort({ createdAt: -1 });

  res.json(bookings);
};

const updateBookingStatus = async (req, res) => {
  const { status, note } = req.body;
  const validStatuses = ['pending', 'confirmed', 'rejected'];

  if (!validStatuses.includes(status)) {
    res.status(400);
    throw new Error('Invalid booking status');
  }

  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    res.status(404);
    throw new Error('Booking not found');
  }

  booking.status = status;
  booking.statusHistory.push({
    status,
    changedBy: req.user._id,
    note: note || 'Updated by admin',
    createdAt: new Date(),
  });

  await booking.save();
  res.json(booking);
};

const getPayments = async (req, res) => {
  const search = req.query.search || '';
  const status = req.query.status || 'all';
  const query = {};

  if (status !== 'all') query.status = status;
  if (search) {
    query.$or = [
      { razorpayPaymentId: { $regex: search, $options: 'i' } },
      { stripePaymentIntentId: { $regex: search, $options: 'i' } },
    ];
  }

  const payments = await Payment.find(query)
    .populate('userId', 'name email')
    .populate({
      path: 'bookingId',
      select: 'listingTitle listingCategory pricing bookingStatus paymentStatus',
    })
    .sort({ createdAt: -1 });

  res.json(payments);
};

const refundPayment = async (req, res) => {
  const payment = await Payment.findById(req.params.id);
  if (!payment) {
    res.status(404);
    throw new Error('Payment not found');
  }

  const refundAmount = req.body.refundAmount ?? payment.amount;
  payment.refundAmount = Number(refundAmount);
  payment.refundStatus = 'pending';
  payment.status = 'refunded';
  payment.refundReason = req.body.reason || 'Admin-initiated refund';

  await payment.save();
  res.json(payment);
};

const getReports = async (req, res) => {
  const bannedUsers = await User.find({ status: 'banned' }).limit(5).select('name email role status');
  const pendingListings = await Property.find({ status: 'pending' }).limit(5).populate('owner', 'name email');
  const failedPayments = await Payment.find({ status: 'failed' }).limit(5).populate('userId', 'name email');
  const cancelledBookings = await Booking.find({ status: 'cancelled' }).limit(5).populate('user', 'name email').populate('property', 'title');

  const reports = [
    {
      id: 'fraud-alerts',
      title: 'Fraud Alerts',
      severity: 'critical',
      description: `${bannedUsers.length} high-risk accounts require review.`,
      items: bannedUsers,
    },
    {
      id: 'pending-listings',
      title: 'Pending Listings',
      severity: 'warning',
      description: `${pendingListings.length} listings are waiting for moderation.`,
      items: pendingListings,
    },
    {
      id: 'payment-failures',
      title: 'Payment Failures',
      severity: 'warning',
      description: `${failedPayments.length} recent payments failed and may need follow-up.`,
      items: failedPayments,
    },
    {
      id: 'cancelled-bookings',
      title: 'Cancelled Bookings',
      severity: 'info',
      description: `${cancelledBookings.length} bookings were cancelled and should be reviewed.`,
      items: cancelledBookings,
    },
  ];

  res.json(reports);
};

const getAnalytics = async (req, res) => {
  const [
    totalUsersAgg,
    totalListingsAgg,
    totalBookingsAgg,
    activeBookingsAgg,
    pendingApprovalsAgg,
    bannedUsersAgg,
    pendingPayoutsAgg,
    refundsPendingAgg,
    failedPaymentAgg,
    cancelledBookingAgg,
    revenueAggregation,
    monthlyRevenueEntries,
    monthlyUserEntries,
    monthlyBookingEntries,
    topCategories,
    recentUsers,
    recentListings,
    recentBookings,
    recentPayments,
  ] = await Promise.all([
    User.aggregate([{ $count: 'count' }]),
    Property.aggregate([{ $match: { status: 'approved' } }, { $count: 'count' }]),
    Booking.aggregate([{ $count: 'count' }]),
    Booking.aggregate([{ $match: { status: 'confirmed' } }, { $count: 'count' }]),
    Property.aggregate([{ $match: { status: 'pending' } }, { $count: 'count' }]),
    User.aggregate([{ $match: { status: 'banned' } }, { $count: 'count' }]),
    Payment.aggregate([{ $match: { status: 'processing' } }, { $count: 'count' }]),
    Payment.aggregate([{ $match: { refundStatus: 'pending' } }, { $count: 'count' }]),
    Payment.aggregate([{ $match: { status: 'failed' } }, { $count: 'count' }]),
    Booking.aggregate([{ $match: { status: 'cancelled' } }, { $count: 'count' }]),
    Payment.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    Payment.aggregate([
      { $match: { status: 'completed' } },
      {
        $group: {
          _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    User.aggregate([
      {
        $group: {
          _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
          total: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    Booking.aggregate([
      {
        $group: {
          _id: { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
          total: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
    Property.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 },
    ]),
    User.find({})
      .select('name email role status createdAt trusted')
      .sort({ createdAt: -1 })
      .limit(5),
    Property.find({})
      .populate('owner', 'name email')
      .sort({ createdAt: -1 })
      .limit(5),
    Booking.find({})
      .populate('user', 'name email')
      .populate('property', 'title price images')
      .sort({ createdAt: -1 })
      .limit(5),
    Payment.find({})
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(5),
  ]);

  const totalUsers = totalUsersAgg[0]?.count || 0;
  const totalListings = totalListingsAgg[0]?.count || 0;
  const totalBookings = totalBookingsAgg[0]?.count || 0;
  const activeBookings = activeBookingsAgg[0]?.count || 0;
  const pendingApprovals = pendingApprovalsAgg[0]?.count || 0;
  const bannedUsers = bannedUsersAgg[0]?.count || 0;
  const pendingPayouts = pendingPayoutsAgg[0]?.count || 0;
  const refundsPending = refundsPendingAgg[0]?.count || 0;
  const failedPaymentCount = failedPaymentAgg[0]?.count || 0;
  const cancelledBookingCount = cancelledBookingAgg[0]?.count || 0;
  const totalRevenue = revenueAggregation?.[0]?.total || 0;
  const reportsCount = [bannedUsers > 0, pendingApprovals > 0, failedPaymentCount > 0, cancelledBookingCount > 0].filter(Boolean).length;
  const complaintsCount = bannedUsers + pendingApprovals + failedPaymentCount + cancelledBookingCount;

  const activityFeed = [
    ...recentUsers.map((user) => ({
      type: 'user',
      title: `${user.name} joined the platform`,
      subtitle: user.email,
      timestamp: new Date(user.createdAt).getTime(),
      time: new Date(user.createdAt).toLocaleString(),
    })),
    ...recentListings.map((listing) => ({
      type: 'listing',
      title: `${listing.title} is now live`,
      subtitle: listing.owner?.email || 'Owner review pending',
      timestamp: new Date(listing.createdAt).getTime(),
      time: new Date(listing.createdAt).toLocaleString(),
    })),
    ...recentBookings.map((booking) => ({
      type: 'booking',
      title: `Booking ${booking.status} for ${booking.property?.title || 'a rental item'}`,
      subtitle: booking.user?.email || 'Unknown customer',
      timestamp: new Date(booking.createdAt).getTime(),
      time: new Date(booking.createdAt).toLocaleString(),
    })),
    ...recentPayments.map((payment) => ({
      type: 'payment',
      title: `${payment.status} payment received`,
      subtitle: payment.userId?.email || 'Customer details unavailable',
      timestamp: new Date(payment.createdAt).getTime(),
      time: new Date(payment.createdAt).toLocaleString(),
    })),
  ]
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 10);

  res.json({
    totalUsers,
    totalListings,
    activeListings: totalListings,
    totalBookings,
    activeBookings,
    totalRevenue,
    monthlyRevenue: buildMonthSeries(monthlyRevenueEntries),
    monthlyUsers: buildMonthSeries(monthlyUserEntries),
    bookingTrend: buildMonthSeries(monthlyBookingEntries),
    topCategories,
    pendingApprovals,
    pendingPayouts,
    refundsPending,
    bannedUsers,
    reportsCount,
    complaintsCount,
    recentUsers,
    recentListings,
    recentBookings,
    recentPayments,
    activityFeed,
  });
};

module.exports = {
  getUsers,
  deleteUser,
  banUser,
  updateUserRole,
  verifyKYC,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getListings,
  updateListing,
  deleteListing,
  approveListing,
  getBookings,
  updateBookingStatus,
  getPayments,
  refundPayment,
  getReports,
  getAnalytics,
};
