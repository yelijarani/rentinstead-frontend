import React, { useEffect, useState } from 'react';
import { API } from '../../services/api';
import toast from 'react-hot-toast';
import { AreaChart, Area, BarChart, Bar, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, PieChart, Pie, Cell } from 'recharts';
import { Activity, ArrowUpRight, Users2, Wallet, ShieldAlert, Sparkles } from 'lucide-react';

const COLORS = ['#34d399', '#60a5fa', '#f59e0b', '#f472b6', '#c084fc'];

export default function AdminAnalytics() {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const { data } = await API.get('/admin/analytics');
        setStats(data);
      } catch (error) {
        toast.error('Failed to fetch analytics');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (isLoading || !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
      </div>
    );
  }

  const categoryData = (stats.topCategories || []).map((item) => ({ name: item._id || 'Other', value: item.count || 0 }));

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.35em] text-emerald-300/80">Advanced intelligence</p>
        <h1 className="mt-3 text-3xl font-bold text-white">Analytics Dashboard</h1>
        <p className="mt-2 text-sm text-slate-300">Understand revenue growth, active users, and marketplace demand at a glance.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
          <p className="text-xs text-slate-400">Total revenue</p>
          <p className="mt-2 text-2xl font-semibold text-emerald-300">₹{stats.totalRevenue.toLocaleString()}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
          <p className="text-xs text-slate-400">Active bookings</p>
          <p className="mt-2 text-2xl font-semibold text-sky-300">{stats.activeBookings}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
          <p className="text-xs text-slate-400">Users this cycle</p>
          <p className="mt-2 text-2xl font-semibold text-amber-300">{stats.monthlyUsers.reduce((sum, item) => sum + item.amount, 0)}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
          <p className="text-xs text-slate-400">Growth health</p>
          <p className="mt-2 text-2xl font-semibold text-rose-300">{stats.pendingApprovals + stats.bannedUsers}</p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-300">Revenue trend</p>
              <h2 className="mt-2 text-xl font-semibold text-white">Gross revenue growth</h2>
            </div>
            <div className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-200">12 months</div>
          </div>
          <div className="mt-4 h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.monthlyRevenue} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="analyticsRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#34d399" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#ffffff10" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" axisLine={false} tickLine={false} fontSize={12} />
                <YAxis stroke="#94a3b8" axisLine={false} tickLine={false} fontSize={12} tickFormatter={(value) => `₹${value}`} />
                <Tooltip contentStyle={{ backgroundColor: '#020617', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)' }} />
                <Area type="monotone" dataKey="amount" stroke="#34d399" strokeWidth={3} fill="url(#analyticsRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-6">
          <div className="flex items-center gap-2 text-emerald-200">
            <Sparkles className="h-4 w-4" />
            <span className="text-sm">Forecast insight</span>
          </div>
          <h2 className="mt-2 text-xl font-semibold text-white">Demand distribution</h2>
          <div className="mt-4 h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} dataKey="value" nameKey="name" outerRadius={85} innerRadius={55} paddingAngle={2}>
                  {categoryData.map((entry, index) => (
                    <Cell key={`${entry.name}-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#020617', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2">
            {categoryData.map((item, index) => (
              <div key={item.name} className="flex items-center justify-between rounded-2xl bg-white/5 px-3 py-2 text-sm text-slate-200">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                  {item.name}
                </span>
                <span>{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-300">Active users</p>
              <h2 className="mt-2 text-xl font-semibold text-white">User acquisition</h2>
            </div>
            <Users2 className="h-5 w-5 text-sky-200" />
          </div>
          <div className="mt-4 h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.monthlyUsers}>
                <CartesianGrid stroke="#ffffff10" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: '#020617', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)' }} />
                <Bar dataKey="amount" fill="#60a5fa" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-300">Booking performance</p>
              <h2 className="mt-2 text-xl font-semibold text-white">Booking trend</h2>
            </div>
            <Activity className="h-5 w-5 text-emerald-200" />
          </div>
          <div className="mt-4 h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.bookingTrend}>
                <CartesianGrid stroke="#ffffff10" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" stroke="#94a3b8" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis stroke="#94a3b8" tickLine={false} axisLine={false} fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: '#020617', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.08)' }} />
                <Bar dataKey="amount" fill="#f59e0b" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
