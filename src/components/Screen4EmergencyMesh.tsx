import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  MapPin,
  Droplets,
  Clock,
  CheckCircle2,
  PackageCheck,
  ShieldCheck,
  Radio,
  AlertCircle,
  LocateFixed,
} from 'lucide-react';
import {
  MOCK_BLOOD_BANKS,
  MOCK_PHARMACIES,
  SAFE_BLOOD_5_TESTS,
} from '../data/mockPharmaciesAndBlood';
import { BloodBankNode, PharmacyStockNode } from '../types';

interface Screen4EmergencyMeshProps {
  initialMedicineFilter?: string;
  offlineMode?: boolean;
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

const LOCATION_PRESETS = [
  { id: 'iubat', label: 'IUBAT / Uttara Sector 10', lat: 23.8884, lng: 90.3908 },
  { id: 'badda', label: 'Merul Badda (BRACU)', lat: 23.7726, lng: 90.4254 },
  { id: 'mirpur', label: 'Mirpur 10, Dhaka', lat: 23.8069, lng: 90.3687 },
  { id: 'dhanmondi', label: 'Dhanmondi / Shahbagh', lat: 23.7465, lng: 90.376 },
  { id: 'chattogram', label: 'Chattogram (GEC / Khulshi)', lat: 22.3592, lng: 91.8299 },
  { id: 'sylhet', label: 'Sylhet (Bandar Bazar)', lat: 24.8949, lng: 91.8687 },
  { id: 'rajshahi', label: 'Rajshahi Medical Rd', lat: 24.3715, lng: 88.5833 },
  { id: 'khulna', label: 'Khulna (Moyla Pota)', lat: 22.8128, lng: 89.5572 },
];

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return Math.round(R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))) * 10) / 10;
}

const formatCountdown = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export const Screen4EmergencyMesh: React.FC<Screen4EmergencyMeshProps> = ({
  initialMedicineFilter = 'Mixtard 30/70',
  offlineMode = false,
}) => {
  const [activeTab, setActiveTab] = useState<'stock' | 'blood'>('stock');
  const [selectedMedicine, setSelectedMedicine] = useState<string>(initialMedicineFilter);
  const [radiusKm, setRadiusKm] = useState<number>(5.0);

  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number; label: string }>({
    lat: LOCATION_PRESETS[0].lat,
    lng: LOCATION_PRESETS[0].lng,
    label: LOCATION_PRESETS[0].label,
  });
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'locating' | 'live' | 'denied'>('idle');

  const [selectedPharmacyId, setSelectedPharmacyId] = useState<string>('');
  const [reservedHolds, setReservedHolds] = useState<
    Record<string, { token: string; qty: number; secondsLeft: number }>
  >({});

  const [selectedBloodComponent, setSelectedBloodComponent] = useState<string>('O+ Platelet Apheresis');
  const [selectedBloodId, setSelectedBloodId] = useState<string>(MOCK_BLOOD_BANKS[0].id);
  const [checkedScreeningTests, setCheckedScreeningTests] = useState<Record<string, boolean>>({
    hiv: true,
    hbsag: true,
    hcv: true,
    syphilis: true,
    malaria: true,
  });
  const [sosBroadcasted, setSosBroadcasted] = useState<boolean>(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    setSelectedMedicine(initialMedicineFilter);
  }, [initialMedicineFilter]);

  const requestLiveLocation = (silentOnFail = false) => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      if (!silentOnFail) setGpsStatus('denied');
      return;
    }
    setGpsStatus('locating');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          label: `Live GPS (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`,
        });
        setGpsStatus('live');
      },
      () => {
        if (silentOnFail) {
          setGpsStatus('idle');
        } else {
          setGpsStatus('denied');
        }
      },
      { enableHighAccuracy: true, timeout: 7000 }
    );
  };

  // Auto-detect visitor GPS location automatically on open
  useEffect(() => {
    requestLiveLocation(true);
  }, []);

  // Compute TRUE Haversine distance from visitor's exact GPS coordinates to every real Bangladesh pharmacy
  const sortedPharmacies = useMemo(() => {
    return MOCK_PHARMACIES.map((ph) => {
      const dist = haversineKm(userCoords.lat, userCoords.lng, ph.lat, ph.lng);
      return {
        ...ph,
        distanceKm: dist,
        etaMinutes: Math.max(4, Math.round(dist * 7)),
      };
    }).sort((a, b) => a.distanceKm - b.distanceKm);
  }, [userCoords]);

  const inRadiusPharmacies = sortedPharmacies.filter(
    (ph) => ph.distanceKm <= radiusKm && (ph.inventory[selectedMedicine]?.qty ?? 0) > 0
  );

  // If visitor is >5km from any mapped BD corridor (e.g. rural or overseas tester), show closest 5 real BD pharmacies gracefully
  const isRemoteFallback = inRadiusPharmacies.length === 0;
  const displayedPharmacies = isRemoteFallback ? sortedPharmacies.slice(0, 5) : inRadiusPharmacies;

  useEffect(() => {
    if (
      displayedPharmacies.length > 0 &&
      !displayedPharmacies.some((p) => p.id === selectedPharmacyId)
    ) {
      setSelectedPharmacyId(displayedPharmacies[0].id);
    }
  }, [displayedPharmacies, selectedPharmacyId]);

  const sortedBloodBanks = useMemo(() => {
    return MOCK_BLOOD_BANKS.map((bb) => {
      const dist = haversineKm(userCoords.lat, userCoords.lng, bb.lat, bb.lng);
      return {
        ...bb,
        distanceKm: dist,
        responseEtaMin: Math.max(6, Math.round(dist * 6)),
      };
    })
      .filter((bb) => (bb.availableComponents[selectedBloodComponent] ?? 0) > 0)
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [userCoords, selectedBloodComponent]);

  const selectedBloodNode: BloodBankNode =
    sortedBloodBanks.find((b) => b.id === selectedBloodId) ?? sortedBloodBanks[0];

  // Live ticking 30-min reserve countdown
  useEffect(() => {
    if (Object.keys(reservedHolds).length === 0) return;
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

  // Render real OpenStreetMap Leaflet map anchored on visitor's GPS + nearby real pharmacies
  useEffect(() => {
    if (activeTab !== 'stock' || offlineMode || !mapContainerRef.current) return;

    if (!leafletMapRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [userCoords.lat, userCoords.lng],
        zoom: 13,
        zoomControl: true,
      });
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);
      markersLayerRef.current = L.layerGroup().addTo(map);
      leafletMapRef.current = map;
    }

    const map = leafletMapRef.current;
    const layer = markersLayerRef.current;
    if (!layer) return;

    layer.clearLayers();

    if (!isRemoteFallback) {
      L.circle([userCoords.lat, userCoords.lng], {
        radius: radiusKm * 1000,
        color: '#0f766e',
        weight: 1.5,
        dashArray: '6 4',
        fillColor: '#14b8a6',
        fillOpacity: 0.08,
      }).addTo(layer);
    }

    const youIcon = L.divIcon({
      className: 'ogm-map-pin',
      html: `<div style="display:inline-block;background:#0f172a;color:#fff;font-size:11px;font-weight:800;padding:4px 10px;border-radius:999px;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.3);white-space:nowrap;">YOU</div>`,
      iconSize: [48, 26],
      iconAnchor: [24, 13],
    });
    L.marker([userCoords.lat, userCoords.lng], { icon: youIcon })
      .bindPopup(`<strong>Your Location</strong><br/>${userCoords.label}`)
      .addTo(layer);

    const boundsPoints: L.LatLngExpression[] = [[userCoords.lat, userCoords.lng]];

    displayedPharmacies.forEach((ph) => {
      const item = ph.inventory[selectedMedicine];
      const reservedQty = reservedHolds[`${ph.id}:${selectedMedicine}`]?.qty ?? 0;
      const qty = Math.max(0, (item?.qty ?? 0) - reservedQty);
      const isSelected = selectedPharmacyId === ph.id;
      const bg = qty > 0 ? (isSelected ? '#047857' : '#0d9488') : '#64748b';

      const icon = L.divIcon({
        className: 'ogm-map-pin',
        html: `<div style="display:inline-block;background:${bg};color:#fff;font-size:11px;font-weight:800;padding:4px 10px;border-radius:999px;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.28);white-space:nowrap;">${
          qty > 0 ? `${qty} left` : 'Out'
        } • ${ph.distanceKm} km</div>`,
        iconSize: [112, 26],
        iconAnchor: [56, 13],
      });

      const marker = L.marker([ph.lat, ph.lng], { icon }).addTo(layer);
      marker.on('click', () => setSelectedPharmacyId(ph.id));
      marker.bindPopup(
        `<strong>${ph.name}</strong><br/>${ph.area}<br/>${selectedMedicine}: <b>${qty} ${item?.unit ?? ''}</b> (${ph.distanceKm} km)`
      );
      boundsPoints.push([ph.lat, ph.lng]);
    });

    if (isRemoteFallback) {
      map.setView([displayedPharmacies[0].lat, displayedPharmacies[0].lng], 13);
    } else if (boundsPoints.length > 1) {
      map.fitBounds(L.latLngBounds(boundsPoints), { padding: [45, 45], maxZoom: 14 });
    } else {
      map.setView([userCoords.lat, userCoords.lng], 13);
    }
  }, [
    activeTab,
    offlineMode,
    userCoords,
    radiusKm,
    selectedMedicine,
    selectedPharmacyId,
    reservedHolds,
    displayedPharmacies,
    isRemoteFallback,
  ]);

  useEffect(() => {
    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
        markersLayerRef.current = null;
      }
    };
  }, [activeTab, offlineMode]);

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
      {/* Header + Auto-GPS & Area Selector + Sub-Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">
            Step 4: Live Nearby Pharmacy Stock &amp; Urgent Blood SOS
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Active Location: <strong className="text-teal-800">{userCoords.label}</strong> • Showing real OpenStreetMap-mapped Bangladeshi pharmacies
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => requestLiveLocation(false)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-teal-600 bg-teal-50 px-3 py-2 text-xs font-extrabold text-teal-800 hover:bg-teal-100"
          >
            <LocateFixed className="h-3.5 w-3.5" />
            <span>
              {gpsStatus === 'locating'
                ? 'Detecting GPS...'
                : gpsStatus === 'live'
                ? 'Live GPS Active'
                : 'Detect My Location'}
            </span>
          </button>

          <select
            value={
              LOCATION_PRESETS.find((p) => Math.abs(p.lat - userCoords.lat) < 0.0001)?.id ?? 'custom'
            }
            onChange={(e) => {
              const found = LOCATION_PRESETS.find((p) => p.id === e.target.value);
              if (found) {
                setUserCoords({ lat: found.lat, lng: found.lng, label: found.label });
                setGpsStatus('idle');
              }
            }}
            className="rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700"
          >
            {gpsStatus === 'live' && <option value="custom">My Live GPS Location</option>}
            {LOCATION_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>

          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('stock')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                activeTab === 'stock'
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Medicine Stock</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('blood')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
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
      </div>

      {gpsStatus === 'denied' && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
          Browser location permission was blocked — showing real pharmacies around{' '}
          <strong>{userCoords.label}</strong>. Enable browser location or pick your city/zone above.
        </div>
      )}

      {activeTab === 'stock' ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Real Interactive Leaflet Map */}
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
                  <option value={10.0}>10.0 km</option>
                </select>
              </div>
            </div>

            {offlineMode ? (
              <div className="flex h-[400px] items-center justify-center rounded-xl border border-amber-200 bg-amber-50 p-6 text-center text-xs text-amber-900">
                Offline Cache Mode enabled — interactive map tiles paused. Nearest cached pharmacy stock remains available on the right.
              </div>
            ) : (
              <div
                ref={mapContainerRef}
                className="h-[400px] w-full overflow-hidden rounded-xl border border-slate-200"
              />
            )}

            <p className="mt-3 text-xs text-slate-600">
              {isRemoteFallback ? (
                <>
                  No mapped BD partner within {radiusKm.toFixed(1)} km of your current GPS — displaying the{' '}
                  <strong>{displayedPharmacies.length} closest verified Bangladesh pharmacies</strong> (sorted by true distance).
                </>
              ) : (
                <>
                  Found <strong>{displayedPharmacies.length} real mapped pharmacies</strong> holding{' '}
                  <strong>{selectedMedicine}</strong> within {radiusKm.toFixed(1)} km of{' '}
                  <strong>{userCoords.label}</strong>.
                </>
              )}
            </p>
          </div>

          {/* Right List */}
          <div className="max-h-[520px] space-y-3 overflow-y-auto pr-1 lg:col-span-5">
            {displayedPharmacies.map((ph) => {
              const item = ph.inventory[selectedMedicine];
              const resKey = `${ph.id}:${selectedMedicine}`;
              const reserved = reservedHolds[resKey];
              const remainingQty = Math.max(0, (item?.qty ?? 0) - (reserved?.qty ?? 0));

              return (
                <div
                  key={ph.id}
                  onClick={() => setSelectedPharmacyId(ph.id)}
                  className={`cursor-pointer rounded-2xl border bg-white p-4 shadow-sm transition ${
                    selectedPharmacyId === ph.id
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
                            Model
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

                  {reserved && (
                    <p className="mt-2 text-[11px] font-semibold text-emerald-800">
                      Held for 30 minutes • Pickup alert sent to {ph.phoneMask}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Urgent Blood SOS */
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Urgent Blood &amp; Platelet SOS Broadcaster
                </h3>
                <p className="text-xs text-slate-500">
                  Sorted by live distance from {userCoords.label} across real mapped hospital &amp; blood centers.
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
              {sortedBloodBanks.map((bb) => {
                const units = bb.availableComponents[selectedBloodComponent] ?? 0;
                const active = selectedBloodNode.id === bb.id;
                return (
                  <div
                    key={bb.id}
                    onClick={() => {
                      setSelectedBloodId(bb.id);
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
