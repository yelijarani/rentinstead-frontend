import React, { useEffect, useState } from 'react';
import { API } from '../../services/api';
import toast from 'react-hot-toast';
import { BellRing, CheckCircle2, XCircle, ShieldAlert, CreditCard, Users2, Sparkles } from 'lucide-react';

export default function AdminNotifications() {
  const [stats, setStats] = useState(null);
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await API.get('/admin/analytics');
        setStats(data);
        setAlerts([
          {
            id: 'pending-approvals',
            title: 'Moderation queue',
            description: `${data.pendingApprovals} listings require review`,
            tone: 'amber',
          },
          {
            id: 'fraud',
            title: 'Fraud monitor',
            description: `${data.bannedUsers} accounts are currently restricted`,
            tone: 'rose',
          },
          {
            id: 'payments',
            title: 'Payout pipeline',
            description: `${data.pendingPayouts} payments are in processing`,
            tone: 'emerald',
          },
          {
            id: 'users',
            title: 'New signups',
            description: `${data.recentUsers.length} fresh users joined recently`,
            tone: 'sky',
          },
        ]);
      } catch (error) {
        toast.error('Failed to load notifications');
      }
    };

    fetchStats();
  }, []);

  const dismiss = (id) => {
    setAlerts((current) => current.filter((alert) => alert.id !== id));
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.35em] text-emerald-300/80">Priority alerts</p>
        <h1 className="mt-3 text-3xl font-bold text-white">Notifications Center</h1>
        <p className="mt-2 text-sm text-slate-300">Keep an eye on live moderation, payment, and user trust signals from a single premium console.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
          <div className="flex items-center gap-2 text-emerald-200">
            <BellRing className="h-4 w-4" />
            <span className="text-sm">Alerts</span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-white">{alerts.length}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
          <div className="flex items-center gap-2 text-sky-200">
            <Users2 className="h-4 w-4" />
            <span className="text-sm">New users</span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-white">{stats?.recentUsers?.length || 0}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
          <div className="flex items-center gap-2 text-amber-200">
            <ShieldAlert className="h-4 w-4" />
            <span className="text-sm">Risk flags</span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-white">{stats?.bannedUsers || 0}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
          <div className="flex items-center gap-2 text-rose-200">
            <CreditCard className="h-4 w-4" />
            <span className="text-sm">Processing</span>
          </div>
          <p className="mt-2 text-2xl font-semibold text-white">{stats?.pendingPayouts || 0}</p>
        </div>
      </div>

      <div className="space-y-3">
        {alerts.map((alert) => (
          <div key={alert.id} className="rounded-3xl border border-white/10 bg-slate-950/60 px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm text-slate-300">{alert.title}</p>
                <p className="mt-2 text-sm text-white">{alert.description}</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => dismiss(alert.id)} className="rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-emerald-100">
                  <CheckCircle2 className="mr-1 inline h-4 w-4" /> Mark read
                </button>
                <button onClick={() => dismiss(alert.id)} className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-100">
                  <XCircle className="mr-1 inline h-4 w-4" /> Dismiss
                </button>
              </div>
            </div>
          </div>
        ))}

        {alerts.length === 0 && (
          <div className="rounded-3xl border border-dashed border-white/10 bg-slate-950/60 px-5 py-10 text-center text-slate-300">
            <Sparkles className="mx-auto h-5 w-5 text-emerald-200" />
            All notifications are currently acknowledged.
          </div>
        )}
      </div>
    </div>
  );
}
