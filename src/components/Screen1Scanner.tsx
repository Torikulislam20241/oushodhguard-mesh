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
  RotateCcw,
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

const SCENARIO_SHORT_TITLES: Record<string, { title: string; subtitle: string }> = {
  'rx-poly-ddi': {
    title: 'Heart + Antibiotic Rx',
    subtitle: 'Includes blurry line & drug interaction',
  },
  'rx-dengue-insulin': {
    title: 'Dengue & Insulin Rx',
    subtitle: 'Includes local pharmacy stockout',
  },
  'rx-nonrx-antibiotic': {
    title: 'Walk-In Antibiotic (No Rx)',
    subtitle: 'Tests ৳20,000 Drugs Act safety gate',
  },
};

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
  const [uploadedFileName, setUploadedFileName] = useState<string>('');
  const [isScanningAnim, setIsScanningAnim] = useState(false);
  const [validationHint, setValidationHint] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedPreviewUrl(reader.result);
        setIsScanningAnim(true);
        setTimeout(() => setIsScanningAnim(false), 750);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const triggerSampleRescan = (id: string) => {
    setUploadedPreviewUrl(null);
    setUploadedFileName('');
    setValidationHint(null);
    onSelectScenario(id);
    setIsScanningAnim(true);
    setTimeout(() => setIsScanningAnim(false), 500);
  };

  const lowConfidenceLines = selectedScenario.lines.filter((l) => l.confidence < 0.8);
  const unresolvedGateCount = lowConfidenceLines.filter((l) => !selectedCandidates[l.id]).length;

  const handleNextClick = () => {
    if (!pdpaConsentGranted) {
      setValidationHint('Please confirm verbal patient consent first before continuing.');
      return;
    }
    if (unresolvedGateCount > 0) {
      setValidationHint('Please tap one matching medicine card for the highlighted blurry line.');
      return;
    }
    setValidationHint(null);
    onProceedToSafety();
  };

  return (
    <div className="space-y-5">
      {/* Top Scenario Switcher + Photo Upload */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">
              Step 1: Scan Handwritten Prescription &amp; Protect Patient Privacy
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Choose a sample case below or upload a photo from your device to test edge privacy blurring and verification.
            </p>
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-teal-800"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Upload Rx Photo</span>
            </button>
            {uploadedPreviewUrl && (
              <button
                type="button"
                onClick={() => {
                  setUploadedPreviewUrl(null);
                  setUploadedFileName('');
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
          {scenarios.map((sc) => {
            const active = sc.id === selectedScenario.id && !uploadedPreviewUrl;
            const meta = SCENARIO_SHORT_TITLES[sc.id] ?? { title: sc.label, subtitle: sc.badge };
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
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-slate-900">{meta.title}</span>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      sc.hasValidRx
                        ? 'bg-teal-100 text-teal-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {sc.badge}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">{meta.subtitle}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Responsive 2-Column Workspace */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Paper Prescription Preview + Privacy Shield */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:col-span-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Camera className="h-4 w-4 text-teal-700" />
              <h3 className="text-sm font-bold text-slate-900">Prescription Preview</h3>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onTogglePiiBlur}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                  piiBlurEnabled
                    ? 'bg-slate-900 text-emerald-300'
                    : 'border border-rose-300 bg-rose-50 text-rose-700'
                }`}
              >
                {piiBlurEnabled ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                <span>{piiBlurEnabled ? 'Privacy Blur: ON' : 'Privacy Blur: OFF'}</span>
              </button>
              {selectedScenario.hasValidRx && !uploadedPreviewUrl && (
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
                  <span>Line Boxes: {yoloBoxesVisible ? 'ON' : 'OFF'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Paper Sheet */}
          <div className="relative flex-1 overflow-hidden rounded-xl border border-slate-300 bg-[#fffef8] p-4 shadow-inner sm:p-5">
            {isScanningAnim && (
              <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-900/65 text-white backdrop-blur-[2px]">
                <ScanLine className="h-9 w-9 animate-pulse text-teal-300" />
                <p className="mt-2 text-xs font-semibold">
                  Masking patient details &amp; reading medicine lines...
                </p>
              </div>
            )}

            {uploadedPreviewUrl ? (
              <div className="relative flex h-full min-h-[340px] flex-col items-center justify-center overflow-hidden rounded-lg bg-slate-100">
                <img
                  src={uploadedPreviewUrl}
                  alt="Uploaded prescription"
                  className="max-h-[360px] w-full object-contain"
                />
                {piiBlurEnabled && (
                  <div className="absolute inset-x-3 top-3 flex items-center justify-between rounded-lg border border-emerald-400/60 bg-slate-900/80 px-3 py-2.5 text-xs text-emerald-200 backdrop-blur-md">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <ShieldCheck className="h-4 w-4 text-emerald-400" />
                      Header Info Masked On-Device
                    </span>
                    <span className="text-[10px] text-slate-300">{uploadedFileName}</span>
                  </div>
                )}
              </div>
            ) : !selectedScenario.hasValidRx ? (
              <div className="flex min-h-[340px] flex-col items-center justify-center rounded-xl border-2 border-dashed border-rose-300 bg-rose-50/70 p-6 text-center">
                <FileWarning className="h-11 w-11 text-rose-600" />
                <h4 className="mt-3 text-base font-extrabold text-rose-950">
                  No Paper Prescription Provided
                </h4>
                <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-rose-800">
                  A walk-in customer asked for <strong>Ciprocin 500mg</strong> (a restricted WHO Watch antibiotic) without a doctor&apos;s prescription. Continue to Step 2 to test the <strong>৳20,000 Drugs Act gate</strong> &amp; <strong>৳99 Tele-GP</strong> bridge.
                </p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {/* Physician Header */}
                <div className="relative rounded-lg border border-slate-200 bg-sky-50/60 p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-sky-900">
                        {selectedScenario.hospitalName}
                      </p>
                      <p className="text-sm font-bold text-slate-900">{selectedScenario.doctorName}</p>
                      <p className="font-mono text-[11px] text-slate-600">{selectedScenario.bmdcReg}</p>
                    </div>
                    <span className="font-mono text-[11px] text-slate-500">{selectedScenario.rxDate}</span>
                  </div>
                  {piiBlurEnabled && (
                    <div className="absolute inset-0 flex items-center justify-between rounded-lg bg-slate-900/80 px-3 backdrop-blur-md">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                        <ShieldCheck className="h-4 w-4" />
                        Doctor Header Hidden On-Device
                      </span>
                      <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-200">
                        Protected
                      </span>
                    </div>
                  )}
                </div>

                {/* Patient Header */}
                <div className="relative grid grid-cols-3 gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400">Patient</span>
                    <p className="font-bold text-slate-800">{selectedScenario.patientName}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">Phone</span>
                    <p className="font-mono text-[11px] text-slate-700">{selectedScenario.patientPhone}</p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400">Age / Sex</span>
                    <p className="font-semibold text-slate-700">{selectedScenario.patientAgeSex}</p>
                  </div>
                  {piiBlurEnabled && (
                    <div className="absolute inset-0 flex items-center justify-between rounded-lg bg-slate-900/80 px-3 backdrop-blur-md">
                      <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                        <ShieldCheck className="h-4 w-4" />
                        Name &amp; Phone Blurred
                      </span>
                      <span className="text-[11px] text-slate-300">{selectedScenario.patientAgeSex}</span>
                    </div>
                  )}
                </div>

                {/* Handwritten Rx Lines */}
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-xl font-black italic text-teal-900">Rx</span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      {selectedScenario.diagnosisHint}
                    </span>
                  </div>
                  {selectedScenario.lines.map((line) => {
                    const isLow = line.confidence < 0.8;
                    return (
                      <div
                        key={line.id}
                        className={`relative rounded-lg px-3 py-2 transition ${
                          yoloBoxesVisible
                            ? isLow
                              ? 'border-2 border-dashed border-amber-500 bg-amber-50/70'
                              : 'border-2 border-teal-500/75 bg-teal-50/40'
                            : 'border border-transparent'
                        }`}
                      >
                        {yoloBoxesVisible && (
                          <span
                            className={`absolute -top-2.5 right-2 rounded px-1.5 py-0.5 font-mono text-[10px] font-bold text-white ${
                              isLow ? 'bg-amber-600' : 'bg-teal-700'
                            }`}
                          >
                            {Math.round(line.confidence * 100)}% match
                          </span>
                        )}
                        <p
                          className={`rx-handwriting text-[15px] text-slate-800 ${
                            isLow ? 'opacity-80 blur-[0.4px]' : ''
                          }`}
                        >
                          {line.lineNumber}. {line.handwrittenHint}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Decoded Medicines + Confidence Gate + Consent */}
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 lg:col-span-6">
          <div>
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Detected Medicines &amp; Dispenser Check
                </h3>
                <p className="text-xs text-slate-500">
                  {uploadedPreviewUrl
                    ? 'Showing simulated preview structure for your uploaded image.'
                    : 'Clear lines auto-match; blurry lines require 1-tap pharmacist confirmation.'}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 font-mono text-xs font-bold text-slate-700">
                {selectedScenario.lines.length} Items
              </span>
            </div>

            <div className="space-y-3">
              {selectedScenario.lines.map((line) => {
                const isLow = line.confidence < 0.8;
                const confirmedBrand = selectedCandidates[line.id];

                return (
                  <div
                    key={line.id}
                    className={`rounded-xl border p-3.5 transition ${
                      isLow && !confirmedBrand
                        ? 'border-amber-400 bg-amber-50/70'
                        : 'border-slate-200 bg-slate-50/60'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-extrabold text-slate-900">
                            {line.lineNumber}. {line.resolvedBrand}
                          </span>
                          <span className="rounded bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200">
                            ৳{line.unitMrpBdt.toFixed(2)}/unit
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-slate-600">
                          {line.genericName} ({line.strength}) • {line.manufacturer}
                        </p>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold ${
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
                              <CheckCircle2 className="h-3 w-3" /> Confirmed
                            </>
                          ) : (
                            <>
                              <AlertTriangle className="h-3 w-3" /> {Math.round(line.confidence * 100)}% • Verify
                            </>
                          )
                        ) : (
                          <>
                            <CheckCircle2 className="h-3 w-3" /> {Math.round(line.confidence * 100)}%
                          </>
                        )}
                      </span>
                    </div>

                    {isLow && line.topCandidates && (
                      <div className="mt-3 rounded-lg border border-amber-200 bg-white p-2.5">
                        <p className="flex items-center gap-1.5 text-[11px] font-bold text-amber-900">
                          <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                          Blurry handwriting — tap the correct brand to confirm:
                        </p>
                        <div className="mt-2 grid gap-2 sm:grid-cols-3">
                          {line.topCandidates.map((cand) => {
                            const chosen = confirmedBrand === cand.brand;
                            return (
                              <button
                                key={cand.brand}
                                type="button"
                                onClick={() => {
                                  onConfirmCandidate(line.id, cand.brand);
                                  setValidationHint(null);
                                }}
                                className={`rounded-lg border px-2.5 py-2 text-left text-xs transition ${
                                  chosen
                                    ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-amber-500 hover:bg-amber-50'
                                }`}
                              >
                                <div className="flex items-center justify-between font-bold">
                                  <span>{cand.brand}</span>
                                  <span className="font-mono text-[10px]">
                                    {Math.round(cand.score * 100)}%
                                  </span>
                                </div>
                                <div
                                  className={`mt-0.5 truncate text-[10px] ${
                                    chosen ? 'text-emerald-100' : 'text-slate-500'
                                  }`}
                                >
                                  ৳{cand.unitMrpBdt.toFixed(0)} • {cand.manufacturer}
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

          {/* Patient Consent + Primary CTA */}
          <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
            <label
              className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs transition ${
                pdpaConsentGranted
                  ? 'border-emerald-300 bg-emerald-50/70'
                  : 'border-slate-300 bg-slate-50 hover:border-teal-400'
              }`}
            >
              <input
                type="checkbox"
                checked={pdpaConsentGranted}
                onChange={(e) => {
                  onTogglePdpaConsent(e.target.checked);
                  if (e.target.checked) setValidationHint(null);
                }}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
              />
              <div>
                <div className="flex items-center gap-1.5 font-bold text-slate-900">
                  <Lock className="h-3.5 w-3.5 text-teal-700" />
                  <span>Patient Verbal Consent Confirmed (BD PDPA 2026)</span>
                </div>
                <p className="mt-0.5 font-bangla text-[11px] text-slate-600">
                  রোগীর সম্মতি: নাম ও ফোন নম্বর ডিভাইসেই গোপন রেখে ওষুধের নিরাপত্তা ও ডোজ যাচাই করা হবে।
                </p>
              </div>
            </label>

            {validationHint && (
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 ring-1 ring-amber-200">
                {validationHint}
              </p>
            )}

            <button
              type="button"
              onClick={handleNextClick}
              className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-extrabold transition ${
                pdpaConsentGranted && unresolvedGateCount === 0
                  ? 'bg-teal-700 text-white shadow-sm hover:bg-teal-800'
                  : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
              }`}
            >
              <span>Check Safety, Antibiotics &amp; Generic Savings</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
