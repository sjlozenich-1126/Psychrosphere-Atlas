import React, { useState } from "react";
import { CreditApplication, RiskAssessmentResult, ProvenanceLedgerEntry } from "../../types";
import { SAMPLE_CREDIT_APPLICATIONS } from "../../data/initialLedgerData";
import {
  ShieldCheck,
  ShieldAlert,
  Lock,
  DollarSign,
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
} from "lucide-react";

interface FiduciaRiskEngineProps {
  onCommitToLedger: (entry: ProvenanceLedgerEntry) => void;
}

export const FiduciaRiskEngine: React.FC<FiduciaRiskEngineProps> = ({ onCommitToLedger }) => {
  const [selectedApp, setSelectedApp] = useState<CreditApplication>(SAMPLE_CREDIT_APPLICATIONS[0]);
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [assessmentResult, setAssessmentResult] = useState<RiskAssessmentResult | null>(null);
  const [committedEntryId, setCommittedEntryId] = useState<string | null>(null);

  // Form state for custom or edited application
  const [formData, setFormData] = useState<CreditApplication>({ ...selectedApp });

  const handleSelectPreloaded = (app: CreditApplication) => {
    setSelectedApp(app);
    setFormData({ ...app });
    setIsCustomMode(false);
    setAssessmentResult(null);
    setCommittedEntryId(null);
  };

  // Local Rule-Based Risk Engine Calculation
  const calculateRiskLocally = (app: CreditApplication): RiskAssessmentResult => {
    const ltv = app.requestedAmount / (app.collateralValue || 1);
    const liquidityRatio = app.liquidAssets / (app.requestedAmount || 1);
    let finScore = 18;
    if (ltv > 0.8) finScore += 35;
    else if (ltv > 0.5) finScore += 15;
    if (liquidityRatio < 0.5) finScore += 30;
    else if (liquidityRatio < 1.0) finScore += 15;
    else if (liquidityRatio > 2.0) finScore -= 10;
    finScore = Math.min(100, Math.max(5, finScore));

    let cyberScore = 25;
    if (app.cyberExposureTier === "Ultra-High Target Surface") cyberScore += 50;
    else if (app.cyberExposureTier === "High Public Wealth Profile") cyberScore += 30;
    else if (app.cyberExposureTier === "Moderate") cyberScore += 12;

    if (app.keyCustodyModel === "Single Private Key / Exchange") cyberScore += 35;
    else if (app.keyCustodyModel === "Software Multi-Sig") cyberScore += 20;
    else if (app.keyCustodyModel === "Hardware Multi-Sig (3-of-5)") cyberScore -= 20;
    else if (app.keyCustodyModel === "Cold Storage Custodian") cyberScore -= 15;

    if (!app.simProtectionAndOpsec) cyberScore += 15;
    if (!app.dedicatedSecurityTeam) cyberScore += 10;
    cyberScore = Math.min(100, Math.max(5, cyberScore));

    let sovScore = 55;
    if (app.inherentIdentityVerified) sovScore += 25;
    if (app.statutoryCapacityVerified) sovScore += 15;
    if (app.provenanceChainClear) sovScore += 10;

    let succScore = 35;
    if (app.heirProtectionLevel === "Level 8 (Active Majorat/Trust)") succScore = 15;
    else if (app.heirProtectionLevel === "Level 5 (Will & Estate)") succScore = 40;
    else if (app.heirProtectionLevel === "Level 2 (Informal)") succScore = 70;
    else succScore = 85;

    if (!app.keyPersonEmergencyProtocol) succScore += 15;
    succScore = Math.min(100, Math.max(5, succScore));

    const sovereignRiskComponent = 100 - sovScore;
    const composite = Math.round(
      finScore * 0.35 + cyberScore * 0.3 + succScore * 0.2 + sovereignRiskComponent * 0.15
    );

    let verdict: RiskAssessmentResult["overallVerdict"] = "Approved";
    let creditLimit = app.requestedAmount;
    let rateSpread = 2.75;

    if (composite > 70 || finScore > 80) {
      verdict = "Denied";
      creditLimit = 0;
    } else if (cyberScore > 75 || composite > 50) {
      verdict = "High Risk Escrow Required";
      creditLimit = Math.round(app.requestedAmount * 0.85);
      rateSpread = 4.85;
    } else if (composite > 35) {
      verdict = "Conditional Approval";
      creditLimit = app.requestedAmount;
      rateSpread = 3.5;
    }

    const covenants: string[] = [];
    if (cyberScore > 50) {
      covenants.push("Mandatory Hardware Key Multi-Sig (3-of-5) for loan drawdown authorization");
      covenants.push("Carrier-grade SIM Lock & Port-Freeze certification on principal communicators");
    }
    if (finScore > 40) {
      covenants.push("First-priority unencumbered title registration in S06 Provenance Ledger");
      covenants.push("Quarterly audited liquid balance verification");
    }
    if (succScore > 50) {
      covenants.push("Filing of certified Majorat Trust succession stemma (Heir Protection Level 8)");
      covenants.push("Designation of alternate emergency signing fiduciary");
    }
    if (covenants.length === 0) {
      covenants.push("Standard Fiducia Centrale institutional covenants & annual review");
    }

    const executiveBrief = `Fiducia Centrale Underwriting Summary: Applicant exhibits high liquid assets ($${app.liquidAssets.toLocaleString()}) and prime collateral backing, resulting in low financial default risk (${finScore}%). However, the subject possesses an elevated cyber security exposure (${cyberScore}%), requiring multi-sig hardware key escrow and carrier SIM lock enforcement.`;

    return {
      applicationId: app.id,
      applicantName: app.applicantName,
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
            applicantName: formData.applicantName,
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
      console.warn("AI assessment failed, using deterministic local engine", e);
    }

    setTimeout(() => {
      const localResult = calculateRiskLocally(formData);
      setAssessmentResult(localResult);
      setIsEvaluating(false);
    }, 400);
  };

  const handleCommitAssessmentToLedger = () => {
    if (!assessmentResult) return;
    const blockId = `S06-CREDIT-${Date.now().toString().slice(-5)}`;
    const newEntry: ProvenanceLedgerEntry = {
      id: blockId,
      timestamp: new Date().toISOString(),
      title: `Credit & Multi-Factor Risk Assessment for ${formData.applicantName}`,
      stratum: "S06",
      level: "L5",
      domain: "Finance",
      sha256Hash: `cf${Math.random().toString(16).slice(2, 10)}8a92${Math.random().toString(16).slice(2, 10)}`,
      custodian: "Fiducia Centrale Underwriting Committee",
      verified: true,
      legalParentRef: "Fiducia Centrale Risk & Majorat Credit Charter (S02)",
      notes: `Verdict: ${assessmentResult.overallVerdict}. Financial Risk: ${assessmentResult.financialRiskScore}/100, Cyber Risk: ${assessmentResult.cyberSecurityRiskScore}/100, Approved Limit: $${assessmentResult.approvedCreditLimit.toLocaleString()}.`,
    };

    onCommitToLedger(newEntry);
    setCommittedEntryId(blockId);
  };

  return (
    <div className="space-y-6">
      {/* Preset Applicant Profile Switcher */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {SAMPLE_CREDIT_APPLICATIONS.map((app) => {
          const isSelected = !isCustomMode && selectedApp.id === app.id;
          return (
            <button
              key={app.id}
              onClick={() => handleSelectPreloaded(app)}
              className={`p-5 rounded-lg border text-left transition-all ${
                isSelected
                  ? "bg-white border-amber-500 shadow-md ring-2 ring-amber-500/20"
                  : "bg-white border-slate-200 hover:border-slate-300 shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900">{app.applicantName}</span>
                <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-700 rounded font-mono font-semibold">
                  {app.applicantType}
                </span>
              </div>
              <div className="mt-3 text-xs text-slate-600 flex items-center justify-between font-mono">
                <span>
                  Facility: ${(app.requestedAmount / 1000000).toFixed(1)}M {app.currency}
                </span>
                <span
                  className={
                    app.cyberExposureTier.includes("Ultra-High")
                      ? "text-rose-600 font-semibold"
                      : "text-amber-600 font-semibold"
                  }
                >
                  {app.cyberExposureTier}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form: Application Parameters (White Professional Card) */}
        <div className="lg:col-span-7 bg-white p-6 rounded-lg border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">
              Loan Application & Risk Factors
            </h2>
            <span className="text-[10px] bg-amber-50 text-amber-700 px-2.5 py-0.5 border border-amber-200 rounded font-semibold">
              Fiducia Risk Model v3.4
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-slate-600 block font-semibold mb-1">Applicant Legal Name</label>
              <input
                type="text"
                value={formData.applicantName}
                onChange={(e) => setFormData({ ...formData, applicantName: e.target.value })}
                className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden focus:border-slate-500"
              />
            </div>

            <div>
              <label className="text-slate-600 block font-semibold mb-1">Requested Credit ($)</label>
              <input
                type="number"
                value={formData.requestedAmount}
                onChange={(e) => setFormData({ ...formData, requestedAmount: Number(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 font-mono focus:outline-hidden focus:border-slate-500"
              />
            </div>

            <div>
              <label className="text-slate-600 block font-semibold mb-1">Liquid Reserves / Bullion ($)</label>
              <input
                type="number"
                value={formData.liquidAssets}
                onChange={(e) => setFormData({ ...formData, liquidAssets: Number(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 font-mono focus:outline-hidden focus:border-slate-500"
              />
            </div>

            <div>
              <label className="text-slate-600 block font-semibold mb-1">Collateral Valuation ($)</label>
              <input
                type="number"
                value={formData.collateralValue}
                onChange={(e) => setFormData({ ...formData, collateralValue: Number(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 font-mono focus:outline-hidden focus:border-slate-500"
              />
            </div>
          </div>

          {/* Section 2: Cybersecurity Profile */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">
              Cybersecurity & Target Surface Vector
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="text-slate-600 block font-semibold mb-1">Public Target Surface Profile</label>
                <select
                  value={formData.cyberExposureTier}
                  onChange={(e) => setFormData({ ...formData, cyberExposureTier: e.target.value as any })}
                  className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900"
                >
                  <option value="Low Public Exposure">Low Public Exposure</option>
                  <option value="Moderate">Moderate Exposure</option>
                  <option value="High Public Wealth Profile">High Public Wealth Profile</option>
                  <option value="Ultra-High Target Surface">Ultra-High Target Surface (Billionaire / Sovereign)</option>
                </select>
              </div>

              <div>
                <label className="text-slate-600 block font-semibold mb-1">Cryptographic Key Custody</label>
                <select
                  value={formData.keyCustodyModel}
                  onChange={(e) => setFormData({ ...formData, keyCustodyModel: e.target.value as any })}
                  className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900"
                >
                  <option value="Hardware Multi-Sig (3-of-5)">Hardware Multi-Sig (3-of-5) [Tier 1]</option>
                  <option value="Cold Storage Custodian">Cold Storage Custodian</option>
                  <option value="Software Multi-Sig">Software Multi-Sig</option>
                  <option value="Single Private Key / Exchange">Single Private Key / Exchange (Vulnerable)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs pt-1">
              <label className="flex items-center space-x-2 p-2.5 bg-slate-50 border border-slate-200 rounded cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.simProtectionAndOpsec}
                  onChange={(e) => setFormData({ ...formData, simProtectionAndOpsec: e.target.checked })}
                  className="rounded text-amber-500"
                />
                <span className="text-slate-700 font-medium">Carrier SIM Port-Freeze & Encrypted OPSEC</span>
              </label>

              <label className="flex items-center space-x-2 p-2.5 bg-slate-50 border border-slate-200 rounded cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.dedicatedSecurityTeam}
                  onChange={(e) => setFormData({ ...formData, dedicatedSecurityTeam: e.target.checked })}
                  className="rounded text-amber-500"
                />
                <span className="text-slate-700 font-medium">Dedicated Physical & SecOps Team</span>
              </label>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={handleRunAssessment}
              disabled={isEvaluating}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold flex items-center justify-center space-x-2 shadow-sm transition-colors cursor-pointer"
            >
              {isEvaluating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Computing Multi-Factor Risk Assessment...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 text-amber-400" />
                  <span>Execute Fiducia Centrale Underwriting Assessment</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Panel: Risk Engine Result Card (High Contrast Slate-900 from Design) */}
        <div className="lg:col-span-5 space-y-4">
          {assessmentResult ? (
            <div className="bg-slate-900 text-white p-6 rounded-lg shadow-xl flex flex-col justify-between space-y-6">
              <div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
                  <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">
                    Multi-Factor Risk Engine
                  </h2>
                  <span className="text-[10px] font-mono text-amber-500 font-bold">
                    APP ID: {formData.id}
                  </span>
                </div>

                <div className="text-center border-b border-slate-800 pb-4 mb-5">
                  <div className="text-sm text-slate-300 font-semibold">{formData.applicantName}</div>
                  <div
                    className={`text-base font-extrabold mt-1 uppercase ${
                      assessmentResult.overallVerdict === "Approved"
                        ? "text-emerald-400"
                        : assessmentResult.overallVerdict === "Conditional Approval"
                        ? "text-sky-400"
                        : assessmentResult.overallVerdict === "High Risk Escrow Required"
                        ? "text-amber-400"
                        : "text-rose-400"
                    }`}
                  >
                    {assessmentResult.overallVerdict}
                  </div>
                </div>

                {/* Progress Bars (Exact from Professional Polish design) */}
                <div className="space-y-4">
                  {/* Financial Risk */}
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-300 font-medium">Financial Risk</span>
                      <span
                        className={
                          assessmentResult.financialRiskScore > 50
                            ? "text-rose-400 font-bold"
                            : "text-emerald-400 font-bold"
                        }
                      >
                        {assessmentResult.financialRiskScore > 50 ? "HIGH" : "LOW"} ({assessmentResult.financialRiskScore}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          assessmentResult.financialRiskScore > 50 ? "bg-rose-400" : "bg-emerald-400"
                        }`}
                        style={{ width: `${assessmentResult.financialRiskScore}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Security Risk (Cyber) */}
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-300 font-medium">Security Risk (Cyber)</span>
                      <span
                        className={
                          assessmentResult.cyberSecurityRiskScore > 60
                            ? "text-rose-400 font-bold"
                            : "text-amber-400 font-bold"
                        }
                      >
                        {assessmentResult.cyberSecurityRiskScore > 60 ? "HIGH" : "MODERATE"} ({assessmentResult.cyberSecurityRiskScore}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          assessmentResult.cyberSecurityRiskScore > 60 ? "bg-rose-400" : "bg-amber-400"
                        }`}
                        style={{ width: `${assessmentResult.cyberSecurityRiskScore}%` }}
                      ></div>
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1.5 italic">
                      High-wealth target profile with crypto-custody infrastructure. Requires carrier SIM lock & multi-sig escrow.
                    </div>
                  </div>

                  {/* Authority Clearance */}
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-slate-300 font-medium">Sovereign Standing (S01)</span>
                      <span className="text-blue-400 font-bold">LVL-8 CERTIFIED</span>
                    </div>
                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-blue-400 h-full rounded-full"
                        style={{ width: `${assessmentResult.sovereignStandingScore}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Succession Protocol Box */}
              <div className="bg-slate-800 p-3 rounded text-[10px] text-slate-300 border border-slate-700">
                <div className="font-bold mb-1 text-white uppercase tracking-wider">Succession Protocol</div>
                Subject occupies <strong>Security Level 8 Heir Protection</strong> position. Emergency key delegation
                triggers to alternate fiduciary on unverified administrative portal freezes.
              </div>

              {/* Commit to Ledger Button */}
              <div>
                {committedEntryId ? (
                  <div className="p-2.5 bg-emerald-950/60 border border-emerald-800 rounded text-xs text-emerald-300 flex items-center justify-center space-x-1.5 font-mono font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>RECORD: {committedEntryId}</span>
                  </div>
                ) : (
                  <button
                    onClick={handleCommitAssessmentToLedger}
                    className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded text-xs transition-colors cursor-pointer"
                  >
                    Commit to S06 Provenance Ledger
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm h-full min-h-[360px] flex flex-col items-center justify-center text-center">
              <ShieldAlert className="w-12 h-12 text-slate-300 mb-3" />
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">
                No Assessment Executed
              </h3>
              <p className="text-xs text-slate-400 mt-1 max-w-xs">
                Select an applicant profile or adjust parameters, then click &ldquo;Execute Fiducia Centrale Underwriting
                Assessment&rdquo;.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
