import { useEffect, useMemo, useState } from 'react';
import { MOCK_PRESCRIPTIONS } from './data/mockPrescriptions';
import {
  BD_DRUG_CATALOG,
  CatalogDrugItem,
  evaluateDeterministicDDIs,
} from './data/bdDrugCatalog';
import {
  ConsentAuditEntry,
  DecodedMedicineLine,
  PrescriptionScenario,
  ScreenId,
} from './types';
import { HeaderShell } from './components/HeaderShell';
import { Screen1Scanner } from './components/Screen1Scanner';
import { Screen2ClinicalSafety } from './components/Screen2ClinicalSafety';
import { Screen3BanglaDosage } from './components/Screen3BanglaDosage';
import { Screen4EmergencyMesh } from './components/Screen4EmergencyMesh';
import { ComplianceInfoModal } from './components/ComplianceInfoModal';

function buildBanglaScript(lines: DecodedMedicineLine[]): string {
  if (lines.length === 0) {
    return 'আপনার প্রেসক্রিপশনে এখনো কোনো ওষুধ যোগ করা হয়নি।';
  }
  const parts = lines.map((l) => {
    const times: string[] = [];
    if (l.dosage.morning > 0) times.push(`সকালে ${l.dosage.morning}টি`);
    if (l.dosage.noon > 0) times.push(`দুপুরে ${l.dosage.noon}টি`);
    if (l.dosage.night > 0) times.push(`রাতে ${l.dosage.night}টি`);
    const schedule = times.length > 0 ? times.join(', ') : 'চিকিৎসকের পরামর্শ অনুযায়ী';
    return `${l.resolvedBrand} (${l.dosage.mealRuleBn}): ${schedule}, ${l.dosage.durationDays} দিন।`;
  });
  return `আসসালামু আলাইকুম। আপনার প্রেসক্রিপশন অনুযায়ী ডোজ নির্দেশনা: ${parts.join(' ')}`;
}

export function App() {
  const [activeScreen, setActiveScreen] = useState<ScreenId>('scanner');
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(MOCK_PRESCRIPTIONS[0].id);
  const [customModeActive, setCustomModeActive] = useState<boolean>(false);
  const [customLines, setCustomLines] = useState<DecodedMedicineLine[]>([
    {
      id: 'custom-1',
      lineNumber: 1,
      bbox: { top: 40, left: 10, width: 78, height: 11 },
      handwrittenHint: 'Tab. Clopid 75mg',
      rawTrOcrText: 'Tab. Clopid 75mg',
      resolvedBrand: 'Clopid 75mg',
      genericName: 'Clopidogrel Bisulfate',
      strength: '75 mg',
      manufacturer: 'Drug International Ltd.',
      unitMrpBdt: 12.0,
      quantityUnits: 30,
      confidence: 0.99,
      enginePath: 'TrOCR + MedEx Fuzzy',
      awareTier: 'Non-Antibiotic',
      isAntibiotic: false,
      localStockStatus: 'In Stock',
      localStockQty: 140,
      genericAlternative: BD_DRUG_CATALOG.find((d) => d.brand === 'Clopid 75mg')?.genericAlternative,
      dosage: BD_DRUG_CATALOG.find((d) => d.brand === 'Clopid 75mg')!.defaultDose,
    },
  ]);
  const [customHasRx, setCustomHasRx] = useState<boolean>(true);
  const [piiBlurEnabled, setPiiBlurEnabled] = useState<boolean>(true);
  const [yoloBoxesVisible, setYoloBoxesVisible] = useState<boolean>(true);
  const [pdpaConsentGranted, setPdpaConsentGranted] = useState<boolean>(false);
  const [offlineMode, setOfflineMode] = useState<boolean>(false);
  const [complianceModalOpen, setComplianceModalOpen] = useState<boolean>(false);

  const [candidatesByScenario, setCandidatesByScenario] = useState<
    Record<string, Record<string, string>>
  >({});
  const [switchedGenerics, setSwitchedGenerics] = useState<Record<string, boolean>>({
    'line-3': true,
    'line-4': true,
  });
  const [teleGpBookedByScenario, setTeleGpBookedByScenario] = useState<Record<string, boolean>>({});
  const [simulateNoRxMode, setSimulateNoRxMode] = useState<boolean>(false);
  const [meshInitialMedicine, setMeshInitialMedicine] = useState<string>('Mixtard 30/70');

  const [consentAudit, setConsentAudit] = useState<ConsentAuditEntry[]>([
    {
      id: 'init-1',
      timestamp: new Date().toTimeString().slice(0, 8) + ' BST',
      action: 'Counter session started (explicit non-pre-ticked consent ready)',
      pdpaClause: 'BD PDPA 2026 §5, §9, §13',
      piiBlurred: true,
      operator: 'Dispenser Counter #01',
    },
  ]);

  const baseScenario =
    MOCK_PRESCRIPTIONS.find((s) => s.id === selectedScenarioId) ?? MOCK_PRESCRIPTIONS[0];

  const activeScenarioKey = customModeActive ? 'custom-real-rx' : baseScenario.id;
  const scenarioCandidates = candidatesByScenario[activeScenarioKey] ?? {};

  const effectiveScenario: PrescriptionScenario = useMemo(() => {
    if (customModeActive) {
      const numberedLines = customLines.map((l, idx) => ({ ...l, lineNumber: idx + 1 }));
      const alerts = evaluateDeterministicDDIs(numberedLines.map((l) => l.genericName));
      return {
        id: 'custom-real-rx',
        label: 'Your Real Uploaded Prescription (Live Check)',
        badge: 'Live Rx',
        hasValidRx: customHasRx,
        scanLatencyMs: 0,
        hospitalName: 'Real Uploaded Prescription',
        doctorName: 'Header Protected On-Device',
        bmdcReg: customHasRx ? 'Rx Photo Verified' : 'No Rx Attached',
        patientName: 'Protected On-Device',
        patientPhone: 'Protected On-Device',
        patientAgeSex: 'Adult',
        rxDate: new Date().toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        diagnosisHint: 'Custom Counter Entry',
        lines: numberedLines,
        ddiAlerts: alerts,
        banglaAudioScript: buildBanglaScript(numberedLines),
      };
    }

    return {
      ...baseScenario,
      lines: baseScenario.lines.map((line) => {
        const chosenBrand = scenarioCandidates[line.id];
        if (!chosenBrand || !line.topCandidates) return line;
        const match = line.topCandidates.find((c) => c.brand === chosenBrand);
        if (!match) return line;
        return {
          ...line,
          resolvedBrand: match.brand,
          genericName: match.generic,
          manufacturer: match.manufacturer,
          unitMrpBdt: match.unitMrpBdt,
        };
      }),
    };
  }, [customModeActive, customLines, customHasRx, baseScenario, scenarioCandidates]);

  const pendingConfirmCount = effectiveScenario.lines.filter(
    (l) => l.confidence < 0.8 && !scenarioCandidates[l.id]
  ).length;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [activeScreen]);

  const logAudit = (action: string, blurred: boolean) => {
    const ts = new Date().toTimeString().slice(0, 8) + ' BST';
    setConsentAudit((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: ts,
        action,
        pdpaClause: 'BD PDPA 2026 §5, §9, §13',
        piiBlurred: blurred,
        operator: 'Dispenser Counter #01',
      },
      ...prev,
    ]);
  };

  const handleTogglePdpaConsent = (granted: boolean) => {
    setPdpaConsentGranted(granted);
    logAudit(
      granted ? 'Patient verbal consent GRANTED' : 'Patient verbal consent WITHDRAWN',
      piiBlurEnabled
    );
  };

  const handleTogglePiiBlur = () => {
    const next = !piiBlurEnabled;
    setPiiBlurEnabled(next);
    logAudit(next ? 'On-device PII Blur ENABLED' : 'On-device PII Blur DISABLED', next);
  };

  const handleSelectScenario = (id: string) => {
    setCustomModeActive(false);
    const target = MOCK_PRESCRIPTIONS.find((s) => s.id === id);
    setSelectedScenarioId(id);
    setSimulateNoRxMode(target ? !target.hasValidRx : false);
  };

  const handleActivateCustomRx = (hasPhoto: boolean) => {
    setCustomModeActive(true);
    setCustomHasRx(hasPhoto);
    setSimulateNoRxMode(!hasPhoto);
  };

  const handleAddCustomDrug = (item: CatalogDrugItem, morning: number, noon: number, night: number, days: number) => {
    const qty = Math.max(1, (morning + noon + night) * days);
    const newLine: DecodedMedicineLine = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      lineNumber: customLines.length + 1,
      bbox: { top: 40, left: 10, width: 78, height: 11 },
      handwrittenHint: `${item.brand} — ${morning}+${noon}+${night} (${days}d)`,
      rawTrOcrText: item.brand,
      resolvedBrand: item.brand,
      genericName: item.generic,
      strength: item.strength,
      manufacturer: item.manufacturer,
      unitMrpBdt: item.unitMrpBdt,
      quantityUnits: qty,
      confidence: 0.99,
      enginePath: 'TrOCR + MedEx Fuzzy',
      awareTier: item.awareTier,
      isAntibiotic: item.isAntibiotic,
      localStockStatus: item.localStockStatus,
      localStockQty: item.localStockQty,
      genericAlternative: item.genericAlternative,
      dosage: {
        ...item.defaultDose,
        morning,
        noon,
        night,
        durationDays: days,
      },
    };
    setCustomLines((prev) => [...prev, newLine]);
  };

  const handleRemoveCustomLine = (lineId: string) => {
    setCustomLines((prev) => prev.filter((l) => l.id !== lineId));
  };

  const handleConfirmCandidate = (lineId: string, brand: string) => {
    setCandidatesByScenario((prev) => ({
      ...prev,
      [activeScenarioKey]: {
        ...(prev[activeScenarioKey] ?? {}),
        [lineId]: brand,
      },
    }));
  };

  const handleToggleGenericSwitch = (lineId: string) => {
    setSwitchedGenerics((prev) => ({ ...prev, [lineId]: !prev[lineId] }));
  };

  const handleJumpToStockMesh = (medFilter?: string) => {
    if (medFilter) {
      setMeshInitialMedicine(medFilter);
    }
    setActiveScreen('mesh');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f5f7fa] text-slate-900">
      <HeaderShell
        activeScreen={activeScreen}
        onSelectScreen={setActiveScreen}
        offlineMode={offlineMode}
        onToggleOffline={() => setOfflineMode((v) => !v)}
        onOpenCompliance={() => setComplianceModalOpen(true)}
        pendingConfirmCount={pendingConfirmCount}
        ddiAlertCount={effectiveScenario.ddiAlerts.length}
      />

      <main className="mx-auto w-full max-w-[1540px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {offlineMode && (
          <div className="mb-5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-950">
            <strong>Offline Mode Active:</strong> Prescription safety checks, generic lookup, and Bangla dosage cards work locally. Live map tiles &amp; sync resume when online.
          </div>
        )}

        {activeScreen === 'scanner' && (
          <Screen1Scanner
            scenarios={MOCK_PRESCRIPTIONS}
            selectedScenario={effectiveScenario}
            customModeActive={customModeActive}
            onSelectScenario={handleSelectScenario}
            onActivateCustomRx={handleActivateCustomRx}
            onAddCustomDrug={handleAddCustomDrug}
            onRemoveCustomLine={handleRemoveCustomLine}
            piiBlurEnabled={piiBlurEnabled}
            onTogglePiiBlur={handleTogglePiiBlur}
            yoloBoxesVisible={yoloBoxesVisible}
            onToggleYoloBoxes={() => setYoloBoxesVisible((v) => !v)}
            pdpaConsentGranted={pdpaConsentGranted}
            onTogglePdpaConsent={handleTogglePdpaConsent}
            selectedCandidates={scenarioCandidates}
            onConfirmCandidate={handleConfirmCandidate}
            onProceedToSafety={() => setActiveScreen('safety')}
          />
        )}

        {activeScreen === 'safety' && (
          <Screen2ClinicalSafety
            scenario={effectiveScenario}
            switchedGenerics={switchedGenerics}
            onToggleGenericSwitch={handleToggleGenericSwitch}
            simulateNoRxMode={simulateNoRxMode}
            onToggleSimulateNoRx={setSimulateNoRxMode}
            teleGpBooked={!!teleGpBookedByScenario[activeScenarioKey]}
            onBookTeleGp={() =>
              setTeleGpBookedByScenario((prev) => ({ ...prev, [activeScenarioKey]: true }))
            }
            onProceedToDosage={() => setActiveScreen('dosage')}
            onJumpToStockMesh={handleJumpToStockMesh}
          />
        )}

        {activeScreen === 'dosage' && (
          <Screen3BanglaDosage
            scenario={effectiveScenario}
            switchedGenerics={switchedGenerics}
            onProceedToMesh={() => setActiveScreen('mesh')}
          />
        )}

        {activeScreen === 'mesh' && (
          <Screen4EmergencyMesh
            initialMedicineFilter={meshInitialMedicine}
            offlineMode={offlineMode}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white px-4 py-3.5 text-xs text-slate-500 sm:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-[1540px] flex-wrap items-center justify-between gap-2">
          <span>
            <strong className="text-slate-700">OushodhGuard Mesh</strong> • Team Nural Nexus (IUBAT)
          </span>
          <span>
            Clinical decision-support aid — licensed dispenser verification required before dispensing
          </span>
        </div>
      </footer>

      <ComplianceInfoModal
        isOpen={complianceModalOpen}
        onClose={() => setComplianceModalOpen(false)}
        consentAudit={consentAudit}
      />
    </div>
  );
}

export default App;
