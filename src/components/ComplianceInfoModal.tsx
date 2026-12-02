import React from 'react';
import { X, ShieldCheck, Cpu, Database, AlertTriangle, FileText } from 'lucide-react';
import { ConsentAuditEntry } from '../types';

interface ComplianceInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  consentAudit: ConsentAuditEntry[];
}

export const ComplianceInfoModal: React.FC<ComplianceInfoModalProps> = ({
  isOpen,
  onClose,
  consentAudit,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-teal-700">
              System Architecture &amp; Regulatory Disclosures
            </span>
            <h2 className="text-lg font-extrabold text-slate-900">
              Hybrid AI Stack, Clinical Safety &amp; BD PDPA 2026 Audit
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6 text-sm text-slate-700">
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              <div>
                <h3 className="font-bold text-amber-950">Clinical Disclaimer</h3>
                <p className="mt-1 text-xs leading-relaxed text-amber-900">
                  OushodhGuard Mesh is a pharmacist decision-support and patient adherence tool aligned with DGDA Model Pharmacy standards. It is <strong>NOT a certified medical device</strong> and requires licensed pharmacist verification before dispensing. This interactive preview uses local simulated prescription &amp; stock fixtures.
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Cpu className="h-4 w-4 text-teal-700" />
                <span>Non-Wrapper Hybrid AI Pipeline</span>
              </div>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                <li>
                  • <strong>Edge Privacy &amp; Crop:</strong> On-device PII header blur + YOLO Rx line cropper (Mendeley BD Mixed Rx, CC BY 4.0)
                </li>
                <li>
                  • <strong>Local Fast Path:</strong> Fine-tuned TrOCR (RxHandBD + BD 78-Class) + MedEx Levenshtein/phonetic matching
                </li>
                <li>
                  • <strong>Confidence Gate (&lt;0.80):</strong> MedGemma 1.5 4B (Google open-weight under <strong>HAI-DEF Terms</strong>, not Apache 2.0) + 1-tap human confirm
                </li>
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 p-4">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Database className="h-4 w-4 text-teal-700" />
                <span>Deterministic Clinical Knowledge</span>
              </div>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                <li>
                  • <strong>DDInter 2.0:</strong> 302,516 DDIs, 3,300 drug-disease rules (472 diseases), 430 drug-food mechanisms
                </li>
                <li>
                  • <strong>WHO AWaRe 2025 (B09489):</strong> Access / Watch / Reserve stewardship tags
                </li>
                <li>
                  • <strong>MedEx BD + DGDA:</strong> 21,712 brands / 1,711 generics MRP price-parity database
                </li>
                <li>
                  • <strong>Spatial Mesh:</strong> PostGIS 2–5 km emergency stock + Safe Blood Transfusion Act 2002 5-test checklist
                </li>
              </ul>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
                <span>BD Personal Data Protection Act, 2026 Consent Audit</span>
              </div>
              <span className="rounded bg-emerald-50 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700">
                Sections 5, 9 &amp; 13
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Non-pre-ticked, explicit, withdrawable patient consent logged prior to prescription inference.
            </p>
            <div className="mt-3 max-h-40 overflow-y-auto rounded-lg border border-slate-100 bg-slate-50">
              <table className="w-full text-left text-[11px]">
                <thead className="border-b border-slate-200 bg-slate-100 text-slate-600">
                  <tr>
                    <th className="px-3 py-1.5">Time</th>
                    <th className="px-3 py-1.5">Action</th>
                    <th className="px-3 py-1.5">Statute</th>
                    <th className="px-3 py-1.5">PII Blur</th>
                  </tr>
                </thead>
                <tbody>
                  {consentAudit.map((row) => (
                    <tr key={row.id} className="border-b border-slate-100 last:border-0">
                      <td className="px-3 py-1.5 font-mono text-slate-500">{row.timestamp}</td>
                      <td className="px-3 py-1.5 font-semibold text-slate-800">{row.action}</td>
                      <td className="px-3 py-1.5 text-slate-600">{row.pdpaClause}</td>
                      <td className="px-3 py-1.5">
                        <span className="rounded bg-teal-100 px-1.5 py-0.5 font-mono text-[10px] text-teal-800">
                          {row.piiBlurred ? 'REDACTED' : 'UNBLURRED'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-slate-900 px-4 py-3 text-xs text-slate-200">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-teal-400" />
              <span>Team Nural Nexus (IUBAT CSE) • Torikul Islam Naeem, Nazmul Huda, Md Marajus Salehin Anim</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-teal-600 px-3 py-1.5 font-semibold text-white hover:bg-teal-500"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
