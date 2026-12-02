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
  ClipboardCheck,
  MapPin,
} from 'lucide-react';
import { PrescriptionScenario } from '../types';

interface Screen2ClinicalSafetyProps {
  scenario: PrescriptionScenario;
  switchedGenerics: Record<string, boolean>;
  onToggleGenericSwitch: (lineId: string) => void;
  teleGpBooked: boolean;
  onBookTeleGp: () => void;
  onProceedToDosage: () => void;
  onJumpToStockMesh: () => void;
}

export const Screen2ClinicalSafety: React.FC<Screen2ClinicalSafetyProps> = ({
  scenario,
  switchedGenerics,
  onToggleGenericSwitch,
  teleGpBooked,
  onBookTeleGp,
  onProceedToDosage,
  onJumpToStockMesh,
}) => {
  const [simulateNoRxMode, setSimulateNoRxMode] = useState(!scenario.hasValidRx);
  const [teleGpModalOpen, setTeleGpModalOpen] = useState(false);

  const effectiveHasRx = scenario.hasValidRx && !simulateNoRxMode;
  const antibiotics = scenario.lines.filter((l) => l.isAntibiotic);
  const antibioticBlocked = antibiotics.length > 0 && !effectiveHasRx && !teleGpBooked;

  // Generic savings math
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

  const activeSavings = brandTotal - optimizedTotal;
  const maxSavings = brandTotal - maxPotentialTotal;
  const outOfStockLines = scenario.lines.filter(
    (l) => l.localStockStatus === 'Out of Stock' || l.localStockStatus === 'Low Stock'
  );

  return (
    <div className="space-y-5">
      {/* Top Deterministic Engine Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
              ZERO-HALLUCINATION LAYER • &lt;50 ms DETERMINISTIC GRAPH
            </span>
            <span className="font-mono text-[11px] text-slate-500">
              DDInter 2.0 (302,516 DDIs) + WHO AWaRe 2025 + MedEx BD MRP
            </span>
          </div>
          <h2 className="mt-1 text-base font-extrabold text-slate-900">
            Clinical Safety Gate, AMR Compliance &amp; DGDA Generic Price Parity
          </h2>
        </div>

        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700">
          <input
            type="checkbox"
            checked={!effectiveHasRx}
            onChange={(e) => setSimulateNoRxMode(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
          />
          <span>Simulate Walk-In Without Rx (Test ৳20,000 Drugs Act Gate)</span>
        </label>
      </div>

      {/* Drugs & Cosmetics Act 2023 Non-Rx Antibiotic Compliance Gate */}
      {antibiotics.length > 0 && (
        <div
          className={`rounded-2xl border-2 p-4 shadow-sm transition ${
            antibioticBlocked
              ? 'border-rose-500 bg-rose-50'
              : 'border-emerald-300 bg-emerald-50/70'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              {antibioticBlocked ? (
                <AlertOctagon className="mt-0.5 h-6 w-6 shrink-0 text-rose-600" />
              ) : (
                <Scale className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase ${
                      antibioticBlocked
                        ? 'bg-rose-600 text-white'
                        : 'bg-emerald-700 text-white'
                    }`}
                  >
                    Drugs and Cosmetics Act, 2023 (Act No. 29)
                  </span>
                  {antibiotics.map((abx) => (
                    <span
                      key={abx.id}
                      className="rounded-full bg-amber-200 px-2.5 py-0.5 font-mono text-[10px] font-extrabold text-amber-950"
                    >
                      WHO AWaRe 2025: {abx.awareTier.toUpperCase()} ({abx.resolvedBrand})
                    </span>
                  ))}
                </div>
                <h3 className="mt-1.5 text-sm font-extrabold text-slate-900">
                  {antibioticBlocked
                    ? 'DISPENSE BLOCKED: Non-Prescription Antibiotic Sale Carries ৳20,000 Statutory Fine'
                    : teleGpBooked
                    ? 'Tele-GP e-Prescription Linked — Compliant Antibiotic Dispense Logged'
                    : 'Compliant Prescription Verified — Digital DGDA / PViMS Stewardship Record Created'}
                </h3>
                <p className="mt-1 text-xs text-slate-700">
                  {antibioticBlocked
                    ? 'Bangladesh state health policy flags ~125,000 annual AMR deaths. Instead of losing the customer or risking a ৳20,000 penalty, escalate in 1 tap to a BMDC-registered ৳99 Tele-GP doctor.'
                    : 'Audit Log #AMR-2026-8841 recorded with BMDC prescriber verification and WHO AWaRe Watch monitoring.'}
                </p>
              </div>
            </div>

            {antibioticBlocked && (
              <button
                type="button"
                onClick={() => setTeleGpModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-extrabold text-white shadow-md shadow-rose-600/20 hover:bg-rose-700"
              >
                <PhoneCall className="h-4 w-4" />
                <span>1-Tap ৳99 Tele-GP Referral</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Stockout Cross-Alert if Scenario 2 */}
      {outOfStockLines.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4">
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-5 w-5 text-amber-700" />
            <div>
              <h3 className="text-sm font-extrabold text-amber-950">
                Local Inventory Alert: {outOfStockLines.map((l) => l.resolvedBrand).join(', ')} Unavailable / Critical
              </h3>
              <p className="text-xs text-amber-900">
                Lazz Pharma (Badda Link Rd, 0.9 km away) currently holds 8 pens of Mixtard 30/70 &amp; 24 bags of IV Normal Saline.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onJumpToStockMesh}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-amber-700"
          >
            <span>Find Nearby Stock (0.9 km)</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Split Grid: Left = DDInter 2.0 Interaction Graph; Right = Generic Price Parity */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* DDInter 2.0 Deterministic Safety */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-6">
          <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-rose-600" />
              <h3 className="text-sm font-extrabold text-slate-900">
                DDInter 2.0 Deterministic Interaction Alerts
              </h3>
            </div>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-700">
              {scenario.ddiAlerts.length} Flags Found
            </span>
          </div>

          {scenario.ddiAlerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 text-center">
              <CheckCircle2 className="h-9 w-9 text-emerald-600" />
              <h4 className="mt-2 text-sm font-bold text-emerald-950">
                Zero Harmful Drug-Drug Interactions Detected
              </h4>
              <p className="mt-1 text-xs text-emerald-800">
                Screened deterministically against 302,516 curated DDI pairs in DDInter 2.0 (0% LLM hallucination risk).
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {scenario.ddiAlerts.map((alert) => {
                const isSerious = alert.severity === 'Serious';
                return (
                  <div
                    key={alert.id}
                    className={`rounded-xl border-l-4 p-3.5 ${
                      isSerious
                        ? 'border border-rose-200 border-l-rose-600 bg-rose-50/70'
                        : 'border border-amber-200 border-l-amber-500 bg-amber-50/70'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`rounded px-2 py-0.5 font-mono text-[10px] font-extrabold uppercase text-white ${
                          isSerious ? 'bg-rose-600' : 'bg-amber-600'
                        }`}
                      >
                        {alert.severity} DDI • {alert.ddinterCode}
                      </span>
                      <span className="font-mono text-[10px] font-semibold text-slate-500">
                        {alert.sourceLabel}
                      </span>
                    </div>
                    <p className="mt-2 text-xs font-extrabold text-slate-900">
                      {alert.drugA} + {alert.drugB}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700">
                      <strong>Mechanism:</strong> {alert.mechanism}
                    </p>
                    <div className="mt-2 rounded-lg bg-white/90 px-2.5 py-2 text-xs font-semibold text-slate-800 ring-1 ring-slate-200/80">
                      <strong>Pharmacist Action:</strong> {alert.pharmacistAction}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Antibiotic WHO AWaRe Badges List */}
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">
                WHO AWaRe 2025 Classification &amp; Line Summary
              </span>
              <span className="font-mono text-[10px] text-slate-500">WHO Ref B09489</span>
            </div>
            <div className="mt-2 space-y-1.5">
              {scenario.lines.map((line) => (
                <div
                  key={line.id}
                  className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 text-xs ring-1 ring-slate-200/70"
                >
                  <span className="font-semibold text-slate-800">
                    {line.resolvedBrand} <span className="text-slate-400">({line.genericName})</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    {line.isAntibiotic ? (
                      <span className="rounded bg-amber-100 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-900">
                        WHO {line.awareTier}
                      </span>
                    ) : (
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] text-slate-600">
                        Non-Abx
                      </span>
                    )}
                    <span
                      className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${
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

        {/* MedEx BD Generic Price Parity Engine */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-6">
          <div>
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Coins className="h-4 w-4 text-emerald-700" />
                <h3 className="text-sm font-extrabold text-slate-900">
                  DGDA Bioequivalent Generic Price Parity (MedEx BD)
                </h3>
              </div>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-800">
                Up to ৳{maxSavings.toFixed(0)} Savings
              </span>
            </div>

            {/* Savings Summary Cards */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
                <span className="text-[10px] font-semibold uppercase text-slate-500">
                  Written Brands
                </span>
                <p className="mt-1 font-mono text-base font-extrabold text-slate-800">
                  ৳{brandTotal.toFixed(0)}
                </p>
              </div>
              <div className="rounded-xl bg-teal-50 p-3 ring-1 ring-teal-200">
                <span className="text-[10px] font-semibold uppercase text-teal-700">
                  Patient Pays
                </span>
                <p className="mt-1 font-mono text-base font-extrabold text-teal-900">
                  ৳{optimizedTotal.toFixed(0)}
                </p>
              </div>
              <div className="rounded-xl bg-emerald-600 p-3 text-white">
                <span className="text-[10px] font-semibold uppercase text-emerald-100">
                  Saved Now
                </span>
                <p className="mt-1 font-mono text-base font-extrabold">
                  ৳{activeSavings.toFixed(0)}{' '}
                  <span className="text-[11px] font-normal">
                    ({brandTotal > 0 ? Math.round((activeSavings / brandTotal) * 100) : 0}%)
                  </span>
                </p>
              </div>
            </div>

            {/* Individual Generic Switch Cards */}
            <div className="mt-4 space-y-2.5">
              {scenario.lines.map((line) => {
                if (!line.genericAlternative) return null;
                const alt = line.genericAlternative;
                const switched = !!switchedGenerics[line.id];
                const courseDiff = (line.unitMrpBdt - alt.unitMrpBdt) * line.quantityUnits;

                return (
                  <div
                    key={line.id}
                    className={`rounded-xl border p-3 transition ${
                      switched
                        ? 'border-emerald-500 bg-emerald-50/70'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold text-slate-900">
                          {line.resolvedBrand}{' '}
                          <span className="font-mono text-slate-400">
                            (৳{line.unitMrpBdt.toFixed(1)} × {line.quantityUnits})
                          </span>{' '}
                          →{' '}
                          <span className="text-emerald-700">{alt.brandName}</span>{' '}
                          <span className="font-mono text-emerald-700">
                            (৳{alt.unitMrpBdt.toFixed(1)})
                          </span>
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {alt.manufacturer} • {alt.dgdaRegNo} • Same {line.genericName} {line.strength}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleGenericSwitch(line.id)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                          switched
                            ? 'bg-emerald-700 text-white'
                            : 'border border-emerald-600 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                        }`}
                      >
                        {switched
                          ? `Switched (-৳${courseDiff.toFixed(0)})`
                          : `Switch & Save ৳${courseDiff.toFixed(0)} (${alt.savingsPercent}%)`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-900 p-3.5 text-white">
            <div className="flex items-center gap-2 text-xs">
              {antibioticBlocked ? (
                <>
                  <Lock className="h-4 w-4 text-rose-400" />
                  <span className="text-rose-200">
                    Dispense locked until valid Rx or ৳99 Tele-GP approval.
                  </span>
                </>
              ) : (
                <>
                  <ClipboardCheck className="h-4 w-4 text-emerald-400" />
                  <span className="text-emerald-200">
                    Safety &amp; AWaRe audit ready — generate Bangla patient card next.
                  </span>
                </>
              )}
            </div>
            <button
              type="button"
              onClick={onProceedToDosage}
              disabled={antibioticBlocked}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                !antibioticBlocked
                  ? 'bg-teal-500 text-slate-950 hover:bg-teal-400'
                  : 'cursor-not-allowed bg-slate-700 text-slate-400'
              }`}
            >
              <span>Generate Bangla Dosage Card</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 1-Tap ৳99 Tele-GP Referral Modal */}
      {teleGpModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
            <div className="flex items-center gap-2 text-teal-700">
              <Sparkles className="h-5 w-5" />
              <span className="font-mono text-xs font-bold uppercase">
                Drugs Act 2023 Compliance Bridge
              </span>
            </div>
            <h3 className="mt-2 text-lg font-extrabold text-slate-900">
              1-Tap ৳99 BMDC Tele-GP Video Consult
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Connects the walk-in patient directly at your pharmacy counter with an on-duty Bangladeshi MBBS physician in &lt;4 minutes. If clinically indicated, an e-Prescription unlocks compliant antibiotic dispensing with zero ৳20,000 fine risk.
            </p>
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Assigned Physician (Simulated):</span>
                <span className="font-bold text-slate-800">Dr. Tanvir Ahmed (BMDC A-68412)</span>
              </div>
              <div className="mt-1 flex justify-between">
                <span className="text-slate-500">Patient Consult Fee:</span>
                <span className="font-mono font-bold text-emerald-700">৳99 (bKash / Cash Counter)</span>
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
