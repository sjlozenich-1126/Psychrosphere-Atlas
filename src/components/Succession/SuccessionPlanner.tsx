import React, { useState } from "react";
import { SuccessionFigure } from "../../types";
import { SAMPLE_SUCCESSION_FIGURES } from "../../data/initialLedgerData";
import {
  GitBranch,
  Crown,
  Shield,
  Dna,
  FileCheck2,
  AlertTriangle,
  KeyRound,
  CheckCircle2,
} from "lucide-react";

export const SuccessionPlanner: React.FC = () => {
  const [figures, setFigures] = useState<SuccessionFigure[]>(SAMPLE_SUCCESSION_FIGURES);
  const [selectedFigure, setSelectedFigure] = useState<SuccessionFigure>(SAMPLE_SUCCESSION_FIGURES[0]);
  const [activeTab, setActiveTab] = useState<"structure" | "disambiguation" | "covenants">("structure");

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">
            Succession Structuring & Stemma Disambiguation
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Position authority figures within institutional and fiduciary succession matrices. Enforces Security Level 8 (Heir Protection).
          </p>
        </div>

        {/* Sub-tabs */}
        <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button
            onClick={() => setActiveTab("structure")}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === "structure" ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Succession Matrix
          </button>
          <button
            onClick={() => setActiveTab("disambiguation")}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === "disambiguation" ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            House Disambiguation Exhibit
          </button>
          <button
            onClick={() => setActiveTab("covenants")}
            className={`px-3 py-1.5 rounded text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === "covenants" ? "bg-slate-900 text-white" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Heir Protection Level 8
          </button>
        </div>
      </div>

      {activeTab === "structure" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Authority Figures List */}
          <div className="lg:col-span-4 space-y-3">
            <div className="text-xs font-bold uppercase tracking-widest text-slate-500">
              Authority Figures on Record
            </div>
            {figures.map((fig) => {
              const isSelected = selectedFigure.id === fig.id;
              return (
                <button
                  key={fig.id}
                  onClick={() => setSelectedFigure(fig)}
                  className={`w-full text-left p-4 rounded-lg border transition-all ${
                    isSelected
                      ? "bg-white border-amber-500 shadow-md ring-2 ring-amber-500/20"
                      : "bg-white border-slate-200 hover:border-slate-300 shadow-sm"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900">{fig.name}</span>
                    <span className="text-[10px] px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 rounded font-semibold">
                      Level {fig.heirProtectionLevel}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-600 mt-1">{fig.title}</div>
                  <div className="text-[10px] text-slate-500 mt-1">{fig.organization}</div>
                </button>
              );
            })}
          </div>

          {/* Right Column: Succession Tree & Protocols */}
          <div className="lg:col-span-8 space-y-4 bg-white border border-slate-200 p-6 rounded-lg shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold text-amber-700 uppercase tracking-wide">
                  {selectedFigure.branch}
                </span>
                <h2 className="text-base font-bold text-slate-900">{selectedFigure.name}</h2>
                <span className="text-xs text-slate-500">{selectedFigure.currentTier}</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] uppercase text-slate-400 block font-semibold">Protection Mandate</span>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded border border-emerald-200">
                  Security Level {selectedFigure.heirProtectionLevel} (Active)
                </span>
              </div>
            </div>

            {/* Designated Successor Line */}
            <div className="space-y-3">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Designated Successor Line of Standing
              </span>
              <div className="space-y-2">
                {selectedFigure.successorCandidates.map((cand, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-6 h-6 rounded-sm bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                        {cand.priorityOrder}
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">{cand.name}</div>
                        <div className="text-[11px] text-slate-500">{cand.standingEvidence}</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-200 text-slate-800 rounded font-semibold">
                        {cand.stemmaStatus}
                      </span>
                      {cand.verifiedS01 && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          S01 Certified
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Emergency Handover Protocol */}
            <div className="p-4 bg-slate-900 text-white rounded-lg shadow-md space-y-1.5">
              <div className="flex items-center space-x-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
                <KeyRound className="w-4 h-4" />
                <span>Emergency Incapacity & Signing Delegation Protocol</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {selectedFigure.emergencyPowersCovenant}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Disambiguation Exhibit */}
      {activeTab === "disambiguation" && (
        <div className="bg-white border border-slate-200 p-6 rounded-lg shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-600" />
              Dynastic Disambiguation Exhibit: Sayn-Wittgenstein-Hohenstein vs. Thun und Hohenstein
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Methodological rule: Shared geographical epithet (&ldquo;Hohenstein&rdquo;) does not constitute shared bloodline or unilateral transfer of sovereign public-law rights.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-5 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Sayn-Wittgenstein-Hohenstein</h3>
                <span className="text-[10px] px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded font-semibold">
                  Rhineland / Westphalia
                </span>
              </div>
              <ul className="text-xs text-slate-700 space-y-2 list-disc pl-4 leading-relaxed">
                <li><strong>Origins:</strong> 1345 Sayn-Wittgenstein union; acquired Hohnstein/Hohenstein fief in 1647.</li>
                <li><strong>Imperial Status:</strong> Imperial Princes in 1801; mediatized in 1806.</li>
                <li><strong>Confessional Profile:</strong> Largely Reformed / Protestant.</li>
                <li><strong>Stemma Rule:</strong> Requires primary archival Westphalian records.</li>
              </ul>
            </div>

            <div className="p-5 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Thun und Hohenstein</h3>
                <span className="text-[10px] px-2 py-0.5 bg-sky-50 text-sky-800 border border-sky-200 rounded font-semibold">
                  Trentino / Bohemia / Austria
                </span>
              </div>
              <ul className="text-xs text-slate-700 space-y-2 list-disc pl-4 leading-relaxed">
                <li><strong>Origins:</strong> Trentino / Ton origins; Hohenstein grant received in 1628.</li>
                <li><strong>Imperial Status:</strong> Imperial Counts in 1629; Bohemian estates; princely rank in 1911.</li>
                <li><strong>Confessional Profile:</strong> Largely Roman Catholic.</li>
                <li><strong>Stemma Rule:</strong> Independent genealogical line with no paternal overlap.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Heir Protection Level 8 Criteria */}
      {activeTab === "covenants" && (
        <div className="bg-white border border-slate-200 p-6 rounded-lg shadow-sm space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-600" />
              Security Level 8 (Heir Protection) Master Checklist
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Required technical and legal covenants to certify an authority figure under Security Level 8 Heir Protection.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {[
              { title: "S01 Inherent Identity & Genomic Verification", desc: "Dual-source genomic profile (Microarray + NGS) hashed and immutably recorded in S06 ledger." },
              { title: "Archaeological Stemma Alignment (Δ ≤ 1.8)", desc: "Forensic distance match to documented reference lineages (House of Green Δ = 0)." },
              { title: "Hardware Multi-Sig Key Infrastructure (3-of-5)", desc: "Root authority signing keys distributed across air-gapped cryptographic hardware modules." },
              { title: "Carrier SIM Port-Freeze & OPSEC Protocols", desc: "Telecom-level lock preventing identity theft, unauthorized SIM swapping, and social engineering." },
              { title: "Formal Majorat Trust Succession Covenants", desc: "Unambiguous alternate fiduciary designation triggered on physical or legal incapacitation." },
              { title: "Venue of Record Archival Registration", desc: "Permanent anchoring in S06 append-only ledger with cross-linked case dockets." },
            ].map((item, idx) => (
              <div key={idx} className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span className="font-bold text-slate-900">{item.title}</span>
                </div>
                <p className="text-slate-600 pl-6 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
