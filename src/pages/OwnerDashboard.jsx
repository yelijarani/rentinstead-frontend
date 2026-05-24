import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchMyProperties } from '../services/propertyService';
import { acceptBooking, getIncomingRequests, rejectBooking } from '../services/bookingService';
import { getOwnerBookings } from '../services/bookingService';
import {
  ArrowRight,
  BellRing,
  Building2,
  CalendarClock,
  CircleDollarSign,
  Home,
  MessageSquare,
  PackagePlus,
  Plus,
  ShieldCheck,
  Sparkles,
  Star,
  TrendingUp,
  Users,
} from 'lucide-react';

const formatCurrency = (value) => `₹${Math.round(Number(value) || 0).toLocaleString()}`;

const formatRange = (startDate, endDate) => {
  const start = startDate ? new Date(startDate) : null;
  const end = endDate ? new Date(endDate) : null;

  if (!start || !end) {
    return 'Dates unavailable';
  }

  const formatter = (date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return `${formatter(start)} - ${formatter(end)}`;
};

export default function OwnerDashboard() {
  const { token, user } = useAuth();
  const navigate = useNavigate();

  const [properties, setProperties] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [ownerBookings, setOwnerBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null);

  const loadDashboard = async () => {
    if (!token) {
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const [propertiesData, requestsData, bookingsData] = await Promise.all([
        fetchMyProperties(token),
        getIncomingRequests(token),
        getOwnerBookings(token),
      ]);

      setProperties(Array.isArray(propertiesData) ? propertiesData : []);
      setPendingRequests(Array.isArray(requestsData) ? requestsData : []);
      setOwnerBookings(Array.isArray(bookingsData) ? bookingsData : []);
    } catch (err) {
      setError(err.message || 'Unable to load your owner dashboard right now.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, [token]);

  const analytics = useMemo(() => {
    const confirmedBookings = ownerBookings.filter((booking) => String(booking.status || '').toLowerCase() === 'confirmed');
    const activeRentals = confirmedBookings.filter((booking) => {
      const checkIn = booking.checkIn ? new Date(booking.checkIn) : null;
      const checkOut = booking.checkOut ? new Date(booking.checkOut) : null;
      const now = new Date();
      return checkIn && checkOut && now >= checkIn && now <= checkOut;
    });

    const totalEarnings = confirmedBookings.reduce((sum, booking) => {
      const property = booking.property || {};
      const nightlyRate = Number(property.rent || property.price || 0);
      const checkIn = booking.checkIn ? new Date(booking.checkIn) : null;
      const checkOut = booking.checkOut ? new Date(booking.checkOut) : null;
      const nights = checkIn && checkOut ? Math.max(1, Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24))) : 1;
      return sum + nightlyRate * nights;
    }, 0);

    return {
      totalEarnings,
      activeRentals: activeRentals.length,
      pendingRequests: pendingRequests.length,
      totalListings: properties.length,
    };
  }, [ownerBookings, pendingRequests, properties]);

  const handleAction = async (bookingId, action) => {
    setActionLoading(bookingId + action);
    try {
      if (action === 'accept') {
        await acceptBooking(bookingId, token);
      } else {
        await rejectBooking(bookingId, token);
      }
      await loadDashboard();
    } catch (err) {
      setError(err.message || `Unable to ${action} this booking request.`);
    } finally {
      setActionLoading(null);
    }
  };

  const cards = [
    { label: 'Total Earnings', value: formatCurrency(analytics.totalEarnings), icon: CircleDollarSign, tone: 'text-emerald-300', accent: 'from-emerald-500/40 to-lime-300/20' },
    { label: 'Active Rentals', value: analytics.activeRentals.toString(), icon: Building2, tone: 'text-sky-300', accent: 'from-sky-500/40 to-cyan-300/20' },
    { label: 'Pending Requests', value: analytics.pendingRequests.toString(), icon: BellRing, tone: 'text-amber-300', accent: 'from-amber-500/40 to-yellow-200/20' },
    { label: 'Total Listings', value: analytics.totalListings.toString(), icon: PackagePlus, tone: 'text-fuchsia-300', accent: 'from-fuchsia-500/40 to-pink-200/20' },
  ];

  return (
    <div className="min-h-screen bg-[#060b10] text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-emerald-300/80">Owner control center</p>
            <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">Welcome back, {user?.name?.split(' ')[0] || 'Owner'} ✨</h1>
            <p className="mt-3 max-w-2xl text-sm text-slate-300">
              Track earnings, manage availability, approve bookings, and keep your listing portfolio performing.
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-50">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4" />
              Premium owner badge active
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((card, index) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="rounded-3xl border border-white/10 bg-slate-950/60 p-5 shadow-[0_20px_60px_rgba(15,23,42,0.45)]"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-300">{card.label}</p>
                  <p className="mt-3 text-2xl font-semibold text-white">{card.value}</p>
                </div>
                <div className={`rounded-2xl p-3 bg-white/5 ${card.tone}`}>
                  <card.icon className="h-6 w-6" />
                </div>
              </div>
              <div className={`mt-4 h-1 rounded-full bg-gradient-to-r ${card.accent}`} />
            </motion.div>
          ))}
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.35)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-300">Quick actions</p>
                <h2 className="mt-2 text-xl font-semibold text-white">Run your rentals faster</h2>
              </div>
              <Sparkles className="h-5 w-5 text-emerald-300" />
            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {[
                { label: 'Add Listing', icon: Plus, path: '/create-listing' },
                { label: 'My Listings', icon: Home, path: '/my-listings' },
                { label: 'Booking Requests', icon: BellRing, path: '/booking-requests' },
                { label: 'Messages', icon: MessageSquare, path: '/messages' },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => navigate(item.path)}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-left transition hover:border-emerald-400/50 hover:bg-white/10"
                >
                  <item.icon className="h-5 w-5 text-emerald-300" />
                  <p className="mt-3 text-sm font-semibold text-white">{item.label}</p>
                  <p className="mt-1 text-xs text-slate-300">Open the live workspace.</p>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.35)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-300">Performance pulse</p>
                <h2 className="mt-2 text-xl font-semibold text-white">Your portfolio snapshot</h2>
              </div>
              <TrendingUp className="h-5 w-5 text-emerald-300" />
            </div>

            <div className="mt-5 space-y-4">
              <div className="rounded-2xl bg-white/5 px-4 py-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-200">Verified listings</span>
                  <span className="text-emerald-200">{properties.filter((property) => property.status === 'approved').length}</span>
                </div>
              </div>
              <div className="rounded-2xl bg-white/5 px-4 py-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-200">Pending moderation</span>
                  <span className="text-amber-200">{properties.filter((property) => property.status !== 'approved').length}</span>
                </div>
              </div>
              <div className="rounded-2xl bg-white/5 px-4 py-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-200">Bookings this month</span>
                  <span className="text-sky-200">{ownerBookings.length}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.35)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-300">Live booking requests</p>
                <h2 className="mt-2 text-xl font-semibold text-white">Approve or reject in one click</h2>
              </div>
              <CalendarClock className="h-5 w-5 text-amber-300" />
            </div>

            {isLoading ? (
              <div className="mt-4 flex items-center justify-center rounded-2xl border border-dashed border-white/10 py-8 text-sm text-slate-300">
                Loading live owner activity...
              </div>
            ) : pendingRequests.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-white/10 py-8 text-center text-sm text-slate-300">
                No pending booking requests right now.
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {pendingRequests.map((request) => (
                  <div key={request._id} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4">
                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                      <div>
                        <p className="text-sm font-semibold text-white">{request.property?.title || 'Rental request'}</p>
                        <p className="mt-1 text-sm text-slate-300">Requested by {request.user?.name || request.fullName || 'Guest'} • {request.user?.email || request.email}</p>
                        <p className="mt-2 text-xs text-slate-400">{formatRange(request.checkIn, request.checkOut)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleAction(request._id, 'accept')}
                          disabled={actionLoading === request._id + 'accept'}
                          className="rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-60"
                        >
                          {actionLoading === request._id + 'accept' ? 'Approving...' : 'Accept'}
                        </button>
                        <button
                          onClick={() => handleAction(request._id, 'reject')}
                          disabled={actionLoading === request._id + 'reject'}
                          className="rounded-full border border-rose-400/40 px-4 py-2 text-sm font-semibold text-rose-100 transition hover:bg-rose-500/10 disabled:opacity-60"
                        >
                          {actionLoading === request._id + 'reject' ? 'Rejecting...' : 'Reject'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.35)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-300">Top listings</p>
                <h2 className="mt-2 text-xl font-semibold text-white">Your best-performing properties</h2>
              </div>
              <Star className="h-5 w-5 text-amber-300" />
            </div>

            <div className="mt-4 space-y-3">
              {properties.slice(0, 4).map((property) => (
                <div key={property._id} className="rounded-2xl bg-white/5 px-4 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-white">{property.title}</p>
                      <p className="text-xs text-slate-300">{property.location || 'No location listed'}</p>
                    </div>
                    <span className="text-sm text-emerald-200">{formatCurrency(property.rent || property.price || 0)}</span>
                  </div>
                </div>
              ))}
              {properties.length === 0 && (
                <div className="rounded-2xl border border-dashed border-white/10 py-8 text-center text-sm text-slate-300">
                  Create your first listing to start attracting bookings.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-3xl border border-white/10 bg-slate-950/60 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.35)]">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm text-slate-300">Fleet availability</p>
              <h2 className="mt-2 text-xl font-semibold text-white">Manage your active inventory</h2>
            </div>
            <button
              onClick={() => navigate('/my-listings')}
              className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              View all listings
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {properties.slice(0, 6).map((property) => (
              <div key={property._id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm font-semibold text-white">{property.title}</p>
                <p className="mt-2 text-xs text-slate-300">Status: <span className="text-emerald-200">{property.status || 'pending'}</span></p>
                <p className="mt-1 text-xs text-slate-300">Availability: <span className="text-sky-200">{property.availability ? 'Open' : 'Booked'}</span></p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
