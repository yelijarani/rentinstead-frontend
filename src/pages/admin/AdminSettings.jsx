import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Settings2, Save, RotateCcw, ShieldCheck, BellRing, BadgeDollarSign } from 'lucide-react';

const defaultSettings = {
  commission: 12,
  autoApprove: false,
  kycRequired: true,
  fraudAlerts: true,
  digests: 'daily',
};

export default function AdminSettings() {
  const [settings, setSettings] = useState(defaultSettings);

  useEffect(() => {
    const stored = localStorage.getItem('rentInstead-admin-settings');
    if (stored) {
      setSettings(JSON.parse(stored));
    }
  }, []);

  const saveSettings = () => {
    localStorage.setItem('rentInstead-admin-settings', JSON.stringify(settings));
    toast.success('Admin settings saved');
  };

  const resetSettings = () => {
    setSettings(defaultSettings);
    localStorage.setItem('rentInstead-admin-settings', JSON.stringify(defaultSettings));
    toast.success('Settings reset');
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm uppercase tracking-[0.35em] text-emerald-300/80">Control panel</p>
        <h1 className="mt-3 text-3xl font-bold text-white">Platform Settings</h1>
        <p className="mt-2 text-sm text-slate-300">Adjust core admin preferences, moderation rules, and notification cadence in one place.</p>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-5">
          <div className="flex items-center gap-2 text-emerald-200">
            <BadgeDollarSign className="h-4 w-4" />
            <span className="text-sm">Marketplace policy</span>
          </div>
          <div className="mt-4 space-y-4">
            <label className="block text-sm text-slate-200">
              Platform commission (%)
              <input
                type="number"
                value={settings.commission}
                onChange={(event) => setSettings({ ...settings, commission: Number(event.target.value) })}
                className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-white"
              />
            </label>
            <label className="flex items-center justify-between rounded-2xl bg-white/5 px-3 py-3 text-sm text-slate-200">
              Auto-approve listings
              <input type="checkbox" checked={settings.autoApprove} onChange={(event) => setSettings({ ...settings, autoApprove: event.target.checked })} className="h-4 w-4" />
            </label>
            <label className="flex items-center justify-between rounded-2xl bg-white/5 px-3 py-3 text-sm text-slate-200">
              KYC required for listing
              <input type="checkbox" checked={settings.kycRequired} onChange={(event) => setSettings({ ...settings, kycRequired: event.target.checked })} className="h-4 w-4" />
            </label>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-5">
          <div className="flex items-center gap-2 text-sky-200">
            <BellRing className="h-4 w-4" />
            <span className="text-sm">Alerts & notifications</span>
          </div>
          <div className="mt-4 space-y-4">
            <label className="flex items-center justify-between rounded-2xl bg-white/5 px-3 py-3 text-sm text-slate-200">
              Fraud alerts enabled
              <input type="checkbox" checked={settings.fraudAlerts} onChange={(event) => setSettings({ ...settings, fraudAlerts: event.target.checked })} className="h-4 w-4" />
            </label>
            <label className="block text-sm text-slate-200">
              Notification digest
              <select value={settings.digests} onChange={(event) => setSettings({ ...settings, digests: event.target.value })} className="mt-2 w-full rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-white">
                <option value="realtime">Realtime</option>
                <option value="hourly">Hourly</option>
                <option value="daily">Daily</option>
              </select>
            </label>
            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
              <ShieldCheck className="mr-2 inline h-4 w-4" />
              Premium audit trail is connected to all admin changes.
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm text-slate-300">Save your preferences</p>
            <h2 className="mt-2 text-lg font-semibold text-white">Admin configuration</h2>
          </div>
          <div className="flex gap-2">
            <button onClick={saveSettings} className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950">
              <Save className="h-4 w-4" /> Save
            </button>
            <button onClick={resetSettings} className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-200">
              <RotateCcw className="h-4 w-4" /> Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
