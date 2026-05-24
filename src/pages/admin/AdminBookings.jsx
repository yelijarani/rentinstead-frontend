import React, { useEffect, useMemo, useState } from 'react';
import { API } from '../../services/api';
import toast from 'react-hot-toast';
import { Search, CalendarRange, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { triggerAdminDashboardRefresh } from '../../utils/adminRefresh';

const PAGE_SIZE = 7;

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const { data } = await API.get('/admin/bookings', {
        params: { search: searchTerm, status: statusFilter },
      });
      setBookings(data);
      setPage(1);
    } catch (error) {
      toast.error('Failed to fetch bookings');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [searchTerm, statusFilter]);

  const filteredBookings = useMemo(() => bookings, [bookings]);
  const paginatedBookings = filteredBookings.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / PAGE_SIZE));

  const calculateAmount = (booking) => {
    const propertyPrice = booking.property?.price || 0;
    if (!booking.checkIn || !booking.checkOut) return propertyPrice;
    const days = Math.max(1, Math.ceil((new Date(booking.checkOut) - new Date(booking.checkIn)) / (1000 * 60 * 60 * 24)));
    return days * propertyPrice;
  };

  const handleStatusChange = async (bookingId, status) => {
    try {
      const { data } = await API.patch(`/admin/bookings/${bookingId}/status`, { status, note: `Updated by admin to ${status}` });
      setBookings((current) => current.map((booking) => (booking._id === bookingId ? data : booking)));
      triggerAdminDashboardRefresh();
      toast.success(`Booking status updated to ${status}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update booking status');
    }
  };

  const pendingCount = bookings.filter((booking) => booking.status === 'pending').length;
  const confirmedCount = bookings.filter((booking) => booking.status === 'confirmed').length;
  const cancelledCount = bookings.filter((booking) => booking.status === 'cancelled').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-emerald-300/80">Booking operations</p>
          <h1 className="mt-3 text-3xl font-bold text-white">Booking Management</h1>
          <p className="mt-2 text-sm text-slate-300">Review, confirm, or cancel bookings with live status controls and a premium audit trail.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
            <p className="text-xs text-slate-400">Pending</p>
            <p className="mt-2 text-2xl font-semibold text-amber-300">{pendingCount}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
            <p className="text-xs text-slate-400">Confirmed</p>
            <p className="mt-2 text-2xl font-semibold text-emerald-300">{confirmedCount}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
            <p className="text-xs text-slate-400">Cancelled</p>
            <p className="mt-2 text-2xl font-semibold text-rose-300">{cancelledCount}</p>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-4 shadow-[0_20px_60px_rgba(15,23,42,0.35)]">
        <div className="grid gap-3 md:grid-cols-[1.1fr_0.5fr]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search by customer or listing"
              className="w-full rounded-xl border border-white/10 bg-slate-900/70 py-2 pl-10 pr-4 text-sm text-white placeholder:text-slate-500"
            />
          </div>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-sm text-white">
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="rejected">Rejected</option>
            <option value="cancelled">Cancelled</option>
            <option value="expired">Expired</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate-950/60">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-slate-200">
            <thead className="bg-white/5 text-xs uppercase tracking-[0.2em] text-slate-400">
              <tr>
                <th className="px-4 py-4 text-left">Booking</th>
                <th className="px-4 py-4 text-left">Customer</th>
                <th className="px-4 py-4 text-left">Dates</th>
                <th className="px-4 py-4 text-left">Amount</th>
                <th className="px-4 py-4 text-left">Status</th>
                <th className="px-4 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                <tr>
                  <td colSpan="6" className="px-4 py-12 text-center">
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-emerald-500/20 border-t-emerald-500" />
                  </td>
                </tr>
              ) : paginatedBookings.length > 0 ? (
                <AnimatePresence>
                  {paginatedBookings.map((booking) => (
                    <motion.tr key={booking._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-4">
                        <p className="font-semibold text-white">{booking.property?.title || 'Unknown item'}</p>
                        <p className="text-xs text-slate-400">#{booking._id.slice(-8).toUpperCase()}</p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-white">{booking.user?.name || booking.fullName}</p>
                        <p className="text-xs text-slate-400">{booking.user?.email || booking.email}</p>
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-2 text-sm text-slate-200">
                          <CalendarRange className="h-4 w-4 text-emerald-200" />
                          <span>{new Date(booking.checkIn).toLocaleDateString()}</span>
                          <span className="text-slate-400">→</span>
                          <span>{new Date(booking.checkOut).toLocaleDateString()}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-emerald-200">₹{calculateAmount(booking)}</td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${booking.status === 'confirmed' ? 'bg-emerald-500/10 text-emerald-200' : booking.status === 'pending' ? 'bg-amber-500/10 text-amber-200' : booking.status === 'cancelled' ? 'bg-rose-500/10 text-rose-200' : 'bg-slate-500/10 text-slate-200'}`}>
                          {booking.status}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <select
                          value={booking.status}
                          onChange={(event) => handleStatusChange(booking._id, event.target.value)}
                          className="rounded-lg border border-white/10 bg-slate-900/80 px-3 py-2 text-sm text-white"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="rejected">Rejected</option>
                          <option value="cancelled">Cancelled</option>
                          <option value="expired">Expired</option>
                        </select>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              ) : (
                <tr>
                  <td colSpan="6" className="px-4 py-12 text-center text-slate-400">No bookings match the current filters.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 px-4 py-3 text-sm text-slate-300">
          <span>Showing {paginatedBookings.length} of {filteredBookings.length} bookings</span>
          <div className="flex items-center gap-2">
            <button onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1} className="rounded-lg border border-white/10 p-2 disabled:opacity-40">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span>{page} / {totalPages}</span>
            <button onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page === totalPages} className="rounded-lg border border-white/10 p-2 disabled:opacity-40">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
