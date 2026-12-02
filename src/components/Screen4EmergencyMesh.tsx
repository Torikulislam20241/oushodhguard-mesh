import React, { useEffect, useState } from 'react';
import {
  MapPin,
  Droplets,
  Clock,
  CheckCircle2,
  PackageCheck,
  ShieldCheck,
  Radio,
  AlertCircle,
} from 'lucide-react';
import {
  MOCK_BLOOD_BANKS,
  MOCK_PHARMACIES,
  SAFE_BLOOD_5_TESTS,
} from '../data/mockPharmaciesAndBlood';
import { BloodBankNode, PharmacyStockNode } from '../types';

interface Screen4EmergencyMeshProps {
  initialMedicineFilter?: string;
}

const MEDICINE_FILTERS = [
  'Mixtard 30/70',
  'Normal Saline 0.9%',
  'Adrenaline Inj',
  'Clopid 75mg',
  'Azyth 500mg',
];

const BLOOD_COMPONENTS = [
  'O+ Packed RBC',
  'O+ Platelet Apheresis',
  'A+ Packed RBC',
  'B+ Packed RBC',
  'AB- Packed RBC',
];

const formatCountdown = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export const Screen4EmergencyMesh: React.FC<Screen4EmergencyMeshProps> = ({
  initialMedicineFilter = 'Mixtard 30/70',
}) => {
  const [activeTab, setActiveTab] = useState<'stock' | 'blood'>('stock');
  const [selectedMedicine, setSelectedMedicine] = useState<string>(initialMedicineFilter);
  const [radiusKm, setRadiusKm] = useState<number>(3.0);
  const [selectedPharmacy, setSelectedPharmacy] = useState<PharmacyStockNode>(MOCK_PHARMACIES[1]);
  const [reservedHolds, setReservedHolds] = useState<
    Record<string, { token: string; qty: number; secondsLeft: number }>
  >({});

  // Blood SOS State
  const [selectedBloodComponent, setSelectedBloodComponent] = useState<string>('O+ Platelet Apheresis');
  const [selectedBloodNode, setSelectedBloodNode] = useState<BloodBankNode>(MOCK_BLOOD_BANKS[0]);
  const [checkedScreeningTests, setCheckedScreeningTests] = useState<Record<string, boolean>>({
    hiv: true,
    hbsag: true,
    hcv: true,
    syphilis: true,
    malaria: true,
  });
  const [sosBroadcasted, setSosBroadcasted] = useState<boolean>(false);

  useEffect(() => {
    setSelectedMedicine(initialMedicineFilter);
  }, [initialMedicineFilter]);

  // Live ticking 30-min reserve countdown
  useEffect(() => {
    const hasActiveHold = Object.keys(reservedHolds).length > 0;
    if (!hasActiveHold) return;
    const timer = setInterval(() => {
      setReservedHolds((prev) => {
        const next: typeof prev = {};
        for (const [key, val] of Object.entries(prev)) {
          if (val.secondsLeft > 1) {
            next[key] = { ...val, secondsLeft: val.secondsLeft - 1 };
          }
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [Object.keys(reservedHolds).length]);

  const matchingPharmacies = MOCK_PHARMACIES.filter((ph) => {
    const item = ph.inventory[selectedMedicine];
    const reserved = reservedHolds[`${ph.id}:${selectedMedicine}`]?.qty ?? 0;
    const effectiveQty = (item?.qty ?? 0) - reserved;
    return ph.id !== 'ph-current' && ph.distanceKm <= radiusKm && effectiveQty >= 0 && (item?.qty ?? 0) > 0;
  }).sort((a, b) => a.distanceKm - b.distanceKm);

  // Sync selectedPharmacy cleanly when filters change
  useEffect(() => {
    if (
      matchingPharmacies.length > 0 &&
      !matchingPharmacies.some((p) => p.id === selectedPharmacy.id)
    ) {
      setSelectedPharmacy(matchingPharmacies[0]);
    }
  }, [selectedMedicine, radiusKm]);

  const matchingBloodBanks = MOCK_BLOOD_BANKS.filter(
    (bb) => (bb.availableComponents[selectedBloodComponent] ?? 0) > 0
  ).sort((a, b) => a.distanceKm - b.distanceKm);

  useEffect(() => {
    if (
      matchingBloodBanks.length > 0 &&
      !matchingBloodBanks.some((b) => b.id === selectedBloodNode.id)
    ) {
      setSelectedBloodNode(matchingBloodBanks[0]);
    }
  }, [selectedBloodComponent]);

  const allFiveTestsVerified = SAFE_BLOOD_5_TESTS.every((t) => checkedScreeningTests[t.id]);

  const handleReserve30Min = (ph: PharmacyStockNode) => {
    const key = `${ph.id}:${selectedMedicine}`;
    if (reservedHolds[key]) return;
    const token = `OGM-${Math.floor(1000 + Math.random() * 8999)}`;
    setReservedHolds((prev) => ({
      ...prev,
      [key]: { token, qty: 1, secondsLeft: 30 * 60 },
    }));
  };

  const handleCancelHold = (ph: PharmacyStockNode) => {
    const key = `${ph.id}:${selectedMedicine}`;
    setReservedHolds((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  return (
    <div className="space-y-5">
      {/* Header & Sub-Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">
            Step 4: Live Nearby Pharmacy Stock &amp; Urgent Blood SOS
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Reserve out-of-stock critical medicines within 2–5 km or broadcast an urgent screened blood request.
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setActiveTab('stock')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-extrabold transition ${
              activeTab === 'stock'
                ? 'bg-teal-700 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <MapPin className="h-3.5 w-3.5" />
            <span>Nearby Medicine Stock</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('blood')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-extrabold transition ${
              activeTab === 'blood'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Droplets className="h-3.5 w-3.5" />
            <span>Urgent Blood SOS</span>
          </button>
        </div>
      </div>

      {activeTab === 'stock' ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Interactive Map + Filters */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:col-span-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {MEDICINE_FILTERS.map((med) => (
                  <button
                    key={med}
                    type="button"
                    onClick={() => setSelectedMedicine(med)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                      selectedMedicine === med
                        ? 'bg-teal-700 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {med}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                <span>Radius:</span>
                <select
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(Number(e.target.value))}
                  className="rounded-lg border border-slate-200 bg-white px-2 py-1 font-mono text-xs font-bold text-slate-800"
                >
                  <option value={2.0}>2.0 km</option>
                  <option value={3.0}>3.0 km</option>
                  <option value={5.0}>5.0 km</option>
                </select>
              </div>
            </div>

            <div className="relative h-[340px] w-full overflow-hidden rounded-xl border border-slate-200 bg-[#edf5f3]">
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
                <defs>
                  <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                    <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#cbd5e1" strokeWidth="0.25" />
                  </pattern>
                </defs>
                <rect width="100" height="100" fill="url(#grid)" />
                <path
                  d="M 10 85 Q 35 65 55 58 T 90 25"
                  fill="none"
                  stroke="#99f6e4"
                  strokeWidth="4.5"
                  opacity="0.7"
                />
                <path d="M 48 0 L 54 100" stroke="#ffffff" strokeWidth="2.4" />
                <path d="M 0 48 L 100 32" stroke="#ffffff" strokeWidth="1.8" />
                <path d="M 18 15 L 82 82" stroke="#ffffff" strokeWidth="1.3" strokeDasharray="2 1" />
                <circle
                  cx="50"
                  cy="50"
                  r={radiusKm * 10}
                  fill="rgba(13, 148, 136, 0.08)"
                  stroke="#0d9488"
                  strokeWidth="0.5"
                  strokeDasharray="1.5 1.5"
                />
              </svg>

              <span className="absolute left-3 top-2 rounded bg-white/90 px-2 py-0.5 text-[11px] font-bold text-slate-600 shadow-sm">
                Merul Badda → Gulshan → Rampura ({radiusKm.toFixed(1)} km)
              </span>

              <div
                style={{ left: '50%', top: '50%' }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
              >
                <div className="relative flex flex-col items-center">
                  <span className="animate-pulse-ring absolute h-8 w-8 rounded-full bg-slate-900/40" />
                  <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-slate-900 text-[10px] font-bold text-white shadow">
                    YOU
                  </div>
                  <span className="mt-0.5 whitespace-nowrap rounded bg-slate-900/90 px-1.5 py-0.5 text-[9px] font-bold text-white">
                    Your Pharmacy
                  </span>
                </div>
              </div>

              {MOCK_PHARMACIES.filter((p) => p.id !== 'ph-current').map((ph) => {
                const item = ph.inventory[selectedMedicine];
                const reservedQty = reservedHolds[`${ph.id}:${selectedMedicine}`]?.qty ?? 0;
                const qty = Math.max(0, (item?.qty ?? 0) - reservedQty);
                const inRange = ph.distanceKm <= radiusKm;
                const isSelected = selectedPharmacy.id === ph.id;

                return (
                  <button
                    key={ph.id}
                    type="button"
                    onClick={() => setSelectedPharmacy(ph)}
                    style={{ left: `${ph.mapX}%`, top: `${ph.mapY}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 transition-transform ${
                      isSelected ? 'z-20 scale-110' : 'z-10 hover:scale-105'
                    } ${!inRange ? 'opacity-40' : ''}`}
                  >
                    <div
                      className={`flex items-center gap-1 whitespace-nowrap rounded-full border-2 border-white px-2.5 py-1 text-[10px] font-extrabold shadow-md ${
                        qty > 0
                          ? isSelected
                            ? 'bg-emerald-700 text-white ring-2 ring-emerald-400'
                            : 'bg-teal-600 text-white'
                          : 'bg-slate-400 text-white'
                      }`}
                    >
                      <span>{qty > 0 ? `${qty} left` : 'Out'}</span>
                      <span className="font-mono text-[9px] opacity-90">{ph.distanceKm} km</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="mt-3 text-xs text-slate-600">
              Showing <strong>{matchingPharmacies.length} pharmacies</strong> holding{' '}
              <strong>{selectedMedicine}</strong> within {radiusKm.toFixed(1)} km.
            </p>
          </div>

          {/* Right List + Live Reserve Countdown */}
          <div className="space-y-3 lg:col-span-5">
            {matchingPharmacies.length === 0 ? (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-xs text-amber-900">
                No pharmacies hold <strong>{selectedMedicine}</strong> within {radiusKm.toFixed(1)} km. Try increasing radius to 5.0 km.
              </div>
            ) : (
              matchingPharmacies.map((ph) => {
                const item = ph.inventory[selectedMedicine];
                const resKey = `${ph.id}:${selectedMedicine}`;
                const reserved = reservedHolds[resKey];
                const remainingQty = Math.max(0, (item?.qty ?? 0) - (reserved?.qty ?? 0));

                return (
                  <div
                    key={ph.id}
                    onClick={() => setSelectedPharmacy(ph)}
                    className={`cursor-pointer rounded-2xl border bg-white p-4 shadow-sm transition ${
                      selectedPharmacy.id === ph.id
                        ? 'border-teal-600 ring-2 ring-teal-500/20'
                        : 'border-slate-200 hover:border-teal-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="text-sm font-extrabold text-slate-900">{ph.name}</h3>
                          {ph.isModelPharmacy && (
                            <span className="rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-bold text-teal-800 ring-1 ring-teal-200">
                              DGDA Model
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {ph.area} • {ph.openHours}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="whitespace-nowrap font-mono text-xs font-extrabold text-teal-700">
                          {ph.distanceKm} km
                        </span>
                        <p className="whitespace-nowrap font-mono text-[10px] text-slate-500">
                          ~{ph.etaMinutes} min
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs">
                      <div>
                        <span className="font-bold text-slate-800">{item.brand}</span>
                        <span className="ml-2 font-mono font-bold text-emerald-700">
                          {remainingQty} {item.unit}
                        </span>
                        <span className="ml-2 font-mono text-slate-500">৳{item.priceBdt}</span>
                      </div>

                      {reserved ? (
                        <div className="flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 font-mono text-[11px] font-bold text-white">
                            <PackageCheck className="h-3.5 w-3.5" />
                            #{reserved.token} • {formatCountdown(reserved.secondsLeft)}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCancelHold(ph);
                            }}
                            className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-[10px] font-bold text-slate-600 hover:bg-slate-100"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleReserve30Min(ph);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-teal-800"
                        >
                          <Clock className="h-3.5 w-3.5" />
                          <span>30-Min Reserve</span>
                        </button>
                      )}
                    </div>

                    {item.shortExpiryAlert && (
                      <p className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1 text-[11px] font-medium text-amber-900">
                        Short-Expiry Alert: {item.shortExpiryAlert}
                      </p>
                    )}

                    {reserved && (
                      <p className="mt-2 text-[11px] font-semibold text-emerald-800">
                        Stock held for 30 minutes • Pickup/runner alert sent to {ph.phoneMask}
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
        /* Urgent Blood SOS Bridge */
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Urgent Blood &amp; Platelet SOS Broadcaster
                </h3>
                <p className="text-xs text-slate-500">
                  Locate screened units at nearby blood banks and voluntary donor clusters.
                </p>
              </div>
              <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-800">
                Voluntary Only
              </span>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700">
                Select Blood Group &amp; Component:
              </label>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {BLOOD_COMPONENTS.map((comp) => (
                  <button
                    key={comp}
                    type="button"
                    onClick={() => {
                      setSelectedBloodComponent(comp);
                      setSosBroadcasted(false);
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      selectedBloodComponent === comp
                        ? 'bg-rose-600 text-white'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-rose-50'
                    }`}
                  >
                    {comp}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              {matchingBloodBanks.map((bb) => {
                const units = bb.availableComponents[selectedBloodComponent] ?? 0;
                const active = selectedBloodNode.id === bb.id;
                return (
                  <div
                    key={bb.id}
                    onClick={() => {
                      setSelectedBloodNode(bb);
                      setSosBroadcasted(false);
                    }}
                    className={`cursor-pointer rounded-xl border p-3.5 transition ${
                      active
                        ? 'border-rose-500 bg-rose-50/60 ring-2 ring-rose-400/20'
                        : 'border-slate-200 bg-slate-50/50 hover:border-rose-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-extrabold text-slate-900">{bb.name}</span>
                          <span className="rounded bg-white px-2 py-0.5 text-[10px] font-bold text-slate-600 ring-1 ring-slate-200">
                            {bb.type}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {bb.area} • {bb.lastScreenedAt}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="whitespace-nowrap rounded-md bg-rose-600 px-2 py-0.5 font-mono text-xs font-extrabold text-white">
                          {units} Units
                        </span>
                        <p className="mt-1 whitespace-nowrap font-mono text-[10px] text-slate-500">
                          {bb.distanceKm} km • ~{bb.responseEtaMin} min
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:col-span-5">
            <div>
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <ShieldCheck className="h-5 w-5 text-emerald-700" />
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Safe Blood Transfusion Act, 2002 Gate
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Mandatory 5-test TTI screening verification before dispatch
                  </p>
                </div>
              </div>

              <div className="mt-3 space-y-2">
                {SAFE_BLOOD_5_TESTS.map((test) => {
                  const checked = !!checkedScreeningTests[test.id];
                  return (
                    <label
                      key={test.id}
                      className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2.5 text-xs transition ${
                        checked
                          ? 'border-emerald-300 bg-emerald-50/70'
                          : 'border-rose-300 bg-rose-50'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => {
                            setCheckedScreeningTests((prev) => ({
                              ...prev,
                              [test.id]: e.target.checked,
                            }));
                            setSosBroadcasted(false);
                          }}
                          className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                        />
                        <div>
                          <p className="font-bold text-slate-900">{test.label}</p>
                          <p className="text-[10px] text-slate-500">{test.statute}</p>
                        </div>
                      </div>
                      <span
                        className={`font-mono text-[10px] font-bold ${
                          checked ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {checked ? 'VERIFIED' : 'REQUIRED'}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 space-y-2.5">
              {!allFiveTestsVerified && (
                <div className="flex items-center gap-2 rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-800 ring-1 ring-rose-200">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>Verify all 5 statutory screening tests before broadcasting.</span>
                </div>
              )}

              {sosBroadcasted ? (
                <div className="rounded-xl border border-emerald-400 bg-emerald-50 p-3.5 text-xs text-emerald-950">
                  <div className="flex items-center justify-between font-extrabold">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                      SOS Active (#SOS-BD-3092)
                    </span>
                    <button
                      type="button"
                      onClick={() => setSosBroadcasted(false)}
                      className="text-[11px] font-bold text-emerald-800 underline"
                    >
                      Cancel
                    </button>
                  </div>
                  <p className="mt-1 text-emerald-800">
                    Request sent for <strong>{selectedBloodComponent}</strong> to{' '}
                    <strong>{selectedBloodNode.name}</strong> ({selectedBloodNode.distanceKm} km, ETA ~
                    {selectedBloodNode.responseEtaMin} min).
                  </p>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!allFiveTestsVerified}
                  onClick={() => setSosBroadcasted(true)}
                  className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-extrabold transition ${
                    allFiveTestsVerified
                      ? 'bg-rose-600 text-white shadow-sm hover:bg-rose-700'
                      : 'cursor-not-allowed bg-slate-200 text-slate-400'
                  }`}
                >
                  <Radio className="h-4 w-4" />
                  <span>
                    Broadcast {selectedBloodComponent} SOS ({selectedBloodNode.distanceKm} km)
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
