import React from 'react';
import {
  Activity,
  Camera,
  ShieldAlert,
  Volume2,
  MapPin,
  Wifi,
  WifiOff,
  FileCheck2,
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
  label: string;
  sublabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'scanner',
    step: '01',
    label: 'Rx Scanner & PII Shield',
    sublabel: 'Edge Blur • YOLO + TrOCR',
    icon: Camera,
  },
  {
    id: 'safety',
    step: '02',
    label: 'Safety, AMR & Savings',
    sublabel: 'DDInter 2.0 • WHO AWaRe',
    icon: ShieldAlert,
  },
  {
    id: 'dosage',
    step: '03',
    label: 'Bangla Dosage Card',
    sublabel: 'সকাল–দুপুর–রাত + Voice',
    icon: Volume2,
  },
  {
    id: 'mesh',
    step: '04',
    label: 'Live Stock & Blood SOS',
    sublabel: '2–5 km Mesh • 5-Test Gate',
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
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      {/* Top compliance strip */}
      <div className="bg-slate-900 px-4 py-1.5 text-[11px] text-slate-200">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
              ROUND 1 STATIC PROTOTYPE
            </span>
            <span className="hidden text-slate-300 sm:inline">
              Local Mock JSON Fixtures Only • Zero Live Backend / API / ML Calls • AETHERMIND 2026 (Sec 2.2 + SDG 3.8 &amp; 3.d)
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-amber-300 md:inline">
              Clinical Disclaimer: Not a certified medical device; dispenser verification required
            </span>
            <button
              type="button"
              onClick={onOpenCompliance}
              className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-teal-300 hover:bg-slate-700"
            >
              <Info className="h-3 w-3" />
              AI &amp; PDPA Disclosures
            </button>
          </div>
        </div>
      </div>

      {/* Main navbar */}
      <div className="mx-auto max-w-7xl px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-700 to-emerald-600 text-white shadow-sm">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
                  OushodhGuard Mesh
                </h1>
                <span className="rounded bg-teal-50 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-teal-800 ring-1 ring-teal-200">
                  Team Nural Nexus • AM26-0145
                </span>
              </div>
              <p className="text-xs text-slate-500">
                AI Prescription Safety, Live Pharmacy Stock &amp; Emergency Blood Router
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleOffline}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                offlineMode
                  ? 'border-amber-300 bg-amber-50 text-amber-900'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-800'
              }`}
              title="Simulate Offline PWA Cache Mode"
            >
              {offlineMode ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5" />}
              <span>{offlineMode ? 'Offline PWA Cache' : 'Mesh Online'}</span>
            </button>
            <button
              type="button"
              onClick={onOpenCompliance}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <FileCheck2 className="h-3.5 w-3.5 text-teal-700" />
              <span className="hidden sm:inline">Architecture &amp; Audit</span>
            </button>
          </div>
        </div>

        {/* 4-Screen Tab Switcher */}
        <nav className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4" aria-label="Primary prototype screens">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeScreen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectScreen(item.id)}
                className={`group relative flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all ${
                  isActive
                    ? 'border-teal-600 bg-teal-700 text-white shadow-md shadow-teal-700/15'
                    : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-teal-300 hover:bg-white'
                }`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                    isActive ? 'bg-white/15 text-white' : 'bg-white text-teal-700 ring-1 ring-slate-200'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`font-mono text-[10px] font-bold ${
                        isActive ? 'text-teal-200' : 'text-slate-400'
                      }`}
                    >
                      {item.step}
                    </span>
                    <span className="truncate text-xs font-bold sm:text-[13px]">{item.label}</span>
                  </div>
                  <div
                    className={`truncate text-[10px] ${
                      isActive ? 'text-teal-100' : 'text-slate-500'
                    }`}
                  >
                    {item.sublabel}
                  </div>
                </div>
                {item.id === 'scanner' && pendingConfirmCount > 0 && (
                  <span className="rounded-full bg-amber-400 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-950">
                    {pendingConfirmCount} Gate
                  </span>
                )}
                {item.id === 'safety' && ddiAlertCount > 0 && (
                  <span className="rounded-full bg-rose-500 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                    {ddiAlertCount} DDI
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
