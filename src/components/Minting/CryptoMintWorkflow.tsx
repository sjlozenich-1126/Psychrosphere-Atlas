import React, { useState } from "react";
import {
  Coins,
  ShieldCheck,
  AlertOctagon,
  CheckCircle2,
  Lock,
  ArrowRight,
  Sparkles,
  FileCheck,
} from "lucide-react";

export const CryptoMintWorkflow: React.FC = () => {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [hasLegalParent, setHasLegalParent] = useState<boolean>(true);
  const [compliancePassed, setCompliancePassed] = useState<boolean>(true);

  const steps = [
    {
      step: 0,
      name: "Design Boundary",
      stratum: "L2 / Design Lab",
      color: "border-slate-300 text-slate-700 bg-slate-100",
      desc: "Mark all credit and minting schemas as DESIGN LAB until independent legal authorization is finalized.",
    },
    {
      step: 1,
      name: "Identity & Issuer Capacity",
      stratum: "S01 + S02/S03",
      color: "border-emerald-200 text-emerald-800 bg-emerald-50",
      desc: "Validate identity, corporate charter, and board resolution. Genomic data verifies identity files only.",
    },
    {
      step: 2,
      name: "Legal Parent Instrument (GATE)",
      stratum: "S03 Required",
      color: "border-amber-200 text-amber-800 bg-amber-50",
      isGate: true,
      desc: "HARD STOP GATE: Must cite enabling statute, trust deed, or license. Biological S01 standing does not grant monetary minting rights by itself.",
    },
    {
      step: 3,
      name: "Unit & Policy Specification",
      stratum: "L4 Methodology",
      color: "border-slate-200 text-slate-800 bg-slate-50",
      desc: "Define supply rule, algorithmic stability, collateral backing, pause vectors, and upgrade paths in Design Lab.",
    },
    {
      step: 4,
      name: "Roles & Multi-Sig Keys",
      stratum: "S04 Operators",
      color: "border-blue-200 text-blue-800 bg-blue-50",
      desc: "Configure 3-of-5 hardware key signers for minter, pauser, and custodian roles with air-gapped custody.",
    },
    {
      step: 5,
      name: "Provenance Mirror",
      stratum: "S06 Ledger",
      color: "border-purple-200 text-purple-800 bg-purple-50",
      desc: "Hash contract bytecode, parameter spec, and deployer address into append-only S06 ledger.",
    },
    {
      step: 6,
      name: "Compliance Gate (AML/KYC)",
      stratum: "S03/S04 + S08",
      color: "border-amber-200 text-amber-800 bg-amber-50",
      isGate: true,
      desc: "Verify sanctions screening, AML/KYC identity attestations, and relevant securities regulatory filings.",
    },
    {
      step: 7,
      name: "Testnet Dry Run",
      stratum: "L4-L5 Rehearsal",
      color: "border-teal-200 text-teal-800 bg-teal-50",
      desc: "Execute complete rehearsal of minting, pause, burn, and emergency handover on isolated testnet.",
    },
    {
      step: 8,
      name: "Mainnet Issuance",
      stratum: "L5 Execution",
      color: "border-emerald-200 text-emerald-800 bg-emerald-50",
      desc: "Deploy smart contracts and execute initial authorized minting under multi-sig oversight.",
    },
    {
      step: 9,
      name: "Ongoing Control & Audit",
      stratum: "S04 + S06 Mint Log",
      color: "border-slate-200 text-slate-800 bg-slate-50",
      desc: "Log every transaction hash, reserve ratio adjustment, and supply event permanently to S06.",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">
            Crypto Minting & Issuance Workflow (Design Lane)
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Ten-step architectural design pipeline for tokenized credit and digital assets mapped directly to Strata and Operational Levels.
          </p>
        </div>

        <div className="flex items-center space-x-3 text-xs">
          <label className="flex items-center space-x-1.5 bg-slate-50 px-3 py-1.5 rounded border border-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={hasLegalParent}
              onChange={(e) => setHasLegalParent(e.target.checked)}
              className="rounded text-amber-500"
            />
            <span className="text-slate-700 font-medium">S03 Legal Parent Granted</span>
          </label>
          <label className="flex items-center space-x-1.5 bg-slate-50 px-3 py-1.5 rounded border border-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={compliancePassed}
              onChange={(e) => setCompliancePassed(e.target.checked)}
              className="rounded text-amber-500"
            />
            <span className="text-slate-700 font-medium">AML/KYC Passed</span>
          </label>
        </div>
      </div>

      {/* Step Progress Visualizer */}
      <div className="bg-white border border-slate-200 p-6 rounded-lg shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">
            Pipeline Simulator (Step 0 to 9)
          </h2>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentStep((prev) => Math.max(0, prev - 1))}
              disabled={currentStep === 0}
              className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 disabled:opacity-40 rounded text-xs font-semibold cursor-pointer"
            >
              Previous Step
            </button>
            <button
              onClick={() => {
                if (currentStep === 2 && !hasLegalParent) return;
                if (currentStep === 6 && !compliancePassed) return;
                setCurrentStep((prev) => Math.min(9, prev + 1));
              }}
              disabled={currentStep === 9}
              className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white disabled:opacity-40 rounded text-xs font-semibold flex items-center space-x-1 cursor-pointer transition-colors"
            >
              <span>Next Step</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Step Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {steps.map((st) => {
            const isCurrent = currentStep === st.step;
            const isPassed = currentStep > st.step;
            const isBlocked = (st.step > 2 && !hasLegalParent) || (st.step > 6 && !compliancePassed);

            return (
              <div
                key={st.step}
                onClick={() => {
                  if (st.step > 2 && !hasLegalParent) return;
                  if (st.step > 6 && !compliancePassed) return;
                  setCurrentStep(st.step);
                }}
                className={`p-3.5 rounded-lg border text-left transition-all cursor-pointer ${
                  isCurrent
                    ? "bg-slate-50 border-amber-500 ring-2 ring-amber-500/20 shadow-md"
                    : isPassed
                    ? "bg-slate-50/50 border-slate-200 hover:bg-slate-50"
                    : isBlocked
                    ? "bg-slate-100/40 border-slate-200 opacity-40 cursor-not-allowed"
                    : "bg-white border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="w-5 h-5 rounded-sm bg-slate-900 text-white flex items-center justify-center font-mono font-bold text-[10px]">
                    {st.step}
                  </span>
                  <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${st.color}`}>
                    {st.stratum}
                  </span>
                </div>
                <div className="text-xs font-bold text-slate-900">{st.name}</div>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-3 leading-relaxed">{st.desc}</p>
              </div>
            );
          })}
        </div>

        {/* Gate Warning Notice if Blocked */}
        {!hasLegalParent && currentStep >= 2 && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-lg flex items-center space-x-3 text-xs text-rose-800">
            <AlertOctagon className="w-6 h-6 text-rose-600 flex-shrink-0" />
            <div>
              <strong className="block font-bold">HARD STOP: No S03 Legal Parent Instrument Detected</strong>
              <span>
                Tokens cannot proceed to L5 Mainnet Issuance without an explicit statutory charter, license, or
                contractual trust deed. Package must remain in L2/L4 Design Lab.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
