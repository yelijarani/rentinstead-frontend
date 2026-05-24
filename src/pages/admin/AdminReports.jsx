import React, { useEffect, useState } from 'react';
import { API } from '../../services/api';
import toast from 'react-hot-toast';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';

export default function AdminReports() {
  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const { data } = await API.get('/admin/reports');
        setReports(data.map((report) => ({ ...report, status: 'open' })));
      } catch (error) {
        toast.error('Failed to fetch reports');
      } finally {
        setIsLoading(false);
      }
    };

    fetchReports();
  }, []);

  const updateReportStatus = (id, status) => {
    setReports((current) => current.map((item) => (item.id === id ? { ...item, status } : item)));
    toast.success(`Report marked ${status}`);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.35em] text-emerald-300/80">Risk & compliance</p>
        <h1 className="mt-3 text-3xl font-bold text-white">Reports & Complaints</h1>
        <p className="mt-2 text-sm text-slate-300">Review fraud alerts, payment issues, and platform moderation cases with clear resolve or reject actions.</p>
      </div>

      <div className="grid gap-4 xl:grid-cols-4">
        {reports.map((report) => (
          <div key={report.id} className="rounded-3xl border border-white/10 bg-slate-950/60 p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-300">{report.title}</p>
              <span className={`rounded-full px-2.5 py-1 text-[11px] ${report.severity === 'critical' ? 'bg-rose-500/10 text-rose-200' : report.severity === 'warning' ? 'bg-amber-500/10 text-amber-200' : 'bg-sky-500/10 text-sky-200'}`}>
                {report.severity}
              </span>
            </div>
            <p className="mt-3 text-sm text-slate-300">{report.description}</p>
            <p className="mt-3 text-xs text-slate-400">Status: {report.status}</p>
            <div className="mt-4 flex gap-2">
              <button onClick={() => updateReportStatus(report.id, 'resolved')} className="flex items-center gap-1 rounded-lg bg-emerald-500/10 px-3 py-2 text-sm text-emerald-100">
                <CheckCircle2 className="h-4 w-4" /> Resolve
              </button>
              <button onClick={() => updateReportStatus(report.id, 'rejected')} className="flex items-center gap-1 rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-100">
                <XCircle className="h-4 w-4" /> Reject
              </button>
            </div>
          </div>
        ))}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-emerald-500/20 border-t-emerald-500" />
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <div key={`${report.id}-details`} className="rounded-3xl border border-white/10 bg-slate-950/60 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-300">{report.title}</p>
                  <h2 className="mt-1 text-lg font-semibold text-white">{report.items?.length || 0} related records</h2>
                </div>
                <AlertTriangle className="h-5 w-5 text-amber-200" />
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {report.items?.slice(0, 4).map((item, index) => (
                  <div key={`${report.id}-${index}`} className="rounded-2xl bg-white/5 px-3 py-3 text-sm text-slate-200">
                    {item.name || item.title || item.email || item._id || 'Record'}
                    {item.email && <div className="text-xs text-slate-400">{item.email}</div>}
                    {item.status && <div className="text-xs text-slate-400">Status: {item.status}</div>}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
