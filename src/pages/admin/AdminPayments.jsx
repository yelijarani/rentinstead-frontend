import React, { useEffect, useMemo, useState } from 'react';
import { API } from '../../services/api';
import toast from 'react-hot-toast';
import { BarChart, Bar, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Search, CircleDollarSign, ArrowUpRight, RefreshCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { triggerAdminDashboardRefresh } from '../../utils/adminRefresh';

const PAGE_SIZE = 8;

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchPayments();
  }, []);

  const fetchPayments = async () => {
    try {
      const { data } = await API.get('/admin/payments', {
        params: { search: searchTerm, status: statusFilter },
      });
      setPayments(data);
      setPage(1);
    } catch (error) {
      toast.error('Failed to fetch payments');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [searchTerm, statusFilter]);

  const filteredPayments = useMemo(() => payments, [payments]);
  const paginatedPayments = filteredPayments.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.max(1, Math.ceil(filteredPayments.length / PAGE_SIZE));

  const completedRevenue = payments.filter((payment) => payment.status === 'completed').reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  const pendingPayouts = payments.filter((payment) => payment.status === 'processing').length;
  const refundQueue = payments.filter((payment) => payment.refundStatus === 'pending').length;
  const failedPayments = payments.filter((payment) => payment.status === 'failed').length;

  const chartData = payments.reduce((acc, payment) => {
    const month = new Date(payment.createdAt).toLocaleString('default', { month: 'short' });
    const existing = acc.find((entry) => entry.name === month);
    if (existing) {
      existing.amount += Number(payment.amount || 0);
    } else {
      acc.push({ name: month, amount: Number(payment.amount || 0) });
    }
    return acc;
  }, []);

  const handleRefund = async (paymentId) => {
    try {
      const { data } = await API.patch(`/admin/payments/${paymentId}/refund`, {
        reason: 'Admin initiated refund from dashboard',
      });
      setPayments((current) => current.map((item) => (item._id === paymentId ? data : item)));
      triggerAdminDashboardRefresh();
      toast.success('Refund request queued');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to process refund');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-emerald-300/80">Revenue control</p>
          <h1 className="mt-3 text-3xl font-bold text-white">Payments & Payouts</h1>
          <p className="mt-2 text-sm text-slate-300">Track chargebacks, pending payouts, and refund workflows with a premium operational view.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
            <p className="text-xs text-slate-400">Revenue</p>
            <p className="mt-2 text-2xl font-semibold text-emerald-300">₹{completedRevenue.toLocaleString()}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
            <p className="text-xs text-slate-400">Pending payouts</p>
            <p className="mt-2 text-2xl font-semibold text-amber-300">{pendingPayouts}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
            <p className="text-xs text-slate-400">Refund queue</p>
            <p className="mt-2 text-2xl font-semibold text-sky-300">{refundQueue}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
            <p className="text-xs text-slate-400">Failed</p>
            <p className="mt-2 text-2xl font-semibold text-rose-300">{failedPayments}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.35)]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-300">Transaction volume</p>
              <h2 className="mt-2 text-xl font-semibold text-white">Revenue by month</h2>
            </div>
            <div className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-200">Live</div>
          </div>
          <div className="mt-4 h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid stroke="#ffffff10" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" axisLine={false} tickLine={false} fontSize={12} />
                <YAxis stroke="#94a3b8" axisLine={false} tickLine={false} fontSize={12} tickFormatter={(value) => `₹${value}`} />
                <Tooltip contentStyle={{ backgroundColor: '#020617', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)' }} />
                <Bar dataKey="amount" fill="#34d399" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.35)]">
          <p className="text-sm text-slate-300">Operational audit</p>
          <h2 className="mt-2 text-xl font-semibold text-white">Critical actions</h2>
          <div className="mt-4 space-y-3">
            <div className="rounded-2xl bg-white/5 px-4 py-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-200">Chargeback review</span>
                <ArrowUpRight className="h-4 w-4 text-emerald-200" />
              </div>
            </div>
            <div className="rounded-2xl bg-white/5 px-4 py-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-200">Payout scheduling</span>
                <RefreshCcw className="h-4 w-4 text-amber-200" />
              </div>
            </div>
            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
              <CircleDollarSign className="mr-2 inline h-4 w-4" />
              Premium payment workflows are now connected to live admin controls.
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-4">
        <div className="grid gap-3 md:grid-cols-[1.1fr_0.5fr]">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search payment ID"
              className="w-full rounded-xl border border-white/10 bg-slate-900/70 py-2 pl-10 pr-4 text-sm text-white placeholder:text-slate-500"
            />
          </div>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="rounded-xl border border-white/10 bg-slate-900/70 px-3 py-2 text-sm text-white">
            <option value="all">All statuses</option>
            <option value="completed">Completed</option>
            <option value="processing">Processing</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate-950/60">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-slate-200">
            <thead className="bg-white/5 text-xs uppercase tracking-[0.2em] text-slate-400">
              <tr>
                <th className="px-4 py-4 text-left">Payment ID</th>
                <th className="px-4 py-4 text-left">Customer</th>
                <th className="px-4 py-4 text-left">Method</th>
                <th className="px-4 py-4 text-left">Amount</th>
                <th className="px-4 py-4 text-left">Status</th>
                <th className="px-4 py-4 text-right">Refund</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? (
                <tr>
                  <td colSpan="6" className="px-4 py-12 text-center">
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-emerald-500/20 border-t-emerald-500" />
                  </td>
                </tr>
              ) : paginatedPayments.length > 0 ? (
                <AnimatePresence>
                  {paginatedPayments.map((payment) => (
                    <motion.tr key={payment._id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="hover:bg-white/[0.02]">
                      <td className="px-4 py-4">
                        <p className="font-semibold text-white">{payment.razorpayPaymentId || payment.stripePaymentIntentId || payment._id.slice(-8).toUpperCase()}</p>
                        <p className="text-xs text-slate-400">{new Date(payment.createdAt).toLocaleDateString()}</p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="text-white">{payment.userId?.name || 'Customer'}</p>
                        <p className="text-xs text-slate-400">{payment.userId?.email || 'Unknown'}</p>
                      </td>
                      <td className="px-4 py-4">{payment.paymentMethod}</td>
                      <td className="px-4 py-4 text-emerald-200">₹{Number(payment.amount || 0).toLocaleString()}</td>
                      <td className="px-4 py-4">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${payment.status === 'completed' ? 'bg-emerald-500/10 text-emerald-200' : payment.status === 'failed' ? 'bg-rose-500/10 text-rose-200' : 'bg-amber-500/10 text-amber-200'}`}>
                          {payment.status}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <button
                          onClick={() => handleRefund(payment._id)}
                          disabled={payment.status !== 'completed' && payment.status !== 'processing'}
                          className="rounded-lg bg-amber-500/10 px-3 py-2 text-sm font-semibold text-amber-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          {payment.refundStatus === 'pending' ? 'Queued' : 'Refund'}
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              ) : (
                <tr>
                  <td colSpan="6" className="px-4 py-12 text-center text-slate-400">No payments match the current filters.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-white/10 px-4 py-3 text-sm text-slate-300">
          <span>Showing {paginatedPayments.length} of {filteredPayments.length} payments</span>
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
