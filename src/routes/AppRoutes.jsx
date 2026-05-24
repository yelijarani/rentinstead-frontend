import { Routes, Route, Navigate } from 'react-router-dom';
import Home from '../pages/Home';
import Properties from '../pages/Properties';
import PropertyDetails from '../pages/PropertyDetails';
import ProductListingPage from '../pages/ProductListingPage';
import ListingDetails from '../pages/ListingDetails';
import BookingConfirmation from '../pages/BookingConfirmation';
import Login from '../pages/Login';
import Register from '../pages/Register';
import Dashboard from '../pages/Dashboard';
import OwnerDashboard from '../pages/OwnerDashboard';
import RenterDashboard from '../pages/RenterDashboard';
import Messages from '../pages/Messages';
import BookProperty from '../pages/BookProperty';
import BookProduct from '../pages/BookProduct';
import Cart from '../pages/Cart';
import Bookings from '../pages/Bookings';
import MyBookings from '../pages/MyBookings';
import BookingRequests from '../pages/BookingRequests';
import CreateListing from '../pages/CreateListing';
import MyListings from '../pages/MyListings';
import PrivateRoute from './PrivateRoute';
import AdminRoute from './AdminRoute';
import OwnerRoute from './OwnerRoute';
import RenterRoute from './RenterRoute';
import DashboardRedirect from './DashboardRedirect';
import AdminLogin from '../pages/admin/AdminLogin';
import AdminLayout from '../layouts/AdminLayout';
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminUsers from '../pages/admin/AdminUsers';
import AdminCategories from '../pages/admin/AdminCategories';
import AdminListings from '../pages/admin/AdminListings';
import AdminBookings from '../pages/admin/AdminBookings';
import AdminMessages from '../pages/admin/AdminMessages';
import AdminPayments from '../pages/admin/AdminPayments';
import AdminAnalytics from '../pages/admin/AdminAnalytics';
import AdminReports from '../pages/admin/AdminReports';
import AdminSettings from '../pages/admin/AdminSettings';
import AdminNotifications from '../pages/admin/AdminNotifications';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/properties" element={<Properties />} />
      <Route path="/products/:category" element={<ProductListingPage />} />
      <Route path="/product/:id" element={<ListingDetails />} />
      <Route path="/listing/:id" element={<ListingDetails />} />
      <Route path="/booking/:listingId" element={<BookingConfirmation />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/product/book/:id" element={<BookProduct />} />
      <Route path="/bookings" element={<Bookings />} />
      <Route path="/book/:id" element={<BookProperty />} />
      <Route path="/my-bookings" element={<PrivateRoute><Navigate to="/my-bookings/pending" replace /></PrivateRoute>} />
      <Route path="/my-bookings/:status" element={<PrivateRoute><MyBookings /></PrivateRoute>} />
      <Route path="/booking-requests" element={<PrivateRoute><BookingRequests /></PrivateRoute>} />
      <Route path="/create-listing" element={<PrivateRoute><CreateListing /></PrivateRoute>} />
      <Route path="/my-listings" element={<PrivateRoute><MyListings /></PrivateRoute>} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/dashboard" element={<PrivateRoute><DashboardRedirect /></PrivateRoute>} />
      <Route path="/dashboard/:tab" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/owner-dashboard" element={<OwnerRoute><OwnerDashboard /></OwnerRoute>} />
      <Route path="/renter-dashboard" element={<RenterRoute><RenterDashboard /></RenterRoute>} />
      <Route path="/messages" element={<PrivateRoute><Messages /></PrivateRoute>} />

      {/* Admin Routes */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route
        path="/admin/dashboard"
        element={
          <PrivateRoute redirectTo="/admin/login">
            <AdminRoute>
              <Navigate to="/admin/overview" replace />
            </AdminRoute>
          </PrivateRoute>
        }
      />
      <Route path="/admin-dashboard" element={<PrivateRoute redirectTo="/admin/login"><AdminRoute><Navigate to="/admin" replace /></AdminRoute></PrivateRoute>} />
      <Route
        path="/admin"
        element={
          <PrivateRoute redirectTo="/admin/login">
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          </PrivateRoute>
        }
      >
        <Route index element={<Navigate to="overview" replace />} />
        <Route path="overview" element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="listings" element={<AdminListings />} />
        <Route path="bookings" element={<AdminBookings />} />
        <Route path="notifications" element={<AdminNotifications />} />
        <Route path="messages" element={<AdminMessages />} />
        <Route path="payments" element={<AdminPayments />} />
        <Route path="analytics" element={<AdminAnalytics />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
