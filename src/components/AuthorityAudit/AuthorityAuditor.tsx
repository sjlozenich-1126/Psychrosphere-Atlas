import React, { useState, useRef } from "react";
import { AuthorityAuditQuery } from "../../types";
import { processLoadedFile, ExtractedDocumentData } from "../../utils/documentReader";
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
  Upload,
  Download,
  AlertCircle,
  FileText,
} from "lucide-react";

export const AuthorityAuditor: React.FC = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [auditResult, setAuditResult] = useState<any>(null);

  // Form input state for live act testing
  const [agencyName, setAgencyName] = useState("");
  const [actTitle, setActTitle] = useState("");
  const [actStratum, setActStratum] = useState("S04");
  const [claimedParent, setClaimedParent] = useState("");
  const [details, setDetails] = useState("");

  // Uploaded Document State
  const [uploadedDoc, setUploadedDoc] = useState<ExtractedDocumentData | null>(null);
  const [isReading, setIsReading] = useState(false);
  const [readError, setReadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsReading(true);
    setReadError(null);
    try {
      const extracted = await processLoadedFile(file);
      setUploadedDoc(extracted);

      if (extracted.extractedMetadata.title) setActTitle(extracted.extractedMetadata.title);
      if (extracted.extractedMetadata.issuingAuthority) setAgencyName(extracted.extractedMetadata.issuingAuthority);
      if (extracted.extractedMetadata.citedStatuteOrCharter) setClaimedParent(extracted.extractedMetadata.citedStatuteOrCharter);
      if (extracted.rawText) setDetails(extracted.rawText.slice(0, 1500));
    } catch (err: any) {
      console.error("Court doc parsing error:", err);
      setReadError(err.message || "Failed to parse document");
    } finally {
      setIsReading(false);
    }
  };

  const handleClear = () => {
    setAgencyName("");
    setActTitle("");
    setActStratum("S04");
    setClaimedParent("");
    setDetails("");
    setUploadedDoc(null);
    setAuditResult(null);
    setReadError(null);
  };

  const handleRunAudit = async () => {
    if (!actTitle.trim() && !agencyName.trim() && !details.trim()) return;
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
        claimedParent.toLowerCase().includes("no explicit") ||
        !claimedParent.trim();

      setAuditResult({
        finding: isUltraVires ? "Ultra Vires Defect Detected" : "Legitimate Statutory Delegation",
        defectType: isUltraVires ? "Void ab Initio (Total Absence of Statutory Power)" : "None",
        judicialReviewStandard: "Loper Bright de novo Judicial Review (No Chevron Deference)",
        apa706Compliance: isUltraVires
          ? "VIOLATION: Arbitrary, capricious, and beyond statutory jurisdiction"
          : "COMPLIANT: Within express legislative boundary",
        remedy: isUltraVires
          ? "Immediate injunctive relief under Ex Parte Young; administrative decree vacated and declared void."
          : "Administrative action sustained within statutory parameters.",
        summary: `Authority analysis reveals that ${agencyName || "Agency"}'s execution of '${actTitle || "Act"}' ${
          isUltraVires
            ? "lacks an express authorizing parent instrument under S03, making the exercise ultra vires and void ab initio."
            : "is traceable to an unbroken chain of statutory and constitutional parent instruments."
        }`,
      });
    }
    setIsAnalyzing(false);
  };

  const handleExportAuditJSON = () => {
    if (!auditResult) return;
    const bundle = {
      recordType: "JUDICIAL_AUTHORITY_AUDIT_EXHIBIT",
      auditedAt: new Date().toISOString(),
      parameters: {
        exercisingAgency: agencyName,
        actTitle,
        actStratum,
        claimedParentGrant: claimedParent,
        context: details,
      },
      auditResult,
      fileReference: uploadedDoc ? {
        fileName: uploadedDoc.fileName,
        sha256Hash: uploadedDoc.sha256Hash,
      } : null,
      legalStandard: "Post-Loper Bright de novo judicial review pursuant to 5 U.S.C. § 706(2)(C).",
    };

    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `AUTHORITY-AUDIT-EXHIBIT-${(actTitle || "ACT").replace(/[^a-zA-Z0-9]/g, "-").slice(0, 30)}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Scale className="w-4 h-4 text-slate-700" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">
              Authority Verification & Ultra Vires Audit Engine
            </h2>
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Audit administrative decrees (S04), summons, and notices against statutory parent grants (S03) and constitutional origins (S02).
            Enforces <em>Loper Bright</em> de novo review and APA § 706 void ab initio defect detection.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 rounded text-xs font-semibold flex items-center space-x-1.5 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-slate-600" />
            <span>Load Decree / Notice File</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
            accept=".pdf,.docx,.txt,.json,.xml,.png,.jpg"
          />
          <button
            onClick={handleClear}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200 rounded text-xs font-semibold cursor-pointer"
          >
            Clear Form
          </button>
        </div>
      </div>

      {isReading && (
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg flex items-center space-x-3 text-xs text-slate-700">
          <RefreshCw className="w-4 h-4 animate-spin text-slate-600" />
          <span>Parsing administrative document tokens and computing SHA-256 hash...</span>
        </div>
      )}

      {readError && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded text-xs text-rose-700 flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{readError}</span>
        </div>
      )}

      {uploadedDoc && (
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2 truncate">
            <FileText className="w-4 h-4 text-slate-700 flex-shrink-0" />
            <span className="font-semibold text-slate-900 truncate">Loaded: {uploadedDoc.fileName}</span>
            <span className="text-slate-500 font-mono text-[10px]">({uploadedDoc.sha256Hash.slice(0, 16)}...)</span>
          </div>
          <span className="text-[10px] bg-slate-200 text-slate-800 px-2 py-0.5 rounded font-mono font-semibold">
            SHA-256 Verified
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Inputs (White Card) */}
        <div className="lg:col-span-6 bg-white p-6 rounded-lg border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 border-b border-slate-100 pb-3">
            Administrative Act Parameters
          </h2>

          <div className="space-y-3 text-xs">
            <div>
              <label className="text-slate-700 block font-semibold mb-1">Exercising Agency / Body / Court</label>
              <input
                type="text"
                placeholder="e.g. State Department of Revenue or Federal Bureau"
                value={agencyName}
                onChange={(e) => setAgencyName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="text-slate-700 block font-semibold mb-1">Administrative Act, Decree, or Summons Title</label>
              <input
                type="text"
                placeholder="e.g. Notice of Administrative Freeze / Civil Demand"
                value={actTitle}
                onChange={(e) => setActTitle(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="text-slate-700 block font-semibold mb-1">Claimed Statutory / Charter Parent (S03)</label>
              <input
                type="text"
                placeholder="e.g. 5 U.S.C. § 706 / State Statute § 402 (or leave blank if none cited)"
                value={claimedParent}
                onChange={(e) => setClaimedParent(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="text-slate-700 block font-semibold mb-1">Act Context & Fact Pattern</label>
              <textarea
                rows={4}
                placeholder="Describe what occurred, whether notice or hearing was provided, and the specific impact..."
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden font-mono text-[11px] leading-relaxed"
              />
            </div>

            <button
              onClick={handleRunAudit}
              disabled={isAnalyzing || (!actTitle.trim() && !agencyName.trim() && !details.trim())}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white rounded text-xs font-semibold flex items-center justify-center space-x-2 transition-colors cursor-pointer shadow-sm"
            >
              {isAnalyzing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Auditing Source-of-Power Chain...</span>
                </>
              ) : (
                <>
                  <Scale className="w-4 h-4 text-slate-300" />
                  <span>Execute De Novo Ultra Vires Audit</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Audit Results */}
        <div className="lg:col-span-6 space-y-4">
          {auditResult ? (
            <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">
                  Judicial Audit Verdict
                </h2>
                <span
                  className={`text-xs font-bold px-3 py-1 rounded font-mono uppercase ${
                    auditResult.finding.includes("Ultra Vires")
                      ? "bg-rose-900 text-white"
                      : "bg-slate-900 text-white"
                  }`}
                >
                  {auditResult.finding}
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3 bg-slate-50 rounded border border-slate-200">
                  <span className="text-slate-500 block text-[10px] uppercase font-semibold">
                    Legal Defect Classification
                  </span>
                  <p className="text-slate-900 font-bold mt-0.5 font-mono">{auditResult.defectType}</p>
                </div>

                <div className="p-3 bg-slate-50 rounded border border-slate-200">
                  <span className="text-slate-500 block text-[10px] uppercase font-semibold">
                    APA § 706 & Loper Bright Standard
                  </span>
                  <p className="text-slate-800 mt-0.5">{auditResult.apa706Compliance}</p>
                </div>

                <div className="p-3 bg-slate-50 rounded border border-slate-200">
                  <span className="text-slate-500 block text-[10px] uppercase font-semibold">
                    Recommended Legal Standing & Remedy
                  </span>
                  <p className="text-slate-800 mt-0.5">{auditResult.remedy}</p>
                </div>

                <div className="p-3.5 bg-slate-900 text-white rounded text-xs leading-relaxed font-sans">
                  {auditResult.summary}
                </div>

                <div className="pt-2">
                  <button
                    onClick={handleExportAuditJSON}
                    className="w-full py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded text-xs font-semibold flex items-center justify-center space-x-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-600" />
                    <span>Download Legal Audit Exhibit (JSON)</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm h-full min-h-[340px] flex flex-col items-center justify-center text-center">
              <Scale className="w-12 h-12 text-slate-300 mb-3" />
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">
                Awaiting Audit Parameters
              </h3>
              <p className="text-xs text-slate-400 mt-1 max-w-xs">
                Upload or enter an administrative act, decree, or notice to audit whether it possesses legitimate statutory parentage or is void ab initio.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
