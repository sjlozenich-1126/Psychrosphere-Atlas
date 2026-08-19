import React, { useState } from "react";
import { AuthorityAuditQuery } from "../../types";
import { HISTORICAL_AUDIT_PRESETS } from "../../data/initialLedgerData";
import {
  Scale,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  FileCheck2,
  Sparkles,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  Gavel,
  BookOpen,
} from "lucide-react";

export const AuthorityAuditor: React.FC = () => {
  const [selectedCase, setSelectedCase] = useState<AuthorityAuditQuery>(HISTORICAL_AUDIT_PRESETS[0]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [auditResult, setAuditResult] = useState<any>(null);

  // Form input state for live act testing
  const [agencyName, setAgencyName] = useState(selectedCase.actor);
  const [actTitle, setActTitle] = useState(selectedCase.actTitle);
  const [actStratum, setActStratum] = useState(selectedCase.claimedStratum);
  const [claimedParent, setClaimedParent] = useState(selectedCase.parentStatute);
  const [details, setDetails] = useState(selectedCase.factPattern);

  const handleSelectCase = (c: AuthorityAuditQuery) => {
    setSelectedCase(c);
    setAgencyName(c.actor);
    setActTitle(c.actTitle);
    setActStratum(c.claimedStratum);
    setClaimedParent(c.parentStatute);
    setDetails(c.factPattern);
    setAuditResult(null);
  };

  const handleRunAudit = async () => {
    setIsAnalyzing(true);
    try {
      const res = await fetch("/api/ai/authority-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          administrativeAct: actTitle,
          exercisingAgency: agencyName,
          actStratum,
          claimedParentGrant: claimedParent,
          details,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setAuditResult(data);
      } else {
        throw new Error("Audit service unavailable");
      }
    } catch (e) {
      console.warn("AI audit offline, using deterministic rules", e);
      // Fallback local logic
      const isUltraVires =
        actTitle.toLowerCase().includes("freeze") ||
        actTitle.toLowerCase().includes("lockout") ||
        claimedParent.toLowerCase().includes("no explicit");

      setAuditResult({
        finding: isUltraVires ? "Ultra Vires Defect Detected" : "Legitimate Statutory Delegation",
        defectType: isUltraVires ? "Void ab Initio (Total Absence of Power)" : "None",
        judicialReviewStandard: "Loper Bright de novo Judicial Review (No Chevron Deference)",
        apa706Compliance: isUltraVires
          ? "VIOLATION: Arbitrary, capricious, and beyond statutory jurisdiction"
          : "COMPLIANT: Within express legislative boundary",
        remedy: isUltraVires
          ? "Immediate injunctive relief under Ex Parte Young; administrative decree vacated"
          : "Administrative action sustained within statutory parameters",
        summary: `Authority analysis reveals that ${agencyName}'s execution of '${actTitle}' ${
          isUltraVires
            ? "lacks an express authorizing parent instrument under S03, making the exercise ultra vires and void ab initio."
            : "is traceable to an unbroken chain of statutory and constitutional parent instruments."
        }`,
      });
    }
    setIsAnalyzing(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">
            Authority Verification & Ultra Vires Audit Suite
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Trace administrative decrees (S04) to statutory parent grants (S03) and constitutional origins (S02).
            Enforces <em>Loper Bright</em> de novo review.
          </p>
        </div>
        <span className="text-[10px] bg-amber-50 text-amber-700 px-2.5 py-1 border border-amber-200 rounded font-semibold whitespace-nowrap">
          Jurisdictional Tracer Active
        </span>
      </div>

      {/* Preset Case Switcher */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {HISTORICAL_AUDIT_PRESETS.map((c) => {
          const isSelected = selectedCase.id === c.id;
          const isDefect = c.actTitle.toLowerCase().includes("freeze") || c.actTitle.toLowerCase().includes("cancellation");
          return (
            <button
              key={c.id}
              onClick={() => handleSelectCase(c)}
              className={`p-4 rounded-lg border text-left transition-all ${
                isSelected
                  ? "bg-white border-amber-500 shadow-md ring-2 ring-amber-500/20"
                  : "bg-white border-slate-200 hover:border-slate-300 shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">{c.actTitle}</span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                    isDefect
                      ? "bg-rose-50 text-rose-700 border border-rose-200"
                      : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  }`}
                >
                  {isDefect ? "Ultra Vires Risk" : "Statutory Delegation"}
                </span>
              </div>
              <div className="mt-2 text-xs text-slate-600 font-mono line-clamp-1">
                Actor: {c.actor}
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Inputs (White Card) */}
        <div className="lg:col-span-6 bg-white p-6 rounded-lg border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 border-b border-slate-100 pb-3">
            Administrative Act Parameters
          </h2>

          <div className="space-y-3 text-xs">
            <div>
              <label className="text-slate-700 block font-semibold mb-1">Exercising Agency / Body</label>
              <input
                type="text"
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden focus:border-slate-500"
              />
            </div>

            <div>
              <label className="text-slate-700 block font-semibold mb-1">Administrative Act / Decree</label>
              <input
                type="text"
                value={actTitle}
                onChange={(e) => setActTitle(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden focus:border-slate-500"
              />
            </div>

            <div>
              <label className="text-slate-700 block font-semibold mb-1">Claimed Statutory / Charter Parent</label>
              <input
                type="text"
                value={claimedParent}
                onChange={(e) => setClaimedParent(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden focus:border-slate-500"
              />
            </div>

            <div>
              <label className="text-slate-700 block font-semibold mb-1">Act Context & Fact Pattern</label>
              <textarea
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden focus:border-slate-500"
              />
            </div>

            <button
              onClick={handleRunAudit}
              disabled={isAnalyzing}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold flex items-center justify-center space-x-2 transition-colors cursor-pointer shadow-sm"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Auditing Source-of-Power Chain...</span>
                </>
              ) : (
                <>
                  <Scale className="w-4 h-4 text-amber-400" />
                  <span>Verify Legitimacy & Ultra Vires Status</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Audit Results (High Contrast Slate-900 Card) */}
        <div className="lg:col-span-6 space-y-4">
          {auditResult ? (
            <div className="bg-slate-900 text-white p-6 rounded-lg shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">
                  Judicial Audit Verdict
                </h2>
                <span
                  className={`text-xs font-bold px-2.5 py-1 rounded uppercase ${
                    auditResult.finding.includes("Ultra Vires")
                      ? "bg-rose-950 text-rose-300 border border-rose-800"
                      : "bg-emerald-950 text-emerald-300 border border-emerald-800"
                  }`}
                >
                  {auditResult.finding}
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-slate-800 rounded border border-slate-700">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                    Legal Defect Classification
                  </span>
                  <p className="text-amber-300 font-bold mt-0.5">{auditResult.defectType}</p>
                </div>

                <div className="p-3 bg-slate-800 rounded border border-slate-700">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                    APA § 706 & Loper Bright Standard
                  </span>
                  <p className="text-slate-200 mt-0.5">{auditResult.apa706Compliance}</p>
                </div>

                <div className="p-3 bg-slate-800 rounded border border-slate-700">
                  <span className="text-slate-400 block text-[10px] uppercase font-semibold">
                    Recommended Legal Standing & Remedy
                  </span>
                  <p className="text-slate-300 mt-0.5">{auditResult.remedy}</p>
                </div>

                <div className="p-3 bg-slate-950/60 rounded border border-slate-800 text-slate-300 leading-relaxed text-[11px]">
                  {auditResult.summary}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm h-full min-h-[300px] flex flex-col items-center justify-center text-center">
              <Scale className="w-12 h-12 text-slate-300 mb-3" />
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">
                Awaiting Audit Execution
              </h3>
              <p className="text-xs text-slate-400 mt-1 max-w-xs">
                Select a precedent case or specify an administrative act to audit its statutory and constitutional parentage.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
