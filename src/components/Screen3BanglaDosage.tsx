import React, { useEffect, useState } from 'react';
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

export const Screen3BanglaDosage: React.FC<Screen3BanglaDosageProps> = ({
  scenario,
  switchedGenerics,
  onProceedToMesh,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [shareModalType, setShareModalType] = useState<'whatsapp' | 'qr' | null>(null);

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setAudioProgress((prev) => {
        if (prev >= 100) {
          setIsPlaying(false);
          return 0;
        }
        return prev + 4;
      });
    }, 320);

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
      setAudioProgress(0);
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      return;
    }

    setAudioProgress(6);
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
        setAudioProgress(0);
      };
      utterance.onerror = () => {
        // Keep smooth visual simulated waveform running if OS lacks Bangla TTS pack
      };
      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        // Fallback visual audio player continues
      }
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Bangla Voice Card Banner */}
      <div className="rounded-2xl border border-teal-200 bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-700 p-5 text-white shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-teal-100">
              Combating Bangladesh&apos;s 48.2% Course Non-Completion Rate
            </span>
            <h2 className="mt-2 font-bangla text-xl font-extrabold sm:text-2xl">
              রোগীর সহজ বাংলা ডোজ কার্ড ও ভয়েস গাইড (সকাল – দুপুর – রাত)
            </h2>
            <p className="mt-1 text-xs text-teal-100">
              Accessible pictorial &amp; Bangla audio schedule designed for low-literacy patients and elderly family caregivers.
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
                {isPlaying ? 'অডিও থামান' : 'বাংলা ভয়েস শুনুন (Play)'}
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
              <span>Print QR Slip</span>
            </button>
          </div>
        </div>

        {/* Simulated Bangla Audio Player Bar */}
        <div className="mt-4 rounded-xl bg-slate-950/35 p-3 ring-1 ring-white/15">
          <div className="flex items-center justify-between gap-3">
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
                  style={{ width: `${audioProgress}%` }}
                />
              </div>
            </div>
            <span className="font-mono text-[11px] font-semibold text-teal-100">
              {isPlaying ? 'Playing bn-BD Audio...' : '00:24 Bangla Guide'}
            </span>
          </div>
          <p className="mt-2 font-bangla text-xs leading-relaxed text-teal-50">
            &ldquo;{scenario.banglaAudioScript}&rdquo;
          </p>
        </div>
      </div>

      {/* Visual সকাল - দুপুর - রাত Cards Grid */}
      <div className="grid gap-4 md:grid-cols-2">
        {scenario.lines.map((line) => {
          const activeBrand =
            switchedGenerics[line.id] && line.genericAlternative
              ? line.genericAlternative.brandName
              : line.resolvedBrand;

          return (
            <div
              key={line.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <div className="flex items-center gap-2">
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

              {/* 3-Column Time of Day Pictorial Grid */}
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

      {/* Day-3 / Day-5 Adherence Reminders + Next Screen CTA */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-emerald-100 p-2.5 text-emerald-700">
            <BellRing className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Automated Day-3 &amp; Day-5 Bangla Course-Completion Nudge
            </h3>
            <p className="font-bangla text-xs text-slate-600">
              ৩য় ও ৫ম দিনে রোগীর ফোনে স্বয়ংক্রিয় রিমাইন্ডার: &ldquo;সুস্থ বোধ করলেও আপনার অ্যান্টিবায়োটিক কোর্স শেষ করুন — মাঝপথে বন্ধ করলে রোগ প্রতিরোধ ক্ষমতা কমে যায়।&rdquo;
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onProceedToMesh}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-teal-800"
        >
          <span>Open Live Stock &amp; Blood SOS Mesh</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* WhatsApp / QR Preview Modal */}
      {shareModalType && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                {shareModalType === 'whatsapp'
                  ? 'WhatsApp Patient Card Preview'
                  : 'Printable Counter QR Slip Preview'}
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
                      • <strong>{l.resolvedBrand}</strong>: সকাল {bnDigit(l.dosage.morning)} — দুপুর{' '}
                      {bnDigit(l.dosage.noon)} — রাত {bnDigit(l.dosage.night)} ({l.dosage.mealRuleBn})
                    </p>
                  ))}
                </div>
                <p className="mt-3 flex items-center gap-1 font-mono text-[10px] text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Audio Voice Link: https://oushodhguard.bd/card/rx-8821 (Mock Preview)
                </p>
              </div>
            ) : (
              <div className="mt-4 flex flex-col items-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 text-center">
                {/* Crisp inline SVG QR Matrix */}
                <svg viewBox="0 0 100 100" className="h-36 w-36 rounded-lg bg-white p-2 ring-1 ring-slate-200">
                  <rect x="6" y="6" width="24" height="24" fill="#0f172a" />
                  <rect x="10" y="10" width="16" height="16" fill="#ffffff" />
                  <rect x="14" y="14" width="8" height="8" fill="#0f766e" />
                  <rect x="70" y="6" width="24" height="24" fill="#0f172a" />
                  <rect x="74" y="10" width="16" height="16" fill="#ffffff" />
                  <rect x="78" y="14" width="8" height="8" fill="#0f766e" />
                  <rect x="6" y="70" width="24" height="24" fill="#0f172a" />
                  <rect x="10" y="74" width="16" height="16" fill="#ffffff" />
                  <rect x="14" y="78" width="8" height="8" fill="#0f766e" />
                  <rect x="38" y="10" width="6" height="6" fill="#0f172a" />
                  <rect x="50" y="10" width="12" height="6" fill="#0f172a" />
                  <rect x="38" y="22" width="18" height="6" fill="#0f172a" />
                  <rect x="10" y="38" width="12" height="6" fill="#0f172a" />
                  <rect x="30" y="38" width="14" height="14" fill="#0f766e" />
                  <rect x="52" y="38" width="8" height="18" fill="#0f172a" />
                  <rect x="68" y="38" width="20" height="8" fill="#0f172a" />
                  <rect x="38" y="60" width="10" height="10" fill="#0f172a" />
                  <rect x="56" y="62" width="18" height="8" fill="#0f172a" />
                  <rect x="42" y="78" width="14" height="14" fill="#0f172a" />
                  <rect x="64" y="76" width="24" height="12" fill="#0f172a" />
                </svg>
                <p className="mt-3 font-bangla text-xs font-bold text-slate-800">
                  রোগী ফোনে স্ক্যান করলেই বাংলা অডিও ও সকাল-দুপুর-রাত কার্ড শুনতে পাবেন
                </p>
                <p className="mt-1 font-mono text-[10px] text-slate-500">
                  Thermal POS 58mm Receipt Ready • No Patient PII Stored
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShareModalType(null)}
              className="mt-4 w-full rounded-xl bg-teal-700 py-2.5 text-xs font-extrabold text-white hover:bg-teal-800"
            >
              Close Preview
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
