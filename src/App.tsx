import { useEffect, useMemo, useState } from 'react';
import { MOCK_PRESCRIPTIONS } from './data/mockPrescriptions';
import { ConsentAuditEntry, PrescriptionScenario, ScreenId } from './types';
import { HeaderShell } from './components/HeaderShell';
import { Screen1Scanner } from './components/Screen1Scanner';
import { Screen2ClinicalSafety } from './components/Screen2ClinicalSafety';
import { Screen3BanglaDosage } from './components/Screen3BanglaDosage';
import { Screen4EmergencyMesh } from './components/Screen4EmergencyMesh';
import { ComplianceInfoModal } from './components/ComplianceInfoModal';

export function App() {
  const [activeScreen, setActiveScreen] = useState<ScreenId>('scanner');
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(MOCK_PRESCRIPTIONS[0].id);
  const [piiBlurEnabled, setPiiBlurEnabled] = useState<boolean>(true);
  const [yoloBoxesVisible, setYoloBoxesVisible] = useState<boolean>(true);
  const [pdpaConsentGranted, setPdpaConsentGranted] = useState<boolean>(false);
  const [offlineMode, setOfflineMode] = useState<boolean>(false);
  const [complianceModalOpen, setComplianceModalOpen] = useState<boolean>(false);

  // Scoped per scenario so candidate confirmations stay clean & accurate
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

  const scenarioCandidates = candidatesByScenario[baseScenario.id] ?? {};

  // Apply any dispenser-confirmed Top-3 candidate override cleanly across Screens 1, 2, and 3
  const effectiveScenario: PrescriptionScenario = useMemo(() => {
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
  }, [baseScenario, scenarioCandidates]);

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
    const target = MOCK_PRESCRIPTIONS.find((s) => s.id === id);
    setSelectedScenarioId(id);
    setSimulateNoRxMode(target ? !target.hasValidRx : false);
  };

  const handleConfirmCandidate = (lineId: string, brand: string) => {
    setCandidatesByScenario((prev) => ({
      ...prev,
      [baseScenario.id]: {
        ...(prev[baseScenario.id] ?? {}),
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

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        {offlineMode && (
          <div className="mb-5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-950">
            <strong>Offline Cache Mode Active:</strong> Prescription safety checks, generic lookup, and Bangla dosage cards remain available offline. Live inter-pharmacy stock sync resumes once online.
          </div>
        )}

        {activeScreen === 'scanner' && (
          <Screen1Scanner
            scenarios={MOCK_PRESCRIPTIONS}
            selectedScenario={effectiveScenario}
            onSelectScenario={handleSelectScenario}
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
            teleGpBooked={!!teleGpBookedByScenario[baseScenario.id]}
            onBookTeleGp={() =>
              setTeleGpBookedByScenario((prev) => ({ ...prev, [baseScenario.id]: true }))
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
          <Screen4EmergencyMesh initialMedicineFilter={meshInitialMedicine} />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white px-4 py-3.5 text-xs text-slate-500 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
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
