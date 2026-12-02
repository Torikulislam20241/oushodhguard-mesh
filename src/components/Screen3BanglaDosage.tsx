import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Volume2,
  Square,
  Sun,
  Sunset,
  Moon,
  QrCode,
  MessageCircle,
  BellRing,
  CheckCircle2,
  ArrowRight,
  X,
  Download,
} from 'lucide-react';
import { PrescriptionScenario } from '../types';

interface Screen3BanglaDosageProps {
  scenario: PrescriptionScenario;
  switchedGenerics: Record<string, boolean>;
  onProceedToMesh: () => void;
}

const bnDigit = (n: number) => {
  const digits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(n)
    .split('')
    .map((c) => digits[Number(c)] ?? c)
    .join('');
};

const TOTAL_AUDIO_SECONDS = 20;

export const Screen3BanglaDosage: React.FC<Screen3BanglaDosageProps> = ({
  scenario,
  switchedGenerics,
  onProceedToMesh,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [shareModalType, setShareModalType] = useState<'whatsapp' | 'qr' | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  const getActiveBrand = (line: PrescriptionScenario['lines'][number]) =>
    switchedGenerics[line.id] && line.genericAlternative
      ? line.genericAlternative.brandName
      : line.resolvedBrand;

  // Generate a REAL scannable ISO QR code whenever modal opens or lines change
  useEffect(() => {
    const summaryLines = scenario.lines.map(
      (l) =>
        `${getActiveBrand(l)}: ${l.dosage.morning}+${l.dosage.noon}+${l.dosage.night} (${l.dosage.mealRuleEn}, ${l.dosage.durationDays}d)`
    );
    const payload = [
      `OushodhGuard Mesh Rx (${scenario.rxDate})`,
      ...summaryLines,
      'Note: Confirm with pharmacist before use.',
    ].join('\n');

    QRCode.toDataURL(payload, {
      width: 320,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [scenario, switchedGenerics]);

  useEffect(() => {
    setIsPlaying(false);
    setElapsedSec(0);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [scenario.id]);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setElapsedSec((prev) => {
        if (prev + 0.5 >= TOTAL_AUDIO_SECONDS) {
          setIsPlaying(false);
          return 0;
        }
        return prev + 0.5;
      });
    }, 500);

    return () => clearInterval(interval);
  }, [isPlaying]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleBanglaAudio = () => {
    if (isPlaying) {
      setIsPlaying(false);
      setElapsedSec(0);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return;
    }

    setElapsedSec(0.5);
    setIsPlaying(true);

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(scenario.banglaAudioScript);
      utterance.lang = 'bn-BD';
      utterance.rate = 0.94;
      const voices = window.speechSynthesis.getVoices();
      const bnVoice = voices.find((v) => v.lang.toLowerCase().startsWith('bn'));
      if (bnVoice) utterance.voice = bnVoice;
      utterance.onend = () => {
        setIsPlaying(false);
        setElapsedSec(0);
      };
      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        // Fallback visual timer runs cleanly
      }
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = 'oushodhguard-dosage-qr.png';
    a.click();
  };

  const progressPct = Math.min(100, Math.round((elapsedSec / TOTAL_AUDIO_SECONDS) * 100));
  const formattedSec = `00:${String(Math.floor(elapsedSec)).padStart(2, '0')}`;

  return (
    <div className="space-y-5">
      {/* Bangla Voice Player Card */}
      <div className="rounded-2xl bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-700 p-5 text-white shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-3xl">
            <h2 className="font-bangla text-xl font-extrabold sm:text-2xl">
              সহজ বাংলা ডোজ কার্ড ও ভয়েস গাইড (সকাল – দুপুর – রাত)
            </h2>
            <p className="mt-1 text-xs text-teal-100">
              Clear pictorial schedule &amp; Bangla audio instructions + scannable QR dosage slip.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={toggleBanglaAudio}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold shadow-sm transition ${
                isPlaying
                  ? 'bg-amber-400 text-slate-950 hover:bg-amber-300'
                  : 'bg-white text-teal-900 hover:bg-teal-50'
              }`}
            >
              {isPlaying ? <Square className="h-4 w-4 fill-current" /> : <Volume2 className="h-4 w-4" />}
              <span className="font-bangla">
                {isPlaying ? 'ভয়েস থামান' : 'বাংলা ভয়েস শুনুন'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setShareModalType('whatsapp')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-400"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp Card</span>
            </button>
            <button
              type="button"
              onClick={() => setShareModalType('qr')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2.5 text-xs font-extrabold text-white ring-1 ring-white/30 hover:bg-white/25"
            >
              <QrCode className="h-4 w-4" />
              <span>Scannable QR Slip</span>
            </button>
          </div>
        </div>

        <div className="mt-4 rounded-xl bg-slate-950/35 p-3.5 ring-1 ring-white/15">
          <div className="flex items-center gap-3">
            <div className="flex h-6 items-center gap-1">
              {[0.5, 0.9, 0.6, 1, 0.7, 0.85, 0.4, 0.95, 0.65, 0.8, 0.5, 0.9].map((h, i) => (
                <span
                  key={i}
                  style={{
                    height: `${Math.round(h * 22)}px`,
                    animationDelay: `${i * 75}ms`,
                  }}
                  className={`w-1 rounded-full bg-teal-300 ${
                    isPlaying ? 'animate-wave-bar' : 'opacity-50'
                  }`}
                />
              ))}
            </div>
            <div className="flex-1">
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full rounded-full bg-amber-300 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
            <span className="font-mono text-xs font-semibold text-teal-100">
              {formattedSec} / 00:{TOTAL_AUDIO_SECONDS}
            </span>
          </div>
          <p className="mt-2.5 font-bangla text-xs leading-relaxed text-teal-50">
            &ldquo;{scenario.banglaAudioScript}&rdquo;
          </p>
        </div>
      </div>

      {/* সকাল - দুপুর - রাত Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {scenario.lines.map((line) => {
          const activeBrand = getActiveBrand(line);

          return (
            <div
              key={line.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-extrabold text-slate-900">{activeBrand}</span>
                    {line.isAntibiotic && (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 font-bangla text-[10px] font-bold text-amber-900">
                        অ্যান্টিবায়োটিক • সম্পূর্ণ কোর্স
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    {line.genericName} ({line.strength}) •{' '}
                    <span className="font-bangla font-semibold text-teal-800">
                      মোট {bnDigit(line.dosage.durationDays)} দিন
                    </span>
                  </p>
                </div>
                <span className="rounded-lg bg-teal-50 px-2.5 py-1 font-bangla text-xs font-bold text-teal-800 ring-1 ring-teal-200">
                  {line.dosage.mealRuleBn}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2.5 text-center">
                <div
                  className={`rounded-xl border p-3 ${
                    line.dosage.morning > 0
                      ? 'border-amber-300 bg-amber-50'
                      : 'border-slate-100 bg-slate-50 opacity-50'
                  }`}
                >
                  <Sun className="mx-auto h-5 w-5 text-amber-500" />
                  <p className="mt-1 font-bangla text-xs font-extrabold text-slate-900">সকাল</p>
                  <p className="font-bangla text-sm font-black text-amber-900">
                    {line.dosage.morning > 0 ? `${bnDigit(line.dosage.morning)} টি` : '—'}
                  </p>
                </div>

                <div
                  className={`rounded-xl border p-3 ${
                    line.dosage.noon > 0
                      ? 'border-sky-300 bg-sky-50'
                      : 'border-slate-100 bg-slate-50 opacity-50'
                  }`}
                >
                  <Sunset className="mx-auto h-5 w-5 text-sky-600" />
                  <p className="mt-1 font-bangla text-xs font-extrabold text-slate-900">দুপুর</p>
                  <p className="font-bangla text-sm font-black text-sky-900">
                    {line.dosage.noon > 0 ? `${bnDigit(line.dosage.noon)} টি` : '—'}
                  </p>
                </div>

                <div
                  className={`rounded-xl border p-3 ${
                    line.dosage.night > 0
                      ? 'border-indigo-300 bg-indigo-50'
                      : 'border-slate-100 bg-slate-50 opacity-50'
                  }`}
                >
                  <Moon className="mx-auto h-5 w-5 text-indigo-600" />
                  <p className="mt-1 font-bangla text-xs font-extrabold text-slate-900">রাত</p>
                  <p className="font-bangla text-sm font-black text-indigo-900">
                    {line.dosage.night > 0 ? `${bnDigit(line.dosage.night)} টি` : '—'}
                  </p>
                </div>
              </div>

              <div className="mt-3 rounded-xl bg-slate-50 px-3 py-2 font-bangla text-xs text-slate-700">
                <strong>নির্দেশনা:</strong> {line.dosage.instructionBn}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-emerald-100 p-2.5 text-emerald-700">
            <BellRing className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Day-3 &amp; Day-5 Bangla Course-Completion Reminder
            </h3>
            <p className="font-bangla text-xs text-slate-600">
              ৩য় ও ৫ম দিনে রোগীর ফোনে স্বয়ংক্রিয় রিমাইন্ডার পাঠানো হয় যাতে অ্যান্টিবায়োটিক কোর্স অসম্পূর্ণ না থাকে।
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onProceedToMesh}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-teal-800"
        >
          <span>Check Live Pharmacy Stock &amp; Blood SOS</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Share Modal (with REAL Phone-Scannable QR Code) */}
      {shareModalType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                {shareModalType === 'whatsapp'
                  ? 'WhatsApp Patient Card'
                  : 'Real Scannable Counter QR Slip'}
              </h3>
              <button
                type="button"
                onClick={() => setShareModalType(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {shareModalType === 'whatsapp' ? (
              <div className="mt-4 rounded-2xl bg-[#e7ffdb] p-4 text-xs text-slate-800 ring-1 ring-emerald-300">
                <p className="font-bangla font-bold text-emerald-950">
                  💊 OushodhGuard সহজ ডোজ কার্ড ({scenario.rxDate})
                </p>
                <div className="mt-2 space-y-1.5 font-bangla">
                  {scenario.lines.map((l) => (
                    <p key={l.id}>
                      • <strong>{getActiveBrand(l)}</strong>: সকাল {bnDigit(l.dosage.morning)} — দুপুর{' '}
                      {bnDigit(l.dosage.noon)} — রাত {bnDigit(l.dosage.night)} ({l.dosage.mealRuleBn})
                    </p>
                  ))}
                </div>
                <p className="mt-3 flex items-center gap-1 text-[11px] font-medium text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Ready to send to patient&apos;s WhatsApp
                </p>
              </div>
            ) : (
              <div className="mt-4 flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt="Scannable prescription dosage QR code"
                    className="h-48 w-48 rounded-lg bg-white p-2 shadow-sm ring-1 ring-slate-200"
                  />
                ) : (
                  <div className="flex h-48 w-48 items-center justify-center rounded-lg bg-white text-xs text-slate-400">
                    Generating QR...
                  </div>
                )}
                <p className="mt-3 font-bangla text-xs font-bold text-slate-800">
                  যেকোনো ফোনের ক্যামেরা দিয়ে স্ক্যান করলেই ওষুধের ডোজ তালিকা দেখা যাবে
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Standard ISO QR • Includes {scenario.lines.length} medicine schedules
                </p>
                <button
                  type="button"
                  onClick={handleDownloadQr}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download QR PNG</span>
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShareModalType(null)}
              className="mt-4 w-full rounded-xl bg-teal-700 py-2.5 text-xs font-extrabold text-white hover:bg-teal-800"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
