import React from 'react';
import { MessageSquare } from 'lucide-react';

export default function AdminMessages() {
  return (
    <div className="flex flex-col items-center justify-center h-[60vh] bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-3xl p-8 text-center shadow-[0_8px_32px_0_rgba(0,0,0,0.2)]">
      <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(16,185,129,0.2)]">
        <MessageSquare className="h-10 w-10 text-emerald-400" />
      </div>
      <h2 className="text-2xl font-bold text-white mb-2">Admin Messaging</h2>
      <p className="text-slate-400 max-w-md">
        This module is currently under development. Soon you will be able to review inter-user messages and handle direct support tickets here.
      </p>
    </div>
  );
}
