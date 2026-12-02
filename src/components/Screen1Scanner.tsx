import React, { useRef, useState } from 'react';
import {
  Camera,
  Eye,
  EyeOff,
  ShieldCheck,
  ScanLine,
  Upload,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Lock,
  Sparkles,
  FileWarning,
} from 'lucide-react';
import { PrescriptionScenario } from '../types';

interface Screen1ScannerProps {
  scenarios: PrescriptionScenario[];
  selectedScenario: PrescriptionScenario;
  onSelectScenario: (id: string) => void;
  piiBlurEnabled: boolean;
  onTogglePiiBlur: () => void;
  yoloBoxesVisible: boolean;
  onToggleYoloBoxes: () => void;
  pdpaConsentGranted: boolean;
  onTogglePdpaConsent: (granted: boolean) => void;
  selectedCandidates: Record<string, string>;
  onConfirmCandidate: (lineId: string, brand: string) => void;
  onProceedToSafety: () => void;
}

export const Screen1Scanner: React.FC<Screen1ScannerProps> = ({
  scenarios,
  selectedScenario,
  onSelectScenario,
  piiBlurEnabled,
  onTogglePiiBlur,
  yoloBoxesVisible,
  onToggleYoloBoxes,
  pdpaConsentGranted,
  onTogglePdpaConsent,
  selectedCandidates,
  onConfirmCandidate,
  onProceedToSafety,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(null);
  const [isScanningAnim, setIsScanningAnim] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedPreviewUrl(reader.result);
        setIsScanningAnim(true);
        setTimeout(() => setIsScanningAnim(false), 900);
      }
    };
    reader.readAsDataURL(file);
  };

  const triggerSampleRescan = (id: string) => {
    setUploadedPreviewUrl(null);
    onSelectScenario(id);
    setIsScanningAnim(true);
    setTimeout(() => setIsScanningAnim(false), 650);
  };

  const lowConfidenceLines = selectedScenario.lines.filter((l) => l.confidence < 0.8);
  const unresolvedGateCount = lowConfidenceLines.filter((l) => !selectedCandidates[l.id]).length;

  return (
    <div className="space-y-5">
      {/* Scenario Selector + PDPA Header Strip */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-teal-700">
                Stage 1 &amp; 2 • Edge Privacy + Hybrid OCR
              </span>
              <h2 className="text-base font-extrabold text-slate-900">
                Select Sample Bangladeshi Prescription or Capture Counter Image
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-teal-600 bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-800 transition hover:bg-teal-100"
              >
                <Upload className="h-3.5 w-3.5" />
                Upload / Capture Rx Photo
              </button>
              {uploadedPreviewUrl && (
                <button
                  type="button"
                  onClick={() => setUploadedPreviewUrl(null)}
                  className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Reset Sample
                </button>
              )}
            </div>
          </div>

          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {scenarios.map((sc) => {
              const active = sc.id === selectedScenario.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => triggerSampleRescan(sc.id)}
                  className={`rounded-xl border p-3 text-left transition ${
                    active
                      ? 'border-teal-600 bg-teal-50/90 ring-2 ring-teal-500/20'
                      : 'border-slate-200 bg-slate-50/60 hover:border-teal-300 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span
                      className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                        sc.hasValidRx
                          ? 'bg-teal-700 text-white'
                          : 'bg-rose-600 text-white'
                      }`}
                    >
                      {sc.badge}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">
                      {sc.scanLatencyMs} ms
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-bold text-slate-900 leading-snug">
                    {sc.label}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* BD PDPA 2026 Consent Box (Non-Pre-Ticked!) */}
        <div
          className={`rounded-2xl border p-4 shadow-sm transition ${
            pdpaConsentGranted
              ? 'border-emerald-300 bg-emerald-50/70'
              : 'border-amber-300 bg-amber-50/80'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-slate-700">
              <Lock className="h-3.5 w-3.5 text-teal-700" />
              BD PDPA 2026 (§5, §9, §13)
            </span>
            <span
              className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                pdpaConsentGranted
                  ? 'bg-emerald-600 text-white'
                  : 'bg-amber-500 text-slate-950'
              }`}
            >
              {pdpaConsentGranted ? 'CONSENT LOGGED' : 'ACTION REQUIRED'}
            </span>
          </div>
          <p className="mt-2 font-bangla text-xs font-semibold leading-relaxed text-slate-800">
            রোগীর সম্মতি: ব্যক্তিগত নাম ও ফোন নম্বর ডিভাইসেই ব্লার করে শুধুমাত্র নিরাপদ ওষুধ ও ডোজ যাচাইয়ের জন্য স্ক্যান করা হবে।
          </p>
          <label className="mt-2.5 flex cursor-pointer items-start gap-2 rounded-xl border border-slate-200 bg-white p-2.5 text-xs">
            <input
              type="checkbox"
              checked={pdpaConsentGranted}
              onChange={(e) => onTogglePdpaConsent(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            <span className="text-[11px] leading-snug text-slate-700">
              <strong>Explicit Consent (Non-Pre-Ticked):</strong> Patient / guardian verbally consented to edge-redacted prescription check (withdrawable anytime).
            </span>
          </label>
        </div>
      </div>

      {/* Main Split Workspace: Left = Visual Paper Rx + PII Shield; Right = Decoded Lines + Confidence Gate */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Paper Prescription Canvas */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Camera className="h-4 w-4 text-teal-700" />
              <span className="text-sm font-bold text-slate-900">
                On-Device Capture &amp; PII Privacy Shield
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onTogglePiiBlur}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                  piiBlurEnabled
                    ? 'bg-slate-900 text-emerald-300 shadow-sm'
                    : 'border border-rose-300 bg-rose-50 text-rose-700'
                }`}
              >
                {piiBlurEnabled ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                <span>{piiBlurEnabled ? 'PII Blur: ON (Edge Protected)' : 'PII Blur: OFF (Raw Paper)'}</span>
              </button>
              {selectedScenario.hasValidRx && (
                <button
                  type="button"
                  onClick={onToggleYoloBoxes}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                    yoloBoxesVisible
                      ? 'border-teal-600 bg-teal-50 text-teal-800'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  <ScanLine className="h-3.5 w-3.5" />
                  <span>YOLO Cropper: {yoloBoxesVisible ? 'ON' : 'OFF'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Interactive Paper Prescription Sheet */}
          <div className="relative overflow-hidden rounded-xl border-2 border-slate-300 bg-[#fffef8] p-5 shadow-inner">
            {isScanningAnim && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-900/65 text-white backdrop-blur-[2px]">
                <ScanLine className="h-10 w-10 animate-pulse text-teal-300" />
                <p className="mt-2 font-mono text-xs font-semibold">
                  Edge PII Mask → YOLO Line Crop → TrOCR + MedEx BD...
                </p>
              </div>
            )}

            {uploadedPreviewUrl ? (
              <div className="relative min-h-[380px] overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                <img
                  src={uploadedPreviewUrl}
                  alt="Uploaded prescription preview"
                  className="h-[380px] w-full object-contain"
                />
                {/* Top header redaction mask on uploaded photo */}
                {piiBlurEnabled && (
                  <div className="absolute inset-x-3 top-3 flex items-center justify-between rounded-lg border border-emerald-400/60 bg-slate-900/75 px-3 py-3 text-xs text-emerald-200 backdrop-blur-md">
                    <span className="flex items-center gap-1.5 font-mono font-bold">
                      <ShieldCheck className="h-4 w-4 text-emerald-400" />
                      ON-DEVICE PII HEADER MASKED (Patient Name / Phone / Physician ID)
                    </span>
                    <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px]">
                      PDPA 2026
                    </span>
                  </div>
                )}
              </div>
            ) : !selectedScenario.hasValidRx ? (
              <div className="flex min-h-[380px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-rose-300 bg-rose-50/70 p-6 text-center">
                <FileWarning className="h-12 w-12 text-rose-600" />
                <h3 className="mt-3 text-base font-extrabold text-rose-950">
                  No Physician Prescription Image Uploaded
                </h3>
                <p className="mt-1 max-w-sm text-xs leading-relaxed text-rose-800">
                  Counter walk-in request for <strong>Ciprocin 500mg (Ciprofloxacin — WHO Watch)</strong> without a valid BMDC-registered prescription. Proceeding triggers the mandatory <strong>Drugs &amp; Cosmetics Act, 2023 (৳20,000 penalty)</strong> compliance gate.
                </p>
                <div className="mt-4 rounded-lg bg-white px-3 py-2 font-mono text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200">
                  STATUS: BLOCKED PENDING VALID Rx OR ৳99 TELE-GP CONSULT
                </div>
              </div>
            ) : (
              <div className="relative min-h-[380px] space-y-4">
                {/* Doctor & Clinic Header (PII Redactable) */}
                <div className="relative rounded-lg border border-slate-200/80 bg-sky-50/60 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-extrabold uppercase tracking-wide text-sky-900">
                        {selectedScenario.hospitalName}
                      </p>
                      <p className="text-sm font-bold text-slate-900">{selectedScenario.doctorName}</p>
                      <p className="font-mono text-[11px] text-slate-600">{selectedScenario.bmdcReg}</p>
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-slate-500">
                      {selectedScenario.rxDate}
                    </span>
                  </div>
                  {piiBlurEnabled && (
                    <div className="absolute inset-0 flex items-center justify-between rounded-lg border border-emerald-500/50 bg-slate-900/75 px-3 backdrop-blur-md">
                      <span className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-emerald-300">
                        <ShieldCheck className="h-4 w-4" />
                        PHYSICIAN IDENTIFIER REDACTED ON-DEVICE
                      </span>
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] text-emerald-200">
                        ZERO RAW PII SENT
                      </span>
                    </div>
                  )}
                </div>

                {/* Patient Strip (PII Redactable) */}
                <div className="relative grid grid-cols-3 gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
                  <div>
                    <span className="text-[10px] uppercase text-slate-400">Patient</span>
                    <p className="font-bold text-slate-800">{selectedScenario.patientName}</p>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-slate-400">Phone</span>
                    <p className="font-mono text-[11px] text-slate-700">{selectedScenario.patientPhone}</p>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase text-slate-400">Age / Sex</span>
                    <p className="font-semibold text-slate-700">{selectedScenario.patientAgeSex}</p>
                  </div>
                  {piiBlurEnabled && (
                    <div className="absolute inset-0 flex items-center justify-between rounded-lg border border-emerald-500/50 bg-slate-900/75 px-3 backdrop-blur-md">
                      <span className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-emerald-300">
                        <ShieldCheck className="h-4 w-4" />
                        PATIENT NAME &amp; PHONE BLURRED LOCALLY
                      </span>
                      <span className="font-mono text-[10px] text-slate-300">
                        Age/Sex Retained ({selectedScenario.patientAgeSex})
                      </span>
                    </div>
                  )}
                </div>

                {/* Rx Body with Handwritten Script + YOLO Bounding Boxes */}
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-xl font-black italic text-teal-900">Rx</span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] text-slate-600">
                      Dx: {selectedScenario.diagnosisHint}
                    </span>
                  </div>

                  <div className="space-y-2.5 pl-2">
                    {selectedScenario.lines.map((line) => {
                      const isLow = line.confidence < 0.8;
                      return (
                        <div
                          key={line.id}
                          className={`relative rounded-lg px-3 py-2 transition ${
                            yoloBoxesVisible
                              ? isLow
                                ? 'border-2 border-dashed border-amber-500 bg-amber-50/70'
                                : 'border-2 border-teal-500/80 bg-teal-50/40'
                              : 'border border-transparent'
                          }`}
                        >
                          {yoloBoxesVisible && (
                            <span
                              className={`absolute -top-2.5 right-2 rounded px-1.5 py-0.5 font-mono text-[9px] font-bold text-white ${
                                isLow ? 'bg-amber-600' : 'bg-teal-700'
                              }`}
                            >
                              YOLO #{line.lineNumber} • conf {(line.confidence * 100).toFixed(0)}%
                            </span>
                          )}
                          <p
                            className={`rx-handwriting text-base tracking-wide text-slate-800 ${
                              isLow ? 'opacity-80 blur-[0.45px]' : ''
                            }`}
                          >
                            {line.lineNumber}. {line.handwrittenHint}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
          <p className="mt-2.5 flex items-center justify-between text-[11px] text-slate-500">
            <span>
              Pipeline: Canvas Edge Mask → YOLO Cropper (CC BY 4.0) → TrOCR + MedEx Fuzzy
            </span>
            <span className="font-mono font-semibold text-teal-700">
              Local Fast Path ~৳0.05/scan
            </span>
          </p>
        </div>

        {/* Right Decoded Lines + Confidence Gate */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-6">
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Confidence-Gated MedEx BD Entity Resolution
                </h3>
                <p className="text-xs text-slate-500">
                  Lines ≥0.80 resolve via local TrOCR + MedEx (21,712 brands); &lt;0.80 trigger MedGemma 1.5 4B + mandatory human tap
                </p>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 font-mono text-[11px] font-bold text-slate-700">
                {selectedScenario.lines.length} Items Detected
              </span>
            </div>

            <div className="space-y-3">
              {selectedScenario.lines.map((line) => {
                const isLow = line.confidence < 0.8;
                const confirmedBrand = selectedCandidates[line.id];
                const displayBrand = confirmedBrand || line.resolvedBrand;

                return (
                  <div
                    key={line.id}
                    className={`rounded-xl border p-3.5 transition ${
                      isLow && !confirmedBrand
                        ? 'border-amber-400 bg-amber-50/70 ring-2 ring-amber-400/20'
                        : 'border-slate-200 bg-slate-50/60'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[10px] font-bold text-slate-400">
                            LINE {line.lineNumber}
                          </span>
                          <span className="text-sm font-extrabold text-slate-900">
                            {displayBrand}
                          </span>
                          <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200">
                            ৳{line.unitMrpBdt.toFixed(2)}/unit
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-600">
                          Generic: <strong className="text-slate-800">{line.genericName}</strong> ({line.strength}) • {line.manufacturer}
                        </p>
                        <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                          Raw TrOCR: &quot;{line.rawTrOcrText}&quot; → Engine: {line.enginePath}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-1">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[11px] font-bold ${
                            isLow
                              ? confirmedBrand
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-200 text-amber-950'
                              : 'bg-teal-100 text-teal-800'
                          }`}
                        >
                          {isLow ? (
                            confirmedBrand ? (
                              <>
                                <CheckCircle2 className="h-3 w-3" /> Verified: {confirmedBrand}
                              </>
                            ) : (
                              <>
                                <AlertTriangle className="h-3 w-3" /> {(line.confidence * 100).toFixed(0)}% (&lt;0.80 Gate)
                              </>
                            )
                          ) : (
                            <>
                              <CheckCircle2 className="h-3 w-3" /> {(line.confidence * 100).toFixed(0)}% Auto-Matched
                            </>
                          )}
                        </span>
                      </div>
                    </div>

                    {/* MedGemma 1.5 4B Fallback Top-3 Human Verification */}
                    {isLow && line.topCandidates && (
                      <div className="mt-3 rounded-lg border border-amber-300 bg-white p-2.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="inline-flex items-center gap-1 font-bold text-amber-900">
                            <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                            MedGemma 1.5 4B Fallback (HAI-DEF) — Dispenser Visual Confirmation Required:
                          </span>
                        </div>
                        <div className="mt-2 grid gap-1.5 sm:grid-cols-3">
                          {line.topCandidates.map((cand) => {
                            const chosen = confirmedBrand === cand.brand;
                            return (
                              <button
                                key={cand.brand}
                                type="button"
                                onClick={() => onConfirmCandidate(line.id, cand.brand)}
                                className={`rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                                  chosen
                                    ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-amber-500 hover:bg-amber-50'
                                }`}
                              >
                                <div className="flex items-center justify-between font-bold">
                                  <span>{cand.brand}</span>
                                  <span className="font-mono text-[10px]">
                                    {(cand.score * 100).toFixed(0)}%
                                  </span>
                                </div>
                                <div
                                  className={`mt-0.5 truncate text-[10px] ${
                                    chosen ? 'text-emerald-100' : 'text-slate-500'
                                  }`}
                                >
                                  {cand.manufacturer} • ৳{cand.unitMrpBdt}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Bar to Screen 2 */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-900 p-3.5 text-white">
            <div>
              {!pdpaConsentGranted ? (
                <p className="text-xs font-semibold text-amber-300">
                  Tick PDPA 2026 verbal consent box above before proceeding to clinical checks.
                </p>
              ) : unresolvedGateCount > 0 ? (
                <p className="text-xs font-semibold text-amber-300">
                  Tap 1 candidate pill on the amber &lt;0.80 Confidence Gate line above to unlock safe dispensing.
                </p>
              ) : (
                <p className="text-xs font-semibold text-emerald-300">
                  All Rx lines verified &amp; PII protected. Ready for deterministic DDInter 2.0 + AWaRe audit.
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onProceedToSafety}
              disabled={!pdpaConsentGranted || unresolvedGateCount > 0}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                pdpaConsentGranted && unresolvedGateCount === 0
                  ? 'bg-teal-500 text-slate-950 hover:bg-teal-400'
                  : 'cursor-not-allowed bg-slate-700 text-slate-400'
              }`}
            >
              <span>Run Clinical Safety &amp; Generic Savings</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
