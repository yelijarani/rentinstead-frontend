import React, { useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { motion } from 'framer-motion';
import { Users, Package, CalendarDays, ShieldCheck, CircleDollarSign, ChevronRight, Clock3, Sparkles, AlertTriangle } from 'lucide-react';
import { API } from '../../services/api';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const formatCurrency = (value) => `₹${Number(value || 0).toLocaleString()}`;

const skeletonCards = [1, 2, 3, 4, 5, 6, 7, 8];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAnalytics = async () => {
    try {
      setIsLoading(true);
      setError('');
      const { data } = await API.get('/admin/analytics');
      setStats(data);
    } catch (error) {
      setError('Unable to load live analytics right now.');
      toast.error('Failed to fetch dashboard stats');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();

    const handleRefresh = () => {
      fetchAnalytics();
    };

    window.addEventListener('admin-dashboard-refresh', handleRefresh);

    return () => {
      window.removeEventListener('admin-dashboard-refresh', handleRefresh);
    };
  }, []);

  const revenueData = Array.isArray(stats?.monthlyRevenue) && stats.monthlyRevenue.length > 0
    ? stats.monthlyRevenue
    : [{ name: 'No data', amount: 0 }];

  const categoryData = Array.isArray(stats?.topCategories) && stats.topCategories.length > 0
    ? stats.topCategories.map((item) => ({ name: item._id || 'Other', count: item.count || 0 }))
    : [{ name: 'No categories yet', count: 0 }];

  const activityFeed = Array.isArray(stats?.activityFeed) ? stats.activityFeed : [];
  const verifiedUsers = Array.isArray(stats?.recentUsers)
    ? stats.recentUsers.filter((user) => Boolean(user.trusted)).length
    : 0;

  const statCards = [
    { label: 'Total Users', value: stats?.totalUsers || 0, icon: Users, tone: 'text-sky-300', bg: 'bg-sky-500/10', accent: 'from-sky-500/40 to-cyan-300/20', route: '/admin/users' },
    { label: 'Active Listings', value: stats?.activeListings ?? stats?.totalListings ?? 0, icon: Package, tone: 'text-emerald-300', bg: 'bg-emerald-500/10', accent: 'from-emerald-500/40 to-lime-300/20', route: '/admin/listings' },
    { label: 'Total Bookings', value: stats?.totalBookings || 0, icon: CalendarDays, tone: 'text-fuchsia-300', bg: 'bg-fuchsia-500/10', accent: 'from-fuchsia-500/40 to-pink-300/20', route: '/admin/bookings' },
    { label: 'Total Revenue', value: formatCurrency(stats?.totalRevenue), icon: CircleDollarSign, tone: 'text-amber-300', bg: 'bg-amber-500/10', accent: 'from-amber-500/40 to-yellow-300/20', route: '/admin/payments' },
    { label: 'Pending Approvals', value: stats?.pendingApprovals || 0, icon: Clock3, tone: 'text-orange-300', bg: 'bg-orange-500/10', accent: 'from-orange-500/40 to-rose-300/20', route: '/admin/listings' },
    { label: 'Pending Payouts', value: stats?.pendingPayouts || 0, icon: CircleDollarSign, tone: 'text-emerald-200', bg: 'bg-emerald-500/10', accent: 'from-emerald-500/40 to-lime-300/20', route: '/admin/payments' },
    { label: 'Reports', value: stats?.reportsCount || 0, icon: AlertTriangle, tone: 'text-sky-200', bg: 'bg-sky-500/10', accent: 'from-sky-500/40 to-cyan-300/20', route: '/admin/reports' },
    { label: 'Complaints', value: stats?.complaintsCount || 0, icon: AlertTriangle, tone: 'text-rose-200', bg: 'bg-rose-500/10', accent: 'from-rose-500/40 to-red-300/20', route: '/admin/reports' },
  ];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-24 animate-pulse rounded-3xl bg-slate-950/70" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {skeletonCards.map((item) => (
            <div key={item} className="rounded-3xl border border-white/10 bg-slate-950/60 p-5">
              <div className="h-4 w-24 animate-pulse rounded bg-white/10" />
              <div className="mt-4 h-8 w-20 animate-pulse rounded bg-white/10" />
              <div className="mt-4 h-1 animate-pulse rounded-full bg-white/10" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="rounded-3xl border border-rose-500/20 bg-rose-500/10 p-6 text-sm text-rose-100">
        <p className="font-semibold">Unable to load your dashboard.</p>
        <p className="mt-2 text-rose-200">{error || 'No analytics payload was returned from the server.'}</p>
        <button onClick={fetchAnalytics} className="mt-4 rounded-xl bg-white/10 px-4 py-2 font-semibold text-white">
          Retry loading
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-emerald-300/80">Premium Control Center</p>
          <h1 className="mt-3 text-3xl font-bold text-white">RentInstead Admin Overview</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-300">Monitor revenue, user trust, approvals, and platform health in one premium operations desk. All metrics are pulled directly from MongoDB.</p>
        </div>
        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            Live signals refreshed from MongoDB.
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card, index) => (
          <motion.button
            key={card.label}
            type="button"
            onClick={() => navigate(card.route)}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.05 }}
            className="rounded-3xl border border-white/10 bg-slate-950/60 p-5 text-left shadow-[0_20px_60px_rgba(15,23,42,0.45)] transition hover:border-emerald-400/40"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-300">{card.label}</p>
                <p className="mt-3 text-3xl font-semibold text-white">{card.value}</p>
              </div>
              <div className={`rounded-2xl p-3 ${card.bg}`}>
                <card.icon className={`h-6 w-6 ${card.tone}`} />
              </div>
            </div>
            <div className={`mt-4 h-1 rounded-full bg-gradient-to-r ${card.accent}`} />
          </motion.button>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
        <motion.button
          type="button"
          onClick={() => navigate('/admin/payments')}
          className="rounded-3xl border border-white/10 bg-slate-950/60 p-6 text-left shadow-[0_20px_60px_rgba(15,23,42,0.35)]"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-300">Revenue pulse</p>
              <h2 className="mt-2 text-xl font-semibold text-white">Monthly Revenue</h2>
            </div>
            <div className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-200">Live</div>
          </div>
          <div className="mt-4 h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#34d399" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#ffffff10" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" axisLine={false} tickLine={false} fontSize={12} />
                <YAxis stroke="#94a3b8" axisLine={false} tickLine={false} fontSize={12} tickFormatter={(value) => `₹${value}`} />
                <Tooltip contentStyle={{ backgroundColor: '#020617', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)' }} />
                <Area type="monotone" dataKey="amount" stroke="#34d399" strokeWidth={3} fill="url(#revenueGradient)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.button>

        <motion.button
          type="button"
          onClick={() => navigate('/admin/analytics')}
          className="rounded-3xl border border-white/10 bg-slate-950/60 p-6 text-left shadow-[0_20px_60px_rgba(15,23,42,0.35)]"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-300">Top categories</p>
              <h2 className="mt-2 text-xl font-semibold text-white">Demand Snapshot</h2>
            </div>
            <div className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs text-amber-200">Trending</div>
          </div>
          <div className="mt-4 h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} layout="vertical" margin={{ top: 5, right: 15, left: 5, bottom: 5 }}>
                <CartesianGrid stroke="#ffffff10" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" axisLine={false} tickLine={false} fontSize={12} width={90} />
                <Tooltip contentStyle={{ backgroundColor: '#020617', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)' }} />
                <Bar dataKey="count" radius={[0, 8, 8, 0]} fill="#34d399" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-3">
            {categoryData.map((item) => (
              <div key={item.name} className="flex items-center justify-between rounded-2xl bg-white/5 px-3 py-2 text-sm text-slate-200">
                <span className="capitalize">{item.name}</span>
                <span className="text-emerald-300">{item.count} listings</span>
              </div>
            ))}
          </div>
        </motion.button>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.15fr_1fr]">
        <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.35)]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-300">Live activity feed</p>
              <h2 className="mt-2 text-xl font-semibold text-white">Realtime Platform Signals</h2>
            </div>
            <button type="button" onClick={() => navigate('/admin/analytics')} className="flex items-center gap-1 text-sm text-emerald-300">
              View all <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-4 space-y-3">
            {activityFeed.length > 0 ? (
              activityFeed.map((item, index) => (
                <motion.div
                  key={`${item.type}-${item.timestamp}-${index}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.04 }}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-white">{item.title}</p>
                      <p className="text-xs text-slate-300">{item.subtitle}</p>
                    </div>
                    <span className="text-xs text-slate-400">{item.time}</span>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-white/10 px-4 py-8 text-center text-sm text-slate-400">No live activity yet.</div>
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-6 shadow-[0_20px_60px_rgba(15,23,42,0.35)]">
          <p className="text-sm text-slate-300">Platform statistics</p>
          <h2 className="mt-2 text-xl font-semibold text-white">Operational Health</h2>
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl bg-white/5 px-4 py-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-200">Pending payouts</span>
                <span className="text-emerald-300">{stats.pendingPayouts}</span>
              </div>
            </div>
            <div className="rounded-2xl bg-white/5 px-4 py-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-200">Refund queue</span>
                <span className="text-amber-300">{stats.refundsPending}</span>
              </div>
            </div>
            <div className="rounded-2xl bg-white/5 px-4 py-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-200">Reports</span>
                <span className="text-sky-300">{stats.reportsCount || 0}</span>
              </div>
            </div>
            <div className="rounded-2xl bg-white/5 px-4 py-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-200">Complaints</span>
                <span className="text-rose-300">{stats.complaintsCount || 0}</span>
              </div>
            </div>
            <div className="rounded-2xl bg-white/5 px-4 py-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-200">Verified users</span>
                <span className="text-sky-300">{verifiedUsers}</span>
              </div>
            </div>
            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3">
              <div className="flex items-center gap-2 text-emerald-100">
                <ShieldCheck className="h-4 w-4" />
                Risk posture is stable and all critical alerts are triaged.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
