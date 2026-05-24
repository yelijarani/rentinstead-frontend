import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useStore } from '../context/StoreContext';
import { getUserRentalBookings } from '../services/bookingService';
import {
  ArrowRight,
  Briefcase,
  CalendarRange,
  CreditCard,
  Heart,
  Home,
  Package,
  Search,
  ShoppingBag,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';

const formatCurrency = (value) => `₹${Math.round(Number(value) || 0).toLocaleString()}`;

const statusTone = {
  confirmed: 'text-emerald-200 bg-emerald-500/10 border-emerald-400/30',
  pending: 'text-amber-200 bg-amber-500/10 border-amber-400/30',
  cancelled: 'text-rose-200 bg-rose-500/10 border-rose-400/30',
  default: 'text-slate-200 bg-white/5 border-white/10',
};

export default function RenterDashboard() {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const { cart, wishlist } = useStore();

  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadBookings = async () => {
      if (!token) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError('');

      try {
        const data = await getUserRentalBookings(token);
        setBookings(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || 'Unable to load your rental dashboard right now.');
      } finally {
        setIsLoading(false);
      }
    };

    loadBookings();
  }, [token]);

  const analytics = useMemo(() => {
    const active = bookings.filter((booking) => String(booking.status || '').toLowerCase() === 'confirmed');
    const pending = bookings.filter((booking) => String(booking.status || '').toLowerCase() === 'pending');
    const totalSpent = bookings.reduce((sum, booking) => {
      const property = booking.property || {};
      const nightlyRate = Number(property.rent || property.price || 0);
      const checkIn = booking.checkIn ? new Date(booking.checkIn) : null;
      const checkOut = booking.checkOut ? new Date(booking.checkOut) : null;
      const nights = checkIn && checkOut ? Math.max(1, Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24))) : 1;
      return sum + nightlyRate * nights;
    }, 0);

    return {
      active: active.length,
      pending: pending.length,
      totalSpent,
      wishlistCount: wishlist.length,
      cartCount: cart.length,
    };
  }, [bookings, cart.length, wishlist.length]);

  const recentBookings = bookings.slice(0, 4);

  return (
    <div className="min-h-screen bg-[#060b10] text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-sky-300/80">Renter dashboard</p>
            <h1 className="mt-3 text-3xl font-bold text-white sm:text-4xl">Hello, {user?.name?.split(' ')[0] || 'there'} 👋</h1>
            <p className="mt-3 max-w-2xl text-sm text-slate-300">
              Keep up with your upcoming rentals, saved favorites, and the bookings that need your attention.
            </p>
          </div>
          <div className="rounded-2xl border border-sky-500/30 bg-sky-500/10 px-4 py-3 text-sm text-sky-50">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              Personalized rental journey
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { label: 'Active rentals', value: analytics.active.toString(), icon: Home, tone: 'text-sky-300', accent: 'from-sky-500/40 to-cyan-300/20' },
            { label: 'Pending bookings', value: analytics.pending.toString(), icon: CreditCard, tone: 'text-amber-300', accent: 'from-amber-500/40 to-yellow-200/20' },
            { label: 'Saved favorites', value: analytics.wishlistCount.toString(), icon: Heart, tone: 'text-rose-300', accent: 'from-rose-500/40 to-pink-200/20' },
            { label: 'Total spent', value: formatCurrency(analytics.totalSpent), icon: Briefcase, tone: 'text-emerald-300', accent: 'from-emerald-500/40 to-lime-300/20' },
          ].map((card, index) => (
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

        <div className="mt-8 grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.35)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-300">Upcoming bookings</p>
                <h2 className="mt-2 text-xl font-semibold text-white">Your next stays</h2>
              </div>
              <CalendarRange className="h-5 w-5 text-sky-300" />
            </div>

            {isLoading ? (
              <div className="mt-4 flex items-center justify-center rounded-2xl border border-dashed border-white/10 py-8 text-sm text-slate-300">
                Loading your booking timeline...
              </div>
            ) : recentBookings.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-white/10 py-8 text-center text-sm text-slate-300">
                You do not have any rentals yet. Browse the marketplace to start planning your next stay.
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {recentBookings.map((booking) => {
                  const status = String(booking.status || 'default').toLowerCase();
                  return (
                    <div key={booking._id} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4">
                      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                        <div>
                          <p className="text-sm font-semibold text-white">{booking.property?.title || 'Rental booking'}</p>
                          <p className="mt-1 text-sm text-slate-300">{booking.property?.location || 'Location pending'}</p>
                          <p className="mt-2 text-xs text-slate-400">{booking.checkIn ? new Date(booking.checkIn).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'TBD'} → {booking.checkOut ? new Date(booking.checkOut).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'TBD'}</p>
                        </div>
                        <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusTone[status] || statusTone.default}`}>
                          {status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.35)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-300">Action shortcuts</p>
                <h2 className="mt-2 text-xl font-semibold text-white">Continue your journey</h2>
              </div>
              <Sparkles className="h-5 w-5 text-cyan-300" />
            </div>

            <div className="mt-5 space-y-3">
              {[
                { label: 'Browse rentals', icon: Search, path: '/properties' },
                { label: 'My bookings', icon: Package, path: '/my-bookings' },
                { label: 'Saved items', icon: Heart, path: '/favorites' },
                { label: 'Cart overview', icon: ShoppingBag, path: '/cart' },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => navigate(item.path)}
                  className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left transition hover:border-sky-400/50 hover:bg-white/10"
                >
                  <span className="flex items-center gap-3">
                    <item.icon className="h-5 w-5 text-sky-300" />
                    <span className="text-sm font-semibold text-white">{item.label}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-300" />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 rounded-3xl border border-white/10 bg-slate-950/60 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.35)]">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm text-slate-300">Your saved items</p>
              <h2 className="mt-2 text-xl font-semibold text-white">Wishlist and cart stay in sync</h2>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-300">
              <span className="rounded-full bg-white/5 px-3 py-1">Wishlist: {analytics.wishlistCount}</span>
              <span className="rounded-full bg-white/5 px-3 py-1">Cart: {analytics.cartCount}</span>
            </div>
          </div>

          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {wishlist.slice(0, 4).map((item) => (
              <div key={item._id || item.id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="text-sm font-semibold text-white">{item.title || item.name}</p>
                <p className="mt-1 text-xs text-slate-300">{formatCurrency(item.price || item.rent || 0)}</p>
              </div>
            ))}
            {wishlist.length === 0 && (
              <div className="rounded-2xl border border-dashed border-white/10 py-6 text-center text-sm text-slate-300 md:col-span-2 xl:col-span-4">
                Save your favorite rentals from the marketplace to build a shortlist.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
