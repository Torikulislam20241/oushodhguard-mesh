import { useEffect, useState } from 'react';
import { MOCK_PRESCRIPTIONS } from './data/mockPrescriptions';
import { ConsentAuditEntry, ScreenId } from './types';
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
  const [pdpaConsentGranted, setPdpaConsentGranted] = useState<boolean>(true);
  const [offlineMode, setOfflineMode] = useState<boolean>(false);
  const [complianceModalOpen, setComplianceModalOpen] = useState<boolean>(false);

  const [selectedCandidates, setSelectedCandidates] = useState<Record<string, string>>({});
  const [switchedGenerics, setSwitchedGenerics] = useState<Record<string, boolean>>({
    'line-3': true,
    'line-4': true,
  });
  const [teleGpBooked, setTeleGpBooked] = useState<boolean>(false);
  const [consentAudit, setConsentAudit] = useState<ConsentAuditEntry[]>([
    {
      id: 'init-1',
      timestamp: '22:40:12 BST',
      action: 'Session initialized (non-pre-ticked consent verification active)',
      pdpaClause: 'PDPA 2026 §5, §9, §13',
      piiBlurred: true,
      operator: 'Counter #01 (Al-Madina Pharmacy)',
    },
  ]);

  const currentScenario =
    MOCK_PRESCRIPTIONS.find((s) => s.id === selectedScenarioId) ?? MOCK_PRESCRIPTIONS[0];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [activeScreen]);

  const pendingConfirmCount = currentScenario.lines.filter(
    (l) => l.confidence < 0.8 && !selectedCandidates[l.id]
  ).length;

  const logAudit = (action: string, blurred: boolean) => {
    const now = new Date();
    const ts = now.toTimeString().slice(0, 8) + ' BST';
    setConsentAudit((prev) => [
      {
        id: `${Date.now()}`,
        timestamp: ts,
        action,
        pdpaClause: 'PDPA 2026 §5, §9, §13',
        piiBlurred: blurred,
        operator: 'Counter #01 (Al-Madina Pharmacy)',
      },
      ...prev,
    ]);
  };

  const handleTogglePdpaConsent = (granted: boolean) => {
    setPdpaConsentGranted(granted);
    logAudit(
      granted ? 'Patient verbal consent GRANTED for Rx scan' : 'Patient consent WITHDRAWN',
      piiBlurEnabled
    );
  };

  const handleTogglePiiBlur = () => {
    const next = !piiBlurEnabled;
    setPiiBlurEnabled(next);
    logAudit(next ? 'On-device PII Blur ENABLED' : 'On-device PII Blur DISABLED (Preview)', next);
  };

  const handleSelectScenario = (id: string) => {
    setSelectedScenarioId(id);
    setTeleGpBooked(false);
  };

  const handleConfirmCandidate = (lineId: string, brand: string) => {
    setSelectedCandidates((prev) => ({ ...prev, [lineId]: brand }));
  };

  const handleToggleGenericSwitch = (lineId: string) => {
    setSwitchedGenerics((prev) => ({ ...prev, [lineId]: !prev[lineId] }));
  };

  return (
    <div className="min-h-screen bg-[#f4f7f9] text-slate-900">
      <HeaderShell
        activeScreen={activeScreen}
        onSelectScreen={setActiveScreen}
        offlineMode={offlineMode}
        onToggleOffline={() => setOfflineMode((v) => !v)}
        onOpenCompliance={() => setComplianceModalOpen(true)}
        pendingConfirmCount={pendingConfirmCount}
        ddiAlertCount={currentScenario.ddiAlerts.length}
      />

      <main className="mx-auto max-w-7xl px-4 py-6">
        {offlineMode && (
          <div className="mb-4 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-950">
            <strong>Offline PWA Cache Mode Active:</strong> Local TrOCR, MedEx fuzzy matching, DDInter 2.0 DDI checks, and WHO AWaRe 2025 continue with zero crash; live spatial mesh sync pauses until connectivity resumes.
          </div>
        )}

        {activeScreen === 'scanner' && (
          <Screen1Scanner
            scenarios={MOCK_PRESCRIPTIONS}
            selectedScenario={currentScenario}
            onSelectScenario={handleSelectScenario}
            piiBlurEnabled={piiBlurEnabled}
            onTogglePiiBlur={handleTogglePiiBlur}
            yoloBoxesVisible={yoloBoxesVisible}
            onToggleYoloBoxes={() => setYoloBoxesVisible((v) => !v)}
            pdpaConsentGranted={pdpaConsentGranted}
            onTogglePdpaConsent={handleTogglePdpaConsent}
            selectedCandidates={selectedCandidates}
            onConfirmCandidate={handleConfirmCandidate}
            onProceedToSafety={() => setActiveScreen('safety')}
          />
        )}

        {activeScreen === 'safety' && (
          <Screen2ClinicalSafety
            scenario={currentScenario}
            switchedGenerics={switchedGenerics}
            onToggleGenericSwitch={handleToggleGenericSwitch}
            teleGpBooked={teleGpBooked}
            onBookTeleGp={() => setTeleGpBooked(true)}
            onProceedToDosage={() => setActiveScreen('dosage')}
            onJumpToStockMesh={() => setActiveScreen('mesh')}
          />
        )}

        {activeScreen === 'dosage' && (
          <Screen3BanglaDosage
            scenario={currentScenario}
            switchedGenerics={switchedGenerics}
            onProceedToMesh={() => setActiveScreen('mesh')}
          />
        )}

        {activeScreen === 'mesh' && <Screen4EmergencyMesh />}
      </main>

      <footer className="mt-8 border-t border-slate-200 bg-white px-4 py-4 text-xs text-slate-500">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
          <p>
            <strong>OushodhGuard Mesh</strong> • Team <strong>Nural Nexus</strong> (AM26-0145) • IUBAT CSE • AETHERMIND 2026 Medical &amp; Healthcare (Sec 2.2) • UN SDG 3.8 &amp; 3.d
          </p>
          <p className="font-mono text-[11px]">
            MIT License • Round 1 Static UI Mockup (Local JSON Only) • Not a Certified Medical Device
          </p>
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
