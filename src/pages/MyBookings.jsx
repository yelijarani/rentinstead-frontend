import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getMyBookings, cancelBooking } from '../services/bookingService';
import ContactModal from '../components/ContactModal';
import BookingStatusModal from '../components/BookingStatusModal';
import StatusBadge from '../components/StatusBadge';
import { useToast } from '../context/ToastContext';
import { initSocket } from '../services/socketService';

const bookingTabs = [
  { key: 'pending', label: 'Pending Bookings', apiStatus: 'pending', description: 'Requests that are waiting for owner approval.' },
  { key: 'confirmed', label: 'Confirmed Bookings', apiStatus: 'confirmed', description: 'Bookings that have been confirmed by the owner.' },
  { key: 'rejected', label: 'Rejected Bookings', apiStatus: 'rejected', description: 'Booking requests rejected by the owner. Contact options are disabled.' },
];

function MyBookings() {
  const { token, user, logout } = useAuth();
  const { addToast } = useToast();
  const { status } = useParams();
  const navigate = useNavigate();

  const activeTab = bookingTabs.find((tab) => tab.key === status) || bookingTabs[0];
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancelling, setCancelling] = useState(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactOwner, setContactOwner] = useState(null);
  const [contactPropertyTitle, setContactPropertyTitle] = useState('');
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [selectedBooking, setSelectedBooking] = useState(null);

  useEffect(() => {
    if (!status || !bookingTabs.some((tab) => tab.key === status)) {
      navigate('/my-bookings/pending', { replace: true });
    }
  }, [status, navigate]);

  const fetchBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getMyBookings(token, activeTab.apiStatus);
      setBookings(data);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/login', { replace: true });
        setError('Unauthorized. Please login again.');
      } else {
        setError(err.response?.data?.message || err.message || 'Unable to load bookings.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    fetchBookings();
  }, [token, activeTab.apiStatus]);

  useEffect(() => {
    if (!token || !user) return;
    const socket = initSocket(user._id);

    const handleBookingUpdated = ({ bookingId, status: updatedStatus }) => {
      if (!bookingId) return;
      const normalizedStatus = String(updatedStatus || '').toLowerCase();
      addToast(
        `Booking status updated: ${normalizedStatus}`,
        normalizedStatus === 'confirmed' ? 'success' : normalizedStatus === 'rejected' || normalizedStatus === 'declined' ? 'error' : 'warning'
      );
      fetchBookings();
    };

    socket.on('bookingUpdated', handleBookingUpdated);

    return () => {
      socket.off('bookingUpdated', handleBookingUpdated);
    };
  }, [token, user]);

  const handleCancel = async (bookingId) => {
    setCancelling(bookingId);
    try {
      await cancelBooking(bookingId, token);
      addToast('Booking cancelled successfully', 'success');
      await fetchBookings();
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'Unable to cancel booking.';
      addToast(errorMsg, 'error');
      setError(errorMsg);
    } finally {
      setCancelling(null);
    }
  };

  const openContact = (booking) => {
    const prop = booking.property || {};
    const owner = prop.owner || null;
    if (owner) {
      setContactOwner(owner);
      setContactPropertyTitle(prop.title || 'property');
      setContactOpen(true);
      return;
    }

    setContactOwner({ name: prop.owner?.name || '', email: booking.email || '', phone: booking.phoneNumber || '' });
    setContactPropertyTitle(prop.title || 'property');
    setContactOpen(true);
  };

  const openStatusModal = (booking) => {
    setSelectedBooking(booking);
    setStatusModalOpen(true);
  };

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-white/90 p-8 shadow-xl backdrop-blur-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-slate-900">My Bookings</h1>
            <p className="mt-2 text-slate-600">Manage your booking requests, confirmed stays, and declined reservations.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            {bookingTabs.map((tab) => (
              <NavLink
                key={tab.key}
                to={`/my-bookings/${tab.key}`}
                className={({ isActive }) =>
                  `rounded-full px-5 py-3 text-sm font-semibold transition ${
                    isActive ? 'bg-cyan-600 text-white shadow-lg' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`
                }
              >
                {tab.label}
              </NavLink>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-3xl bg-slate-50 p-8 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">{activeTab.label}</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600">{activeTab.description}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/properties"
              className="inline-flex items-center justify-center rounded-full bg-white px-4 py-3 text-sm font-semibold text-slate-900 shadow-sm hover:bg-slate-100"
            >
              Browse Properties
            </Link>
          </div>
        </div>
      </div>

      {error && <div className="rounded-3xl bg-rose-50 p-4 text-sm text-rose-700 shadow-sm">{error}</div>}

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="animate-pulse rounded-3xl bg-white p-8 shadow-sm" />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-3xl bg-white p-10 text-center shadow-sm">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-cyan-100 text-cyan-700">
            <span className="text-3xl">📁</span>
          </div>
          <h2 className="text-2xl font-semibold text-slate-900">No {activeTab.label.toLowerCase()}</h2>
          <p className="mt-3 text-slate-600">
            {activeTab.key === 'pending' && 'You do not have any pending booking requests right now.'}
            {activeTab.key === 'confirmed' && 'No confirmed bookings yet. Book a stay and come back later.'}
            {activeTab.key === 'rejected' && 'No rejected requests at the moment.'}
          </p>
          <Link to="/properties" className="mt-6 inline-flex rounded-full bg-cyan-600 px-6 py-3 text-sm font-semibold text-white shadow-lg hover:bg-cyan-700">
            Browse Properties
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-2">
          {bookings.map((booking) => {
            const property = booking.property || {};
            const owner = property.owner || {};
            const bookingStatusKey = (booking.status || '').toLowerCase();
            const isPendingBooking = bookingStatusKey === 'pending';
            const isConfirmedBooking = bookingStatusKey === 'confirmed';
            const isRejectedBooking = bookingStatusKey === 'declined' || bookingStatusKey === 'rejected';
            const nights = Math.max(
              1,
              Math.ceil((new Date(booking.checkOut) - new Date(booking.checkIn)) / (1000 * 60 * 60 * 24))
            );
            const rentAmount = Number(property.rent) || 0;
            const totalPrice = rentAmount > 0 ? nights * rentAmount : null;
            return (
              <div key={booking._id} className="overflow-hidden rounded-3xl bg-white shadow-lg">
                <div className="relative h-56 overflow-hidden bg-slate-200">
                  <img
                    src={property.imageUrl || 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80'}
                    alt={property.title || 'Property image'}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                  <div className="absolute right-4 top-4">
                    <StatusBadge status={booking.status} />
                  </div>
                  <button
                    type="button"
                    onClick={() => openStatusModal(booking)}
                    className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-2 text-sm font-semibold text-slate-900 shadow-sm hover:bg-white"
                  >
                    Details
                  </button>
                </div>

                <div className="p-6">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="text-2xl font-bold text-slate-900">{property.title || 'Rental property'}</h3>
                      <p className="mt-2 text-sm text-slate-500">{property.address}</p>
                    </div>
                    {isConfirmedBooking && (
                      <div className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">
                        ${property.rent || 'N/A'}/mo
                      </div>
                    )}
                  </div>

                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-3xl bg-slate-50 p-4 text-sm text-slate-700">
                      <div className="text-slate-500">Check-in</div>
                      <div className="mt-2 font-semibold text-slate-900">{new Date(booking.checkIn).toLocaleDateString()}</div>
                    </div>
                    <div className="rounded-3xl bg-slate-50 p-4 text-sm text-slate-700">
                      <div className="text-slate-500">Check-out</div>
                      <div className="mt-2 font-semibold text-slate-900">{new Date(booking.checkOut).toLocaleDateString()}</div>
                    </div>
                  </div>

                  {(isPendingBooking || isConfirmedBooking) && totalPrice !== null && (
                    <div className="mt-6 rounded-3xl bg-slate-100 p-4 text-sm text-slate-900">
                      <div className="text-slate-500">Total Price</div>
                      <div className="mt-2 text-xl font-semibold">${totalPrice.toLocaleString()}</div>
                      <div className="text-xs text-slate-500">{nights} night(s) × ${rentAmount}/night</div>
                    </div>
                  )}

                  {isConfirmedBooking && (
                    <div className="mt-6 grid gap-3 sm:grid-cols-3 text-sm text-slate-700">
                      <div className="rounded-3xl bg-slate-50 p-4">
                        <div className="text-slate-500">Guests</div>
                        <div className="mt-2 font-semibold text-slate-900">{booking.guests}</div>
                      </div>
                      <div className="rounded-3xl bg-slate-50 p-4">
                        <div className="text-slate-500">Booked on</div>
                        <div className="mt-2 font-semibold text-slate-900">{new Date(booking.createdAt).toLocaleDateString()}</div>
                      </div>
                      {booking.expiresAt && (
                        <div className="rounded-3xl bg-slate-50 p-4">
                          <div className="text-slate-500">Expires</div>
                          <div className="mt-2 font-semibold text-slate-900">{new Date(booking.expiresAt).toLocaleDateString()}</div>
                        </div>
                      )}
                    </div>
                  )}

                  {isRejectedBooking && (
                    <div className="mt-6 rounded-3xl bg-rose-50 p-4 text-sm text-rose-700">
                      This booking request was declined by the owner. Contact options are disabled for rejected bookings.
                    </div>
                  )}

                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    <Link
                      to={`/properties/${property._id}`}
                      className="inline-flex min-w-[160px] items-center justify-center rounded-full bg-cyan-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-cyan-700"
                    >
                      View Property
                    </Link>
                    {isPendingBooking && (
                      <button
                        type="button"
                        onClick={() => handleCancel(booking._id)}
                        disabled={cancelling === booking._id}
                        className="inline-flex min-w-[160px] items-center justify-center rounded-full bg-white px-4 py-3 text-sm font-semibold text-slate-900 shadow-sm hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {cancelling === booking._id ? 'Cancelling...' : 'Cancel Request'}
                      </button>
                    )}
                    {isConfirmedBooking && (
                      <button
                        type="button"
                        onClick={() => openContact(booking)}
                        className="inline-flex min-w-[160px] items-center justify-center rounded-full bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800"
                      >
                        Contact Owner
                      </button>
                    )}
                    {isRejectedBooking && (
                      <button
                        type="button"
                        disabled
                        className="inline-flex min-w-[160px] items-center justify-center rounded-full bg-slate-200 px-4 py-3 text-sm font-semibold text-slate-500 shadow-sm cursor-not-allowed"
                      >
                        Contact Owner
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} owner={contactOwner} propertyTitle={contactPropertyTitle} />
      <BookingStatusModal
        open={statusModalOpen}
        onClose={() => setStatusModalOpen(false)}
        booking={selectedBooking}
        onExpire={() => {
          addToast('Booking request expired', 'error');
          fetchBookings();
        }}
      />
    </div>
  );
}

export default MyBookings;
