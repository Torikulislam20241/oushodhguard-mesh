import React from 'react';
import {
  Activity,
  Camera,
  ShieldCheck,
  Volume2,
  MapPin,
  Wifi,
  WifiOff,
  Info,
} from 'lucide-react';
import { ScreenId } from '../types';

interface HeaderShellProps {
  activeScreen: ScreenId;
  onSelectScreen: (screen: ScreenId) => void;
  offlineMode: boolean;
  onToggleOffline: () => void;
  onOpenCompliance: () => void;
  pendingConfirmCount: number;
  ddiAlertCount: number;
}

const NAV_ITEMS: Array<{
  id: ScreenId;
  step: string;
  shortLabel: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'scanner',
    step: '1',
    shortLabel: 'Scan Rx',
    label: 'Scan & Privacy',
    icon: Camera,
  },
  {
    id: 'safety',
    step: '2',
    shortLabel: 'Safety',
    label: 'Safety & Savings',
    icon: ShieldCheck,
  },
  {
    id: 'dosage',
    step: '3',
    shortLabel: 'Dosage',
    label: 'Bangla Dosage',
    icon: Volume2,
  },
  {
    id: 'mesh',
    step: '4',
    shortLabel: 'Stock & Blood',
    label: 'Stock & Blood SOS',
    icon: MapPin,
  },
];

export const HeaderShell: React.FC<HeaderShellProps> = ({
  activeScreen,
  onSelectScreen,
  offlineMode,
  onToggleOffline,
  onOpenCompliance,
  pendingConfirmCount,
  ddiAlertCount,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <div className="mx-auto w-full max-w-[1540px] px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-teal-700 to-emerald-600 text-white shadow-sm">
              <Activity className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
                OushodhGuard Mesh
              </h1>
              <p className="truncate text-xs text-slate-500">
                AI Prescription Safety &amp; Live Emergency Pharmacy Network
              </p>
            </div>
          </div>

          {/* Right Utilities */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onToggleOffline}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                offlineMode
                  ? 'border-amber-300 bg-amber-50 text-amber-900'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800'
              }`}
              title="Toggle offline cache mode"
            >
              {offlineMode ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{offlineMode ? 'Offline Cache' : 'Online'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenCompliance}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <Info className="h-3.5 w-3.5 text-teal-700" />
              <span className="hidden sm:inline">Tech &amp; Compliance</span>
            </button>
          </div>
        </div>

        {/* Clean Responsive 4-Step Tabs */}
        <nav
          className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4"
          aria-label="Application steps"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectScreen(item.id)}
                className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition ${
                  isActive
                    ? 'border-teal-700 bg-teal-700 text-white shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-teal-300 hover:bg-white'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                      isActive ? 'bg-white/15 text-white' : 'bg-white text-teal-700 ring-1 ring-slate-200'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0">
                    <span className="block truncate text-xs font-bold sm:hidden">
                      {item.step}. {item.shortLabel}
                    </span>
                    <span className="hidden truncate text-xs font-bold sm:block">
                      {item.step}. {item.label}
                    </span>
                  </div>
                </div>

                {item.id === 'scanner' && pendingConfirmCount > 0 && (
                  <span className="shrink-0 rounded-full bg-amber-400 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                    {pendingConfirmCount}
                  </span>
                )}
                {item.id === 'safety' && ddiAlertCount > 0 && (
                  <span className="shrink-0 rounded-full bg-rose-500 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                    {ddiAlertCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
