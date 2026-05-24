export default function LoadingSkeleton({ rows = 3 }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="h-48 w-full rounded-lg bg-gradient-to-r from-slate-800 via-slate-700 to-slate-800/70" />
          <div className="mt-3 h-4 w-1/2 rounded bg-slate-700" />
          <div className="mt-2 h-3 w-3/4 rounded bg-slate-700/80" />
        </div>
      ))}
    </div>
  );
}
import React from 'react';

function LoadingSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-3xl bg-white shadow-sm">
      <div className="h-48 bg-slate-200" />
      <div className="p-5">
        <div className="h-4 w-3/4 rounded bg-slate-200" />
        <div className="mt-3 h-3 w-full rounded bg-slate-200" />
        <div className="mt-3 h-3 w-5/6 rounded bg-slate-200" />
        <div className="mt-4 flex items-center justify-between">
          <div className="h-6 w-20 rounded bg-slate-200" />
          <div className="h-8 w-24 rounded bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

export default LoadingSkeleton;
