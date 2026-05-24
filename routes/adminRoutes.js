const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/adminController');
const protect = require('../middleware/authMiddleware');
const admin = require('../middleware/adminMiddleware');

router.use(protect, admin);

router.route('/users').get(getUsers);
router.route('/user/:id').delete(deleteUser);
router.route('/ban/:id').patch(banUser);
router.route('/user/:id/role').patch(updateUserRole);
router.route('/user/:id/trust').patch(verifyKYC);
router.route('/categories').get(getCategories).post(createCategory);
router.route('/categories/:slug').patch(updateCategory).delete(deleteCategory);

router.route('/listings').get(getListings);
router.route('/listings/:id').patch(updateListing);
router.route('/listings/:id').delete(deleteListing);
router.route('/approve/:id').patch(approveListing);

router.route('/bookings').get(getBookings);
router.route('/bookings/:id/status').patch(updateBookingStatus);

router.route('/payments').get(getPayments);
router.route('/payments/:id/refund').patch(refundPayment);

router.route('/reports').get(getReports);
router.route('/analytics').get(getAnalytics);

module.exports = router;
