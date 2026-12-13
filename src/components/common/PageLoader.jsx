import React from 'react';
import { Activity } from 'lucide-react';

export function PageLoader({ message = 'Loading MediTrack module...' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[320px] flex flex-col items-center justify-center p-8 text-center"
    >
      <div className="relative flex items-center justify-center mb-4">
        <div className="w-12 h-12 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center shadow-xs">
          <Activity className="w-6 h-6 text-blue-600 animate-pulse" />
        </div>
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-2xl border-2 border-blue-600/30 border-t-blue-600 animate-spin"
        />
      </div>
      <p className="text-sm font-semibold text-slate-700">{message}</p>
      <p className="text-xs text-slate-400 mt-1">Preparing clinical workspace...</p>
    </div>
  );
}
