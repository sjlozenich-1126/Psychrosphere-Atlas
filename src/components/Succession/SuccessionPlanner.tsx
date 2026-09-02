import React, { useState, useRef } from "react";
import { SuccessionFigure } from "../../types";
import { processLoadedFile, ExtractedDocumentData } from "../../utils/documentReader";
import {
  GitBranch,
  Crown,
  Shield,
  Dna,
  FileCheck2,
  AlertTriangle,
  KeyRound,
  CheckCircle2,
  Plus,
  Trash2,
  Upload,
  Download,
  FileText,
} from "lucide-react";

export const SuccessionPlanner: React.FC = () => {
  const [figures, setFigures] = useState<SuccessionFigure[]>([]);
  const [selectedFigure, setSelectedFigure] = useState<SuccessionFigure | null>(null);
  const [activeTab, setActiveTab] = useState<"structure" | "disambiguation" | "covenants">("structure");

  // Form for creating real succession figure / trust record
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [organization, setOrganization] = useState("");
  const [branch, setBranch] = useState("Sovereign / Fiduciary");
  const [protectionLevel, setProtectionLevel] = useState(8);
  const [emergencyPowers, setEmergencyPowers] = useState("");
  const [successorName, setSuccessorName] = useState("");
  const [successorStanding, setSuccessorStanding] = useState("");

  const handleAddFigure = () => {
    if (!name.trim()) return;
    const newFig: SuccessionFigure = {
      id: `FIG-${Date.now().toString().slice(-6)}`,
      name,
      title: title || "Master Fiduciary",
      organization: organization || "Family Trust / Core",
      branch,
      currentTier: `Security Level ${protectionLevel} Authority`,
      heirProtectionLevel: protectionLevel,
      emergencyPowersCovenant:
        emergencyPowers ||
        "Incapacitation or unauthorized administrative freeze triggers immediate succession key delegation to alternate fiduciary.",
      successorCandidates: successorName
        ? [
            {
              name: successorName,
              priorityOrder: 1,
              standingEvidence: successorStanding || "Lineal / Trust Designated Successor",
              verifiedS01: true,
              stemmaStatus: "Proven Documentary Stemma",
            },
          ]
        : [],
    };

    setFigures([...figures, newFig]);
    setSelectedFigure(newFig);
    setIsAddingNew(false);
    // Reset form
    setName("");
    setTitle("");
    setOrganization("");
    setEmergencyPowers("");
    setSuccessorName("");
    setSuccessorStanding("");
  };

  const handleDeleteFigure = (id: string) => {
    const updated = figures.filter((f) => f.id !== id);
    setFigures(updated);
    if (selectedFigure?.id === id) {
      setSelectedFigure(updated[0] || null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <GitBranch className="w-4 h-4 text-slate-700" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">
              Succession Structuring & Stemma Disambiguation
            </h2>
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Position authority figures, designated successors, and fiduciary emergency key delegation protocols. Enforces Security Level 8 Heir Protection.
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
            Historical Stemma Rules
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
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-widest text-slate-500">
                Registered Authority Figures
              </div>
              <button
                onClick={() => setIsAddingNew(true)}
                className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold flex items-center space-x-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Register Figure</span>
              </button>
            </div>

            {figures.length === 0 && !isAddingNew ? (
              <div className="p-6 bg-white rounded-lg border border-slate-200 text-center space-y-2">
                <Shield className="w-8 h-8 text-slate-300 mx-auto" />
                <div className="text-xs font-bold text-slate-700">No Figures on Record</div>
                <p className="text-[11px] text-slate-400">
                  Register your principal trustee, family office head, or designated successor line.
                </p>
                <button
                  onClick={() => setIsAddingNew(true)}
                  className="mt-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded text-xs font-semibold cursor-pointer inline-flex items-center space-x-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add First Authority Figure</span>
                </button>
              </div>
            ) : (
              figures.map((fig) => {
                const isSelected = selectedFigure?.id === fig.id;
                return (
                  <div
                    key={fig.id}
                    onClick={() => {
                      setSelectedFigure(fig);
                      setIsAddingNew(false);
                    }}
                    className={`p-4 rounded-lg border transition-all cursor-pointer ${
                      isSelected
                        ? "bg-white border-slate-900 shadow-md ring-1 ring-slate-900"
                        : "bg-white border-slate-200 hover:border-slate-300 shadow-sm"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">{fig.name}</span>
                      <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-800 rounded font-semibold font-mono">
                        Level {fig.heirProtectionLevel}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-600 mt-1">{fig.title}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{fig.organization}</div>
                  </div>
                );
              })
            )}
          </div>

          {/* Right Column: Figure Details or New Registration Form */}
          <div className="lg:col-span-8 space-y-4">
            {isAddingNew ? (
              <div className="bg-white border border-slate-200 p-6 rounded-lg shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">
                    Register Real Authority Figure & Succession Protocol
                  </h3>
                  <button
                    onClick={() => setIsAddingNew(false)}
                    className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="text-slate-700 block font-semibold mb-1">Full Legal / Trustee Name</label>
                    <input
                      type="text"
                      placeholder="e.g. John Doe"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="text-slate-700 block font-semibold mb-1">Title / Office</label>
                    <input
                      type="text"
                      placeholder="e.g. Primary Trustee / Managing Director"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="text-slate-700 block font-semibold mb-1">Trust / Organization</label>
                    <input
                      type="text"
                      placeholder="e.g. Doe Living Trust"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="text-slate-700 block font-semibold mb-1">Heir Protection Level</label>
                    <select
                      value={protectionLevel}
                      onChange={(e) => setProtectionLevel(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900"
                    >
                      <option value={8}>Level 8 (Active Majorat & Multi-Sig Hardware Quorum)</option>
                      <option value={5}>Level 5 (Formal Trust / Will)</option>
                      <option value={3}>Level 3 (Corporate Bylaw Delegation)</option>
                      <option value={1}>Level 1 (Direct Individual)</option>
                    </select>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-3 text-xs">
                  <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
                    Designated Successor
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-slate-700 block font-semibold mb-1">Successor Legal Name</label>
                      <input
                        type="text"
                        placeholder="e.g. Jane Doe"
                        value={successorName}
                        onChange={(e) => setSuccessorName(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label className="text-slate-700 block font-semibold mb-1">Basis of Standing</label>
                      <input
                        type="text"
                        placeholder="e.g. First-Line Lineal Heir / Designated Co-Trustee"
                        value={successorStanding}
                        onChange={(e) => setSuccessorStanding(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
                      />
                    </div>
                  </div>
                </div>

                <div className="text-xs">
                  <label className="text-slate-700 block font-semibold mb-1">Emergency Incapacity & Delegation Covenant</label>
                  <textarea
                    rows={3}
                    placeholder="Specify conditions triggering alternate signing authority and multi-sig key transfer..."
                    value={emergencyPowers}
                    onChange={(e) => setEmergencyPowers(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden font-mono text-[11px]"
                  />
                </div>

                <button
                  onClick={handleAddFigure}
                  disabled={!name.trim()}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white rounded text-xs font-semibold flex items-center justify-center space-x-1.5 cursor-pointer shadow-sm"
                >
                  <CheckCircle2 className="w-4 h-4 text-slate-300" />
                  <span>Save Succession Figure to Registry</span>
                </button>
              </div>
            ) : selectedFigure ? (
              <div className="bg-white border border-slate-200 p-6 rounded-lg shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-[10px] font-mono text-slate-500 uppercase">{selectedFigure.branch}</span>
                    <h2 className="text-base font-bold text-slate-900">{selectedFigure.name}</h2>
                    <span className="text-xs text-slate-500">{selectedFigure.title} · {selectedFigure.organization}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded border border-slate-200 font-mono">
                      Level {selectedFigure.heirProtectionLevel}
                    </span>
                    <button
                      onClick={() => handleDeleteFigure(selectedFigure.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                      title="Delete Record"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Designated Successor Line */}
                <div className="space-y-3 text-xs">
                  <span className="font-bold text-slate-700 uppercase tracking-wider block">
                    Designated Successor Line of Standing
                  </span>
                  {selectedFigure.successorCandidates.length > 0 ? (
                    <div className="space-y-2">
                      {selectedFigure.successorCandidates.map((cand, idx) => (
                        <div
                          key={idx}
                          className="p-3 bg-slate-50 border border-slate-200 rounded flex items-center justify-between"
                        >
                          <div className="flex items-center space-x-3">
                            <span className="w-5 h-5 rounded-sm bg-slate-900 text-white flex items-center justify-center font-mono font-bold text-[10px]">
                              {cand.priorityOrder}
                            </span>
                            <div>
                              <div className="font-bold text-slate-900">{cand.name}</div>
                              <div className="text-[11px] text-slate-500">{cand.standingEvidence}</div>
                            </div>
                          </div>
                          <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-200 text-slate-800 rounded font-semibold">
                            {cand.stemmaStatus}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded text-slate-500 text-[11px]">
                      No designated successor line configured.
                    </div>
                  )}
                </div>

                {/* Emergency Handover Protocol */}
                <div className="p-4 bg-slate-900 text-white rounded-lg space-y-1.5">
                  <div className="flex items-center space-x-2 text-slate-300 text-xs font-bold uppercase tracking-wider">
                    <KeyRound className="w-4 h-4" />
                    <span>Emergency Incapacity & Signing Delegation Protocol</span>
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed font-sans">
                    {selectedFigure.emergencyPowersCovenant}
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm h-full min-h-[300px] flex flex-col items-center justify-center text-center">
                <Shield className="w-12 h-12 text-slate-300 mb-3" />
                <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">
                  Select or Register Authority Figure
                </h3>
                <p className="text-xs text-slate-400 mt-1 max-w-xs">
                  Configure real fiduciary succession matrices, designated heirs, and emergency covenants.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Disambiguation Exhibit */}
      {activeTab === "disambiguation" && (
        <div className="bg-white border border-slate-200 p-6 rounded-lg shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
              <Crown className="w-4 h-4 text-slate-700" />
              Jurisprudential Disambiguation Exhibit & Stemma Principles
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Methodological rule: Shared geographic or corporate names do not constitute shared legal lineage or unilateral transfer of sovereign public-law rights.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
              <h3 className="font-bold text-slate-900">1. Toponymic Non-Equivalence (Sayn vs. Thun)</h3>
              <p className="text-slate-600 leading-relaxed">
                Distinct territorial enfeoffments sharing an identical geographic suffix (&ldquo;Hohenstein&rdquo;) cannot merge title, allodial estates, or hereditary rights without an explicit primary treaty or inter-house covenant.
              </p>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
              <h3 className="font-bold text-slate-900">2. Allodial Estate Preservation (Quia Emptores 1290)</h3>
              <p className="text-slate-600 leading-relaxed">
                Direct tenure and unalienable allodial standing (S01/S02) cannot be subordinated by downstream administrative procedures (S04) without affirmative constitutional grant.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Heir Protection Level 8 Criteria */}
      {activeTab === "covenants" && (
        <div className="bg-white border border-slate-200 p-6 rounded-lg shadow-sm space-y-5">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wide flex items-center gap-2">
              <Shield className="w-4 h-4 text-slate-700" />
              Security Level 8 (Heir Protection) Master Checklist
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Required covenants to certify an authority figure under Security Level 8 Heir Protection.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {[
              { title: "S01 Inherent Identity & Archival Verification", desc: "Dual-source primary vital and biological records immutably anchored in S06 ledger." },
              { title: "Hardware Multi-Sig Key Infrastructure (3-of-5)", desc: "Root authority signing keys distributed across air-gapped cryptographic hardware modules." },
              { title: "Carrier SIM Port-Freeze & OPSEC Protocols", desc: "Telecom-level freeze preventing identity theft, unauthorized SIM swapping, and social engineering." },
              { title: "Formal Majorat Trust Succession Covenants", desc: "Unambiguous alternate fiduciary designation triggered on physical or legal incapacitation." },
              { title: "Venue of Record Archival Registration", desc: "Permanent anchoring in S06 append-only ledger with cross-linked case dockets." },
              { title: "Precedence Invariant Enforcement", desc: "Immunity from downstream administrative invalidation under Loper Bright standard." },
            ].map((item, idx) => (
              <div key={idx} className="p-3.5 bg-slate-50 border border-slate-200 rounded space-y-1">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-slate-700 flex-shrink-0" />
                  <span className="font-bold text-slate-900">{item.title}</span>
                </div>
                <p className="text-slate-600 pl-5 leading-relaxed text-[11px]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
