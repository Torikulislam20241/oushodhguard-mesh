import React, { useState } from 'react';
import {
  ShieldAlert,
  AlertOctagon,
  CheckCircle2,
  Scale,
  PhoneCall,
  Coins,
  ArrowRight,
  Lock,
  Sparkles,
  MapPin,
} from 'lucide-react';
import { PrescriptionScenario } from '../types';

interface Screen2ClinicalSafetyProps {
  scenario: PrescriptionScenario;
  switchedGenerics: Record<string, boolean>;
  onToggleGenericSwitch: (lineId: string) => void;
  simulateNoRxMode: boolean;
  onToggleSimulateNoRx: (noRx: boolean) => void;
  teleGpBooked: boolean;
  onBookTeleGp: () => void;
  onProceedToDosage: () => void;
  onJumpToStockMesh: (medFilter?: string) => void;
}

export const Screen2ClinicalSafety: React.FC<Screen2ClinicalSafetyProps> = ({
  scenario,
  switchedGenerics,
  onToggleGenericSwitch,
  simulateNoRxMode,
  onToggleSimulateNoRx,
  teleGpBooked,
  onBookTeleGp,
  onProceedToDosage,
  onJumpToStockMesh,
}) => {
  const [teleGpModalOpen, setTeleGpModalOpen] = useState(false);

  const effectiveHasRx = scenario.hasValidRx && !simulateNoRxMode;
  const antibiotics = scenario.lines.filter((l) => l.isAntibiotic);
  const antibioticBlocked = antibiotics.length > 0 && !effectiveHasRx && !teleGpBooked;

  // Calculate accurate totals reflecting any confirmed brand or switched generic
  let brandTotal = 0;
  let optimizedTotal = 0;
  let maxPotentialTotal = 0;

  scenario.lines.forEach((line) => {
    const lineOriginal = line.unitMrpBdt * line.quantityUnits;
    brandTotal += lineOriginal;
    if (line.genericAlternative) {
      const altTotal = line.genericAlternative.unitMrpBdt * line.quantityUnits;
      maxPotentialTotal += altTotal;
      optimizedTotal += switchedGenerics[line.id] ? altTotal : lineOriginal;
    } else {
      maxPotentialTotal += lineOriginal;
      optimizedTotal += lineOriginal;
    }
  });

  const activeSavings = Math.max(0, brandTotal - optimizedTotal);
  const maxSavings = Math.max(0, brandTotal - maxPotentialTotal);
  const outOfStockLines = scenario.lines.filter(
    (l) => l.localStockStatus === 'Out of Stock' || l.localStockStatus === 'Low Stock'
  );
  const switchableLines = scenario.lines.filter((l) => Boolean(l.genericAlternative));

  return (
    <div className="space-y-5">
      {/* Clean Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">
            Step 2: Clinical Safety Check, Antibiotic Law &amp; Patient Savings
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Deterministic DDInter 2.0 screening, WHO AWaRe stewardship, and DGDA bioequivalent alternatives.
          </p>
        </div>

        {antibiotics.length > 0 && (
          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
            <input
              type="checkbox"
              checked={!effectiveHasRx}
              onChange={(e) => onToggleSimulateNoRx(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
            />
            <span>Test Walk-In Without Rx (৳20,000 Fine Gate)</span>
          </label>
        )}
      </div>

      {/* Antibiotic Compliance Banner */}
      {antibiotics.length > 0 && (
        <div
          className={`rounded-2xl border-2 p-4 shadow-sm transition sm:p-5 ${
            antibioticBlocked
              ? 'border-rose-500 bg-rose-50'
              : 'border-emerald-300 bg-emerald-50/75'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              {antibioticBlocked ? (
                <AlertOctagon className="mt-0.5 h-6 w-6 shrink-0 text-rose-600" />
              ) : (
                <Scale className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                      antibioticBlocked
                        ? 'bg-rose-600 text-white'
                        : 'bg-emerald-700 text-white'
                    }`}
                  >
                    Drugs &amp; Cosmetics Act, 2023
                  </span>
                  {antibiotics.map((abx) => (
                    <span
                      key={abx.id}
                      className="rounded-full bg-amber-200 px-2.5 py-0.5 text-[11px] font-bold text-amber-950"
                    >
                      WHO {abx.awareTier} Antibiotic • {abx.resolvedBrand}
                    </span>
                  ))}
                </div>
                <h3 className="mt-1.5 text-sm font-extrabold text-slate-900">
                  {antibioticBlocked
                    ? 'Dispense Blocked: Prescription Required (৳20,000 Penalty Risk)'
                    : teleGpBooked
                    ? 'Tele-GP e-Prescription Verified — Compliant Dispense Logged'
                    : 'Valid Prescription Verified — Antibiotic Dispense Cleared'}
                </h3>
                <p className="mt-1 text-xs text-slate-700">
                  {antibioticBlocked
                    ? 'Selling antibiotics without a valid BMDC prescription carries a ৳20,000 statutory fine. Connect the patient to an instant ৳99 Tele-GP doctor instead of losing the sale.'
                    : 'Digital stewardship log saved automatically for DGDA inspection readiness.'}
                </p>
              </div>
            </div>

            {antibioticBlocked && (
              <button
                type="button"
                onClick={() => setTeleGpModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-rose-700"
              >
                <PhoneCall className="h-4 w-4" />
                <span>1-Tap ৳99 Tele-GP Referral</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Out-of-Stock Cross-Link Banner */}
      {outOfStockLines.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <h3 className="text-sm font-extrabold text-amber-950">
                Stock Needed: {outOfStockLines.map((l) => l.resolvedBrand).join(', ')}
              </h3>
              <p className="text-xs text-amber-900">
                Verified stock is available 0.9 km away at Lazz Pharma (Badda Link Rd). Reserve for 30 minutes without losing the patient.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onJumpToStockMesh('Mixtard 30/70')}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-amber-700"
          >
            <span>Find Nearby Stock (0.9 km)</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Deterministic DDI Alerts */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:col-span-6">
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-rose-600" />
              <h3 className="text-sm font-extrabold text-slate-900">
                Drug Interaction Alerts (DDInter 2.0)
              </h3>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-bold text-slate-700">
              {scenario.ddiAlerts.length} Flag{scenario.ddiAlerts.length === 1 ? '' : 's'}
            </span>
          </div>

          {scenario.ddiAlerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 text-center">
              <CheckCircle2 className="h-9 w-9 text-emerald-600" />
              <h4 className="mt-2 text-sm font-bold text-emerald-950">
                No Harmful Drug Interactions Found
              </h4>
              <p className="mt-1 text-xs text-emerald-800">
                All items passed deterministic DDInter 2.0 screening with zero conflicts.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {scenario.ddiAlerts.map((alert) => {
                const isSerious = alert.severity === 'Serious';
                return (
                  <div
                    key={alert.id}
                    className={`rounded-xl border border-l-4 p-3.5 ${
                      isSerious
                        ? 'border-rose-200 border-l-rose-600 bg-rose-50/70'
                        : 'border-amber-200 border-l-amber-500 bg-amber-50/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-extrabold uppercase text-white ${
                          isSerious ? 'bg-rose-600' : 'bg-amber-600'
                        }`}
                      >
                        {alert.severity} Interaction
                      </span>
                      <span className="font-mono text-[10px] text-slate-500">
                        {alert.ddinterCode}
                      </span>
                    </div>
                    <p className="mt-2 text-xs font-extrabold text-slate-900">
                      {alert.drugA} + {alert.drugB}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">{alert.mechanism}</p>
                    <div className="mt-2 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-slate-800 ring-1 ring-slate-200">
                      Action: {alert.pharmacistAction}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Line Stock Overview */}
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <h4 className="text-xs font-bold text-slate-800">Medicine Stock &amp; Antibiotic Tier</h4>
            <div className="mt-2.5 space-y-2">
              {scenario.lines.map((line) => (
                <div
                  key={line.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-xs ring-1 ring-slate-200/70"
                >
                  <span className="font-semibold text-slate-800">
                    {line.resolvedBrand}{' '}
                    <span className="text-slate-400">({line.genericName})</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    {line.isAntibiotic && (
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                        WHO {line.awareTier}
                      </span>
                    )}
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                        line.localStockStatus === 'In Stock'
                          ? 'bg-emerald-100 text-emerald-800'
                          : line.localStockStatus === 'Low Stock'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {line.localStockStatus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Generic Savings & CTA */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:col-span-6">
          <div>
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Coins className="h-4 w-4 text-emerald-700" />
                <h3 className="text-sm font-extrabold text-slate-900">
                  Generic Price Savings (DGDA Approved)
                </h3>
              </div>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-800">
                Save up to ৳{maxSavings.toFixed(0)}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
                <span className="text-[11px] font-semibold text-slate-500">Original Bill</span>
                <p className="mt-1 font-mono text-lg font-extrabold text-slate-800">
                  ৳{brandTotal.toFixed(0)}
                </p>
              </div>
              <div className="rounded-xl bg-teal-50 p-3 ring-1 ring-teal-200">
                <span className="text-[11px] font-semibold text-teal-700">Patient Pays</span>
                <p className="mt-1 font-mono text-lg font-extrabold text-teal-900">
                  ৳{optimizedTotal.toFixed(0)}
                </p>
              </div>
              <div className="rounded-xl bg-emerald-600 p-3 text-white">
                <span className="text-[11px] font-semibold text-emerald-100">Total Saved</span>
                <p className="mt-1 font-mono text-lg font-extrabold">
                  ৳{activeSavings.toFixed(0)}
                  <span className="ml-1 text-xs font-normal">
                    ({brandTotal > 0 ? Math.round((activeSavings / brandTotal) * 100) : 0}%)
                  </span>
                </p>
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              {switchableLines.map((line) => {
                const alt = line.genericAlternative!;
                const switched = !!switchedGenerics[line.id];
                const courseDiff = Math.max(0, (line.unitMrpBdt - alt.unitMrpBdt) * line.quantityUnits);

                return (
                  <div
                    key={line.id}
                    className={`rounded-xl border p-3.5 transition ${
                      switched ? 'border-emerald-500 bg-emerald-50/70' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-900">
                          {line.resolvedBrand} (৳{line.unitMrpBdt.toFixed(1)}) →{' '}
                          <span className="text-emerald-700">
                            {alt.brandName} (৳{alt.unitMrpBdt.toFixed(1)})
                          </span>
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {alt.manufacturer} • {alt.dgdaRegNo}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleGenericSwitch(line.id)}
                        className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                          switched
                            ? 'bg-emerald-700 text-white'
                            : 'border border-emerald-600 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        }`}
                      >
                        {switched
                          ? `Switched (-৳${courseDiff.toFixed(0)})`
                          : `Save ৳${courseDiff.toFixed(0)}`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4">
            {antibioticBlocked ? (
              <div className="flex items-center justify-between gap-3 rounded-xl bg-rose-50 px-4 py-3 text-xs font-bold text-rose-900 ring-1 ring-rose-200">
                <span className="flex items-center gap-2">
                  <Lock className="h-4 w-4 shrink-0 text-rose-600" />
                  Dispensing locked until valid prescription or ৳99 Tele-GP approval.
                </span>
                <button
                  type="button"
                  onClick={() => setTeleGpModalOpen(true)}
                  className="shrink-0 rounded-lg bg-rose-600 px-3 py-1.5 text-white hover:bg-rose-700"
                >
                  Open Tele-GP
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onProceedToDosage}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-teal-800"
              >
                <span>Create Bangla Patient Dosage Card</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 1-Tap ৳99 Tele-GP Modal */}
      {teleGpModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
            <div className="flex items-center gap-2 text-teal-700">
              <Sparkles className="h-5 w-5" />
              <span className="text-xs font-bold uppercase tracking-wide">
                Instant Tele-GP Consultation
              </span>
            </div>
            <h3 className="mt-2 text-lg font-extrabold text-slate-900">
              ৳99 BMDC Physician Video Referral
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Connects the walk-in patient with an on-duty Bangladeshi MBBS physician in under 4 minutes so compliant medicines can be prescribed and dispensed safely.
            </p>
            <div className="mt-4 space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">On-Duty Doctor:</span>
                <span className="font-bold text-slate-800">Dr. Tanvir Ahmed (BMDC A-68412)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Fee:</span>
                <span className="font-mono font-bold text-emerald-700">৳99 (bKash / Cash)</span>
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTeleGpModalOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  onBookTeleGp();
                  onToggleSimulateNoRx(false);
                  setTeleGpModalOpen(false);
                }}
                className="rounded-xl bg-teal-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-teal-800"
              >
                Confirm ৳99 Tele-GP &amp; Issue e-Rx
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
