import React, { useState } from 'react';
import {
  MapPin,
  Droplets,
  Clock,
  CheckCircle2,
  PackageCheck,
  Navigation,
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

export const Screen4EmergencyMesh: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'stock' | 'blood'>('stock');
  const [selectedMedicine, setSelectedMedicine] = useState<string>('Mixtard 30/70');
  const [radiusKm, setRadiusKm] = useState<number>(3.0);
  const [selectedPharmacy, setSelectedPharmacy] = useState<PharmacyStockNode>(MOCK_PHARMACIES[1]);
  const [reservedIds, setReservedIds] = useState<Record<string, { token: string; qty: number }>>({});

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

  const matchingPharmacies = MOCK_PHARMACIES.filter((ph) => {
    const item = ph.inventory[selectedMedicine];
    const reserved = reservedIds[`${ph.id}:${selectedMedicine}`]?.qty ?? 0;
    const effectiveQty = (item?.qty ?? 0) - reserved;
    return ph.id !== 'ph-current' && ph.distanceKm <= radiusKm && effectiveQty > 0;
  }).sort((a, b) => a.distanceKm - b.distanceKm);

  const matchingBloodBanks = MOCK_BLOOD_BANKS.filter(
    (bb) => (bb.availableComponents[selectedBloodComponent] ?? 0) > 0
  ).sort((a, b) => a.distanceKm - b.distanceKm);

  const allFiveTestsVerified = SAFE_BLOOD_5_TESTS.every((t) => checkedScreeningTests[t.id]);

  const handleReserve30Min = (ph: PharmacyStockNode) => {
    const key = `${ph.id}:${selectedMedicine}`;
    if (reservedIds[key]) return;
    const token = `OGM-${Math.floor(1000 + Math.random() * 8999)}`;
    setReservedIds((prev) => ({
      ...prev,
      [key]: { token, qty: 1 },
    }));
  };

  return (
    <div className="space-y-5">
      {/* Sub-tab Switcher (Sec 2.2 Exact Fit) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-teal-700">
            AETHERMIND Sec 2.2 Exact Fit • Simulated PostGIS Spatial Mesh
          </span>
          <h2 className="text-base font-extrabold text-slate-900">
            Hyperlocal Emergency Medicine Stock (2–5 km) &amp; Urgent Blood SOS Router
          </h2>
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
            <span>Live Pharmacy Stock Mesh</span>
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
            <span>Urgent Blood SOS Bridge</span>
          </button>
        </div>
      </div>

      {activeTab === 'stock' ? (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Interactive Spatial Map + Filter Controls */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-7">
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

            {/* Interactive Dhaka Neighborhood Mesh Map */}
            <div className="relative h-[340px] w-full overflow-hidden rounded-xl border border-slate-200 bg-[#edf5f3]">
              {/* Stylized Dhaka Street & Lake Grid SVG */}
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" preserveAspectRatio="none">
                <defs>
                  <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                    <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#cbd5e1" strokeWidth="0.25" />
                  </pattern>
                </defs>
                <rect width="100" height="100" fill="url(#grid)" />
                {/* Hatirjheel / Gulshan Lake water accent */}
                <path
                  d="M 10 85 Q 35 65 55 58 T 90 25"
                  fill="none"
                  stroke="#99f6e4"
                  strokeWidth="4.5"
                  opacity="0.7"
                />
                {/* Major Dhaka Roads (Badda Link / Progoti Sarani) */}
                <path d="M 48 0 L 54 100" stroke="#ffffff" strokeWidth="2.4" />
                <path d="M 0 48 L 100 32" stroke="#ffffff" strokeWidth="1.8" />
                <path d="M 18 15 L 82 82" stroke="#ffffff" strokeWidth="1.3" strokeDasharray="2 1" />
                {/* Search Radius Circle */}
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

              {/* Area Labels */}
              <span className="absolute left-3 top-2 rounded bg-white/85 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                Dhaka PostGIS Radius ({radiusKm.toFixed(1)} km) • Merul Badda → Gulshan → Rampura
              </span>

              {/* Origin Pharmacy (Your Counter) */}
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
                    Al-Madina (Stockout)
                  </span>
                </div>
              </div>

              {/* Nearby Participating Pharmacies */}
              {MOCK_PHARMACIES.filter((p) => p.id !== 'ph-current').map((ph) => {
                const item = ph.inventory[selectedMedicine];
                const reservedQty = reservedIds[`${ph.id}:${selectedMedicine}`]?.qty ?? 0;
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
                      className={`flex items-center gap-1 rounded-full border-2 border-white px-2 py-1 text-[10px] font-extrabold shadow-md ${
                        qty > 0
                          ? isSelected
                            ? 'bg-emerald-700 text-white ring-2 ring-emerald-400'
                            : 'bg-teal-600 text-white'
                          : 'bg-slate-400 text-white'
                      }`}
                    >
                      <span>{qty > 0 ? `${qty} left` : '0'}</span>
                      <span className="font-mono text-[9px] opacity-90">{ph.distanceKm}km</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span>
                Showing <strong>{matchingPharmacies.length} verified pharmacies</strong> with live{' '}
                <strong>{selectedMedicine}</strong> within {radiusKm.toFixed(1)} km.
              </span>
              <span className="font-mono text-[11px] font-semibold text-teal-700">
                4% Hyperlocal Emergency Commission Model
              </span>
            </div>
          </div>

          {/* Right List + 30-Min Reserve Card */}
          <div className="space-y-3 lg:col-span-5">
            {matchingPharmacies.length === 0 ? (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-xs text-amber-900">
                No pharmacies hold <strong>{selectedMedicine}</strong> within {radiusKm} km. Expand radius to 5.0 km above.
              </div>
            ) : (
              matchingPharmacies.map((ph) => {
                const item = ph.inventory[selectedMedicine];
                const resKey = `${ph.id}:${selectedMedicine}`;
                const reserved = reservedIds[resKey];
                const remainingQty = (item?.qty ?? 0) - (reserved?.qty ?? 0);
                const feeBdt = Math.round((item?.priceBdt ?? 0) * 0.04);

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
                            <span className="rounded bg-teal-50 px-1.5 py-0.5 font-mono text-[9px] font-bold text-teal-800 ring-1 ring-teal-200">
                              DGDA Model
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {ph.area} • {ph.openHours} • {ph.dgdaLicense}
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <span className="whitespace-nowrap font-mono text-xs font-extrabold text-teal-700">
                          {ph.distanceKm} km
                        </span>
                        <p className="whitespace-nowrap font-mono text-[10px] text-slate-500">~{ph.etaMinutes} min</p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs">
                      <div>
                        <span className="font-bold text-slate-800">{item.brand}</span>
                        <span className="ml-2 font-mono font-bold text-emerald-700">
                          {remainingQty} {item.unit} live
                        </span>
                        <span className="ml-2 font-mono text-slate-500">৳{item.priceBdt}</span>
                      </div>

                      {reserved ? (
                        <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 font-mono text-[11px] font-bold text-white">
                          <PackageCheck className="h-3.5 w-3.5" />
                          30m Hold #{reserved.token}
                        </span>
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
                          30-Min Reserve &amp; Runner
                        </button>
                      )}
                    </div>

                    {item.shortExpiryAlert && (
                      <p className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1 font-mono text-[10px] font-semibold text-amber-900">
                        Short-Expiry Redistribution: {item.shortExpiryAlert}
                      </p>
                    )}

                    {reserved && (
                      <p className="mt-2 flex items-center justify-between text-[11px] text-emerald-800">
                        <span className="font-semibold">
                          Runner dispatched via {ph.phoneMask} • 30:00 countdown active
                        </span>
                        <span className="font-mono">4% mesh fee: ৳{feeBdt}</span>
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
        /* Urgent Blood SOS Bridge Tab */
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Urgent Blood &amp; Platelet SOS Broadcaster (402 Blood Centers Model)
                </h3>
                <p className="text-xs text-slate-500">
                  Addressing Bangladesh&apos;s 41% district blood bank shortage &amp; 31% voluntary donor gap
                </p>
              </div>
              <span className="rounded-full bg-rose-100 px-2.5 py-0.5 font-mono text-[10px] font-bold text-rose-800">
                Voluntary / Non-Remunerated
              </span>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700">
                Required Blood Group &amp; Component:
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

            {/* Matching Blood Banks & Voluntary Donor Nodes */}
            <div className="space-y-2.5">
              {matchingBloodBanks.map((bb) => {
                const units = bb.availableComponents[selectedBloodComponent] ?? 0;
                const active = selectedBloodNode.id === bb.id;
                return (
                  <div
                    key={bb.id}
                    onClick={() => setSelectedBloodNode(bb)}
                    className={`cursor-pointer rounded-xl border p-3.5 transition ${
                      active
                        ? 'border-rose-500 bg-rose-50/60 ring-2 ring-rose-400/20'
                        : 'border-slate-200 bg-slate-50/50 hover:border-rose-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-extrabold text-slate-900">{bb.name}</span>
                          <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[9px] font-bold text-slate-600 ring-1 ring-slate-200">
                            {bb.type}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {bb.area} • {bb.lastScreenedAt}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="rounded-md bg-rose-600 px-2 py-0.5 font-mono text-xs font-extrabold text-white">
                          {units} Units
                        </span>
                        <p className="mt-1 font-mono text-[10px] text-slate-500">
                          {bb.distanceKm} km • ~{bb.responseEtaMin}m
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Safe Blood Transfusion Act 2002 Mandatory 5-Test Checklist */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-5">
            <div>
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <ShieldCheck className="h-5 w-5 text-emerald-700" />
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Safe Blood Transfusion Act, 2002 Gate
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Mandatory 5-Test TTI Screening Checklist before dispatch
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
                          onChange={(e) =>
                            setCheckedScreeningTests((prev) => ({
                              ...prev,
                              [test.id]: e.target.checked,
                            }))
                          }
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
                        {checked ? 'NEGATIVE / VERIFIED' : 'REQUIRED'}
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
                  <span>All 5 statutory TTI tests must be verified under Safe Blood Transfusion Act, 2002.</span>
                </div>
              )}

              {sosBroadcasted ? (
                <div className="rounded-xl border border-emerald-400 bg-emerald-50 p-3.5 text-xs text-emerald-950">
                  <div className="flex items-center gap-2 font-extrabold">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                    <span>Urgent Blood SOS Broadcast Active (#SOS-BD-3092)</span>
                  </div>
                  <p className="mt-1 text-emerald-800">
                    Routed <strong>{selectedBloodComponent}</strong> request to{' '}
                    <strong>{selectedBloodNode.name}</strong> ({selectedBloodNode.distanceKm} km, ETA ~
                    {selectedBloodNode.responseEtaMin} min) with verified 5-test TTI certificate.
                  </p>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!allFiveTestsVerified}
                  onClick={() => setSosBroadcasted(true)}
                  className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-extrabold transition ${
                    allFiveTestsVerified
                      ? 'bg-rose-600 text-white shadow-md shadow-rose-600/20 hover:bg-rose-700'
                      : 'cursor-not-allowed bg-slate-200 text-slate-400'
                  }`}
                >
                  <Radio className="h-4 w-4" />
                  <span>
                    Broadcast Urgent {selectedBloodComponent} SOS ({selectedBloodNode.distanceKm} km)
                  </span>
                </button>
              )}

              <p className="flex items-center justify-center gap-1 text-[10px] text-slate-500">
                <Navigation className="h-3 w-3" />
                Zero commercial blood brokerage — 100% compliant voluntary routing.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
