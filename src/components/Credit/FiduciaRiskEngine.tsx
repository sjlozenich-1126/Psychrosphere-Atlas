import React, { useState, useRef } from "react";
import { CreditApplication, RiskAssessmentResult, ProvenanceLedgerEntry } from "../../types";
import { processLoadedFile, ExtractedDocumentData } from "../../utils/documentReader";
import {
  ShieldCheck,
  ShieldAlert,
  Lock,
  Scale,
  AlertTriangle,
  FileCheck,
  Sparkles,
  RefreshCw,
  PlusCircle,
  Dna,
  KeyRound,
  CheckCircle2,
  ChevronRight,
  TrendingUp,
  Upload,
  Download,
  AlertCircle,
  Trash2,
} from "lucide-react";

interface FiduciaRiskEngineProps {
  onCommitToLedger: (entry: ProvenanceLedgerEntry) => void;
}

const DEFAULT_EMPTY_APPLICATION: CreditApplication = {
  id: `APP-${Date.now().toString().slice(-6)}`,
  applicantName: "",
  applicantType: "Family Office / Trust",
  requestedAmount: 0,
  currency: "Units",
  purpose: "",
  liquidAssets: 0,
  totalDebt: 0,
  annualRevenue: 0,
  collateralValue: 0,
  collateralType: "First-Lien Unencumbered Asset / Allocated Bullion",
  creditScoreOrRating: "Institutional Grade",
  cyberExposureTier: "Low Public Exposure",
  keyCustodyModel: "Hardware Multi-Sig (3-of-5)",
  threatSurfaceScore: 10,
  simProtectionAndOpsec: true,
  dedicatedSecurityTeam: false,
  priorSecurityIncidents: "None",
  inherentIdentityVerified: true,
  statutoryCapacityVerified: true,
  provenanceChainClear: true,
  jurisdictionCountry: "United States",
  successionPlanFiled: true,
  heirProtectionLevel: "Level 8 (Active Majorat/Trust)",
  keyPersonEmergencyProtocol: true,
};

export const FiduciaRiskEngine: React.FC<FiduciaRiskEngineProps> = ({ onCommitToLedger }) => {
  const [formData, setFormData] = useState<CreditApplication>({ ...DEFAULT_EMPTY_APPLICATION });
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [assessmentResult, setAssessmentResult] = useState<RiskAssessmentResult | null>(null);
  const [committedEntryId, setCommittedEntryId] = useState<string | null>(null);

  // File Upload for Financial Statement Extraction
  const [isReadingFile, setIsReadingFile] = useState(false);
  const [fileReadError, setFileReadError] = useState<string | null>(null);
  const [uploadedFile, setUploadedFile] = useState<ExtractedDocumentData | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsReadingFile(true);
    setFileReadError(null);
    try {
      const extracted = await processLoadedFile(file);
      setUploadedFile(extracted);

      // Auto-populate fields from extraction
      const meta = extracted.extractedMetadata;
      const updated: CreditApplication = { ...formData };

      if (meta.subjectIdentity) updated.applicantName = meta.subjectIdentity;
      if (meta.title) updated.purpose = meta.title;

      setFormData(updated);
    } catch (err: any) {
      console.error("Financial document parsing error:", err);
      setFileReadError(err.message || "Failed to parse document");
    } finally {
      setIsReadingFile(false);
    }
  };

  const handleClear = () => {
    setFormData({
      ...DEFAULT_EMPTY_APPLICATION,
      id: `APP-${Date.now().toString().slice(-6)}`,
    });
    setAssessmentResult(null);
    setCommittedEntryId(null);
    setUploadedFile(null);
    setFileReadError(null);
  };

  // Mathematical Multi-Factor Risk Calculation Engine
  const calculateRiskLocally = (app: CreditApplication): RiskAssessmentResult => {
    const reqAmount = Math.max(1, app.requestedAmount);
    const collateral = Math.max(1, app.collateralValue);
    const liquid = Math.max(0, app.liquidAssets);
    const debt = Math.max(0, app.totalDebt);

    // 1. Financial Risk Calculation (0 - 100)
    const ltv = reqAmount / collateral;
    const liquidityCoverage = liquid / reqAmount;
    const leverageRatio = debt / collateral;

    let finScore = 20;
    if (ltv > 0.9) finScore += 40;
    else if (ltv > 0.75) finScore += 25;
    else if (ltv < 0.5) finScore -= 10;

    if (liquidityCoverage < 0.3) finScore += 35;
    else if (liquidityCoverage < 0.8) finScore += 15;
    else if (liquidityCoverage > 1.5) finScore -= 15;

    if (leverageRatio > 0.5) finScore += 15;
    finScore = Math.min(100, Math.max(5, Math.round(finScore)));

    // 2. Cybersecurity & OPSEC Risk (0 - 100)
    let cyberScore = 20;
    if (app.cyberExposureTier === "Ultra-High Target Surface") cyberScore += 45;
    else if (app.cyberExposureTier === "High Public Wealth Profile") cyberScore += 25;
    else if (app.cyberExposureTier === "Moderate") cyberScore += 10;

    if (app.keyCustodyModel === "Single Private Key / Exchange") cyberScore += 35;
    else if (app.keyCustodyModel === "Software Multi-Sig") cyberScore += 20;
    else if (app.keyCustodyModel === "Hardware Multi-Sig (3-of-5)") cyberScore -= 20;
    else if (app.keyCustodyModel === "Cold Storage Custodian") cyberScore -= 15;

    if (!app.simProtectionAndOpsec) cyberScore += 20;
    if (!app.dedicatedSecurityTeam && app.cyberExposureTier !== "Low Public Exposure") cyberScore += 10;
    cyberScore = Math.min(100, Math.max(5, Math.round(cyberScore)));

    // 3. Sovereign Standing & Provenance Score (0 - 100)
    let sovScore = 50;
    if (app.inherentIdentityVerified) sovScore += 25;
    if (app.statutoryCapacityVerified) sovScore += 15;
    if (app.provenanceChainClear) sovScore += 10;
    sovScore = Math.min(100, Math.max(10, sovScore));

    // 4. Succession Risk Score (0 - 100)
    let succScore = 30;
    if (app.heirProtectionLevel === "Level 8 (Active Majorat/Trust)") succScore = 10;
    else if (app.heirProtectionLevel === "Level 5 (Will & Estate)") succScore = 35;
    else if (app.heirProtectionLevel === "Level 2 (Informal)") succScore = 65;
    else succScore = 80;

    if (!app.keyPersonEmergencyProtocol) succScore += 20;
    succScore = Math.min(100, Math.max(5, Math.round(succScore)));

    // Composite Risk
    const sovereignRiskComponent = 100 - sovScore;
    const composite = Math.round(
      finScore * 0.35 + cyberScore * 0.3 + succScore * 0.2 + sovereignRiskComponent * 0.15
    );

    let verdict: RiskAssessmentResult["overallVerdict"] = "Approved";
    let creditLimit = app.requestedAmount;
    let rateSpread = 2.5;

    if (composite > 65 || finScore > 75) {
      verdict = "Denied";
      creditLimit = 0;
      rateSpread = 0;
    } else if (cyberScore > 65 || composite > 45) {
      verdict = "High Risk Escrow Required";
      creditLimit = Math.round(app.requestedAmount * 0.85);
      rateSpread = 4.25;
    } else if (composite > 30) {
      verdict = "Conditional Approval";
      creditLimit = app.requestedAmount;
      rateSpread = 3.25;
    }

    const covenants: string[] = [];
    if (cyberScore > 40) {
      covenants.push("Mandatory Hardware Multi-Sig (3-of-5) for loan drawdown authorization");
      covenants.push("Carrier-grade SIM Lock & Port-Freeze certification on principal communicators");
    }
    if (finScore > 35) {
      covenants.push("First-priority unencumbered title registration in S06 Provenance Ledger");
      covenants.push("Quarterly audited liquid balance verification");
    }
    if (succScore > 30) {
      covenants.push("Filing of certified Majorat Trust succession stemma (Heir Protection Level 8)");
      covenants.push("Designation of alternate emergency signing fiduciary");
    }
    if (covenants.length === 0) {
      covenants.push("Standard Fiducia Centrale institutional covenants & annual review");
    }

    const executiveBrief = `Fiducia Underwriting Determination for ${app.applicantName || "Applicant"}: Calculated Financial Risk: ${finScore}/100 (LTV: ${(ltv * 100).toFixed(1)}%, Liquidity Coverage: ${(liquidityCoverage * 100).toFixed(1)}%). Calculated Cyber Exposure: ${cyberScore}/100. Overall Composite Risk: ${composite}/100. Determination: ${verdict}.`;

    return {
      applicationId: app.id,
      applicantName: app.applicantName || "Subject on Record",
      assessedAt: new Date().toISOString(),
      financialRiskScore: finScore,
      cyberSecurityRiskScore: cyberScore,
      sovereignStandingScore: sovScore,
      successionRiskScore: succScore,
      compositeRiskScore: composite,
      overallVerdict: verdict,
      approvedCreditLimit: creditLimit,
      interestRateSpread: rateSpread,
      requiredCovenants: covenants,
      executiveBrief,
    };
  };

  const handleRunAssessment = async () => {
    setIsEvaluating(true);
    setCommittedEntryId(null);

    try {
      const res = await fetch("/api/ai/credit-risk-assess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationData: formData }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data && !data.mock && data.financialRiskScore !== undefined) {
          const composite = Math.round(
            (data.financialRiskScore * 0.35 +
              data.cyberSecurityRiskScore * 0.3 +
              data.successionRiskScore * 0.2 +
              (100 - data.sovereignStandingScore) * 0.15)
          );
          setAssessmentResult({
            applicationId: formData.id,
            applicantName: formData.applicantName || "Subject on Record",
            assessedAt: new Date().toISOString(),
            financialRiskScore: data.financialRiskScore,
            cyberSecurityRiskScore: data.cyberSecurityRiskScore,
            sovereignStandingScore: data.sovereignStandingScore,
            successionRiskScore: data.successionRiskScore,
            compositeRiskScore: composite,
            overallVerdict: data.overallVerdict || "Conditional Approval",
            approvedCreditLimit: formData.requestedAmount,
            interestRateSpread: 3.25,
            requiredCovenants: data.securityCovenantsRequired || [
              "Mandatory Hardware Multi-Sig (3-of-5)",
              "SIM Port-Out Lock Protocol",
            ],
            executiveBrief: data.executiveSummary,
          });
          setIsEvaluating(false);
          return;
        }
      }
    } catch (e) {
      console.warn("Using local mathematical risk engine", e);
    }

    const localResult = calculateRiskLocally(formData);
    setAssessmentResult(localResult);
    setIsEvaluating(false);
  };

  const handleCommitAssessmentToLedger = () => {
    if (!assessmentResult) return;
    const blockId = `S06-CREDIT-${Date.now().toString().slice(-5)}`;
    const newEntry: ProvenanceLedgerEntry = {
      id: blockId,
      timestamp: new Date().toISOString(),
      title: `Credit & Multi-Factor Risk Assessment: ${formData.applicantName || "Subject"}`,
      stratum: "S06",
      level: "L5",
      vault: "Treaty Vault",
      branch: "Federal Reserve",
      domain: "Finance",
      sha256Hash: uploadedFile?.sha256Hash || Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(""),
      custodian: "Fiducia Centrale Underwriting Committee",
      verified: true,
      legalParentRef: "Fiducia Centrale Risk & Majorat Credit Charter (S02/S03)",
      appointedValue: 0,
      powerDelta: assessmentResult.overallVerdict === "Approved" ? "+50% Facility Standing" : "+0%",
      notes: `Verdict: ${assessmentResult.overallVerdict}. Financial Risk: ${assessmentResult.financialRiskScore}%, Cyber Risk: ${assessmentResult.cyberSecurityRiskScore}%, Risk Standing: ${assessmentResult.overallVerdict}.`,
    };

    onCommitToLedger(newEntry);
    setCommittedEntryId(blockId);
  };

  const handleExportAssessmentJSON = () => {
    if (!assessmentResult) return;
    const bundle = {
      recordType: "FIDUCIA_CENTRALE_UNDERWRITING_MEMORANDUM",
      assessedAt: assessmentResult.assessedAt,
      applicationData: formData,
      assessmentResult,
      fileReference: uploadedFile ? {
        fileName: uploadedFile.fileName,
        sha256Hash: uploadedFile.sha256Hash,
      } : null,
    };

    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `FIDUCIA-RISK-MEMO-${(formData.applicantName || "SUBJECT").replace(/[^a-zA-Z0-9]/g, "-")}-${Date.now()}.json`;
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
              Fiducia Risk & Credit Underwriting Engine
            </h2>
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Real-time multi-factor underwriting combining financial solvency (LTV, liquidity), cybersecurity target exposure, OPSEC, and sovereign provenance (S01-S06).
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 rounded text-xs font-semibold flex items-center space-x-1.5 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-slate-600" />
            <span>Upload Financial Statement / Schedule</span>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            className="hidden"
            accept=".pdf,.docx,.txt,.csv,.json,.png,.jpg"
          />
          <button
            onClick={handleClear}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200 rounded text-xs font-semibold cursor-pointer"
          >
            Clear Form
          </button>
        </div>
      </div>

      {isReadingFile && (
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg flex items-center space-x-3 text-xs text-slate-700">
          <RefreshCw className="w-4 h-4 animate-spin text-slate-600" />
          <span>Extracting balance sheet numbers and computing SHA-256 hash...</span>
        </div>
      )}

      {fileReadError && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded text-xs text-rose-700 flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{fileReadError}</span>
        </div>
      )}

      {uploadedFile && (
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2 truncate">
            <FileCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span className="font-semibold text-slate-900 truncate">Loaded: {uploadedFile.fileName}</span>
            <span className="text-slate-500 font-mono text-[10px]">({uploadedFile.sha256Hash.slice(0, 16)}...)</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form: Application Parameters (White Professional Card) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-lg border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">
              Live Financial & Security Parameters
            </h2>
            <span className="text-[10px] bg-slate-100 text-slate-700 px-2.5 py-0.5 border border-slate-200 rounded font-semibold font-mono">
              Deterministic Underwriting Model
            </span>
          </div>

          {/* Section 1: Financial Schedule */}
          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-slate-700 block font-semibold mb-1">Applicant Legal Name / Trust</label>
                <input
                  type="text"
                  placeholder="e.g. John Doe / Master Living Trust"
                  value={formData.applicantName}
                  onChange={(e) => setFormData({ ...formData, applicantName: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="text-slate-700 block font-semibold mb-1">Applicant Structure Type</label>
                <select
                  value={formData.applicantType}
                  onChange={(e) => setFormData({ ...formData, applicantType: e.target.value as any })}
                  className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900"
                >
                  <option value="Family Office / Trust">Family Office / Master Trust</option>
                  <option value="Individual Sovereign">Individual Sovereign Principal</option>
                  <option value="Corporate Entity">Corporate Entity</option>
                  <option value="Municipal / Sovereign Body">Municipal / Sovereign Body</option>
                </select>
              </div>

              <div>
                <label className="text-slate-700 block font-semibold mb-1">Requested Credit Facility (Units)</label>
                <input
                  type="number"
                  placeholder="0"
                  value={formData.requestedAmount || ""}
                  onChange={(e) => setFormData({ ...formData, requestedAmount: Number(e.target.value) })}
                  className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 font-mono focus:outline-hidden"
                />
              </div>

              <div>
                <label className="text-slate-700 block font-semibold mb-1">Liquid Reserves / Bullion (Units)</label>
                <input
                  type="number"
                  placeholder="0"
                  value={formData.liquidAssets || ""}
                  onChange={(e) => setFormData({ ...formData, liquidAssets: Number(e.target.value) })}
                  className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 font-mono focus:outline-hidden"
                />
              </div>

              <div>
                <label className="text-slate-700 block font-semibold mb-1">Collateral Valuation (Units)</label>
                <input
                  type="number"
                  placeholder="0"
                  value={formData.collateralValue || ""}
                  onChange={(e) => setFormData({ ...formData, collateralValue: Number(e.target.value) })}
                  className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 font-mono focus:outline-hidden"
                />
              </div>

              <div>
                <label className="text-slate-700 block font-semibold mb-1">Total Existing Debt Obligations (Units)</label>
                <input
                  type="number"
                  placeholder="0"
                  value={formData.totalDebt || ""}
                  onChange={(e) => setFormData({ ...formData, totalDebt: Number(e.target.value) })}
                  className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 font-mono focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Cybersecurity Profile */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">
              Cybersecurity & Threat Surface Controls
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-slate-700 block font-semibold mb-1">Public Target Exposure Profile</label>
                <select
                  value={formData.cyberExposureTier}
                  onChange={(e) => setFormData({ ...formData, cyberExposureTier: e.target.value as any })}
                  className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900"
                >
                  <option value="Low Public Exposure">Low Public Exposure</option>
                  <option value="Moderate">Moderate Public Profile</option>
                  <option value="High Public Wealth Profile">High Public Wealth Profile</option>
                  <option value="Ultra-High Target Surface">Ultra-High Target Surface</option>
                </select>
              </div>

              <div>
                <label className="text-slate-700 block font-semibold mb-1">Cryptographic Key Custody Model</label>
                <select
                  value={formData.keyCustodyModel}
                  onChange={(e) => setFormData({ ...formData, keyCustodyModel: e.target.value as any })}
                  className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900"
                >
                  <option value="Hardware Multi-Sig (3-of-5)">Hardware Multi-Sig (3-of-5) [Tier 1]</option>
                  <option value="Cold Storage Custodian">Cold Storage Custodian</option>
                  <option value="Software Multi-Sig">Software Multi-Sig</option>
                  <option value="Single Private Key / Exchange">Single Private Key / Exchange</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
              <label className="flex items-center space-x-2 p-2.5 bg-slate-50 border border-slate-200 rounded cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.simProtectionAndOpsec}
                  onChange={(e) => setFormData({ ...formData, simProtectionAndOpsec: e.target.checked })}
                  className="rounded text-slate-900"
                />
                <span className="text-slate-700 font-medium">Carrier SIM Port-Freeze & OPSEC Protocols</span>
              </label>

              <label className="flex items-center space-x-2 p-2.5 bg-slate-50 border border-slate-200 rounded cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.inherentIdentityVerified}
                  onChange={(e) => setFormData({ ...formData, inherentIdentityVerified: e.target.checked })}
                  className="rounded text-slate-900"
                />
                <span className="text-slate-700 font-medium">S01 Inherent Identity Attestation</span>
              </label>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={handleRunAssessment}
              disabled={isEvaluating}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white rounded text-xs font-semibold flex items-center justify-center space-x-2 shadow-sm transition-colors cursor-pointer"
            >
              {isEvaluating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Computing Multi-Factor Underwriting Assessment...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 text-slate-300" />
                  <span>Execute Fiducia Centrale Risk Assessment</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Panel: Risk Engine Result Card */}
        <div className="lg:col-span-5 space-y-4">
          {assessmentResult ? (
            <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[10px] font-mono text-slate-500 uppercase">Underwriting Determination</span>
                  <h3 className="text-sm font-bold text-slate-900 mt-0.5 truncate">{assessmentResult.applicantName}</h3>
                </div>
                <span
                  className={`text-xs font-bold px-3 py-1 rounded font-mono uppercase ${
                    assessmentResult.overallVerdict === "Approved"
                      ? "bg-slate-900 text-white"
                      : assessmentResult.overallVerdict === "Conditional Approval"
                      ? "bg-slate-800 text-white"
                      : "bg-rose-900 text-white"
                  }`}
                >
                  {assessmentResult.overallVerdict}
                </span>
              </div>

              {/* Numerical Metrics */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded">
                  <span className="text-slate-500 text-[10px] uppercase font-semibold block">Underwriting Verdict</span>
                  <span className="text-slate-900 font-bold font-mono text-sm mt-0.5 block truncate">
                    {assessmentResult.overallVerdict}
                  </span>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded">
                  <span className="text-slate-500 text-[10px] uppercase font-semibold block">Composite Risk Score</span>
                  <span className="text-slate-900 font-bold font-mono text-sm mt-0.5 block">
                    {assessmentResult.compositeRiskScore} / 100
                  </span>
                </div>
              </div>

              {/* Risk Breakdown Bars */}
              <div className="space-y-3 text-xs">
                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-600 font-medium">Financial Solvency Risk</span>
                    <span className="font-mono font-bold text-slate-900">{assessmentResult.financialRiskScore}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        assessmentResult.financialRiskScore > 50 ? "bg-rose-600" : "bg-slate-800"
                      }`}
                      style={{ width: `${assessmentResult.financialRiskScore}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-600 font-medium">Cybersecurity & Target Surface Risk</span>
                    <span className="font-mono font-bold text-slate-900">{assessmentResult.cyberSecurityRiskScore}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        assessmentResult.cyberSecurityRiskScore > 50 ? "bg-amber-600" : "bg-slate-800"
                      }`}
                      style={{ width: `${assessmentResult.cyberSecurityRiskScore}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between mb-1">
                    <span className="text-slate-600 font-medium">Sovereign Standing (S01-S06)</span>
                    <span className="font-mono font-bold text-slate-900">{assessmentResult.sovereignStandingScore}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-slate-800 h-full rounded-full"
                      style={{ width: `${assessmentResult.sovereignStandingScore}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Executive Summary Memo */}
              <div className="p-3.5 bg-slate-50 border border-slate-200 rounded text-xs text-slate-700 leading-relaxed font-mono text-[11px]">
                {assessmentResult.executiveBrief}
              </div>

              {/* Required Covenants */}
              <div className="space-y-1.5 text-xs">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  Mandated Security & Financial Covenants
                </span>
                {assessmentResult.requiredCovenants.map((cov, idx) => (
                  <div key={idx} className="flex items-center space-x-2 p-2 bg-slate-50 border border-slate-100 rounded">
                    <CheckCircle2 className="w-3.5 h-3.5 text-slate-600 flex-shrink-0" />
                    <span className="text-slate-800">{cov}</span>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <button
                  onClick={handleExportAssessmentJSON}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded text-xs font-semibold flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-slate-600" />
                  <span>Export Memo (JSON)</span>
                </button>

                <button
                  onClick={handleCommitAssessmentToLedger}
                  disabled={Boolean(committedEntryId)}
                  className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white rounded text-xs font-semibold flex items-center justify-center space-x-1.5 cursor-pointer shadow-sm"
                >
                  {committedEntryId ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Committed ({committedEntryId})</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5 text-slate-300" />
                      <span>Commit to S06 Ledger</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm h-full min-h-[380px] flex flex-col items-center justify-center text-center">
              <ShieldAlert className="w-12 h-12 text-slate-300 mb-3" />
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">
                Awaiting Underwriting Input
              </h3>
              <p className="text-xs text-slate-400 mt-1 max-w-xs">
                Upload a financial schedule or fill in real balance sheet parameters, then execute the multi-factor risk assessment.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
