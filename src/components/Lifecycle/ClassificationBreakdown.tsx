import React from "react";
import { SystemLifecycleEntity, SystemActionVerb } from "../../types";
import { STRATA, LEVELS } from "../../data/authorityData";
import { STRATA_WEIGHTS, LEVEL_FACTORS } from "../../utils/authorityFormula";
import {
  Layers,
  Scale,
  ShieldCheck,
  ArrowRight,
  Calculator,
  FolderLock,
  Building2,
  FileCheck2,
  FileText,
  Clock,
  Sparkles,
  ExternalLink,
} from "lucide-react";

interface ClassificationBreakdownProps {
  entity: SystemLifecycleEntity;
  lastExecutedVerb?: SystemActionVerb | null;
  onExecuteNextStep: (targetVerb: SystemActionVerb) => void;
  onOpenCaseFile?: () => void;
}

export const ClassificationBreakdown: React.FC<ClassificationBreakdownProps> = ({
  entity,
  lastExecutedVerb,
  onExecuteNextStep,
  onOpenCaseFile,
}) => {
  const stratumMeta = STRATA.find(
    (s) => s.id.toUpperCase() === entity.stratum.toUpperCase() || `S${s.n}` === entity.stratum
  );
  const levelMeta = LEVELS.find(
    (l) => l.short.toUpperCase() === entity.level.toUpperCase() || String(l.id) === entity.level.replace("L", "")
  );
  const stratumWeight = STRATA_WEIGHTS[entity.stratum]?.weight ?? 0.75;
  const levelFactor = LEVEL_FACTORS[entity.level]?.factor ?? 0.8;
  const computedPower = Math.round(stratumWeight * levelFactor * 100);

  // Determine next prescribed verb based on entity standing and nextStep description
  const getPrescribedNextVerb = (): { verb: SystemActionVerb; label: string; explanation: string } => {
    const stepText = (entity.nextStep || "").toLowerCase();

    if (stepText.includes("categorize") || (!entity.branch && entity.stratum)) {
      return {
        verb: "Categorize",
        label: "Categorize Jurisdictional Branch & Domain",
        explanation: "Assign institutional branch (Fiduciary, Executive, Judicial) and operational domain.",
      };
    }
    if (stepText.includes("appoint") || stepText.includes("commission") || stepText.includes("holder")) {
      return {
        verb: "Appoint / Determine",
        label: "Appoint Authorized Official / Fiduciary",
        explanation: "Commission title, issue deed of appointment, and anchor fiduciary standing.",
      };
    }
    if (stepText.includes("approve") || stepText.includes("audit") || stepText.includes("statutory") || stepText.includes("loper bright")) {
      return {
        verb: "Approve / Deny",
        label: "Execute Statutory Audit & Determination",
        explanation: "Audit parent statutory grant under Loper Bright precedent and render determination.",
      };
    }
    if (stepText.includes("balance") || stepText.includes("bedrock") || stepText.includes("constraint")) {
      return {
        verb: "Balance",
        label: "Execute Constitutional Balancing",
        explanation: "Harmonize with foundational S01/S02 organic treaties and zero-sum hierarchy rules.",
      };
    }
    if (stepText.includes("issue") || stepText.includes("mandate") || stepText.includes("patent")) {
      return {
        verb: "Issue",
        label: "Formally Issue Cryptographic Instrument",
        explanation: "Finalize multi-sig approvals and seal sovereign mandate into execution.",
      };
    }
    if (stepText.includes("reorganize") || stepText.includes("succession") || entity.status === "REVOKED") {
      return {
        verb: "Reorganize",
        label: "Reorganize Succession & Institutional Tree",
        explanation: "Restructure governance, update trust indentures, and reassign lineage rights.",
      };
    }
    // Default flow sequence
    if (lastExecutedVerb === "Create") {
      return {
        verb: "Classify",
        label: "Classify Placement Coordinates",
        explanation: "Verify mathematical strata weight and operational level factor.",
      };
    }
    if (lastExecutedVerb === "Classify") {
      return {
        verb: "Categorize",
        label: "Categorize Jurisdictional Branch",
        explanation: "Bind entity to institutional branch and operational domain.",
      };
    }
    if (lastExecutedVerb === "Categorize") {
      return {
        verb: "Appoint / Determine",
        label: "Appoint Designated Fiduciary",
        explanation: "Establish authorized subject identity and legal standing.",
      };
    }
    if (lastExecutedVerb === "Appoint / Determine") {
      return {
        verb: "Approve / Deny",
        label: "Submit for Statutory Audit",
        explanation: "Audit parent statutory authority and render approval determination.",
      };
    }
    if (lastExecutedVerb === "Approve / Deny") {
      return {
        verb: "Issue",
        label: "Formally Issue Sovereign Mandate",
        explanation: "Issue authenticated instrument with cryptographic seal.",
      };
    }

    return {
      verb: "Issue",
      label: "Proceed to Issue Instrument",
      explanation: "Finalize authority review and execute formal issuance.",
    };
  };

  const nextAction = getPrescribedNextVerb();

  return (
    <div className="bg-white border border-slate-200 rounded-lg p-4 sm:p-5 shadow-sm space-y-4">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center space-x-2">
          <div className="w-7 h-7 rounded bg-slate-900 text-white flex items-center justify-center shrink-0">
            <Layers className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Classification & Authority Standing Breakdown
            </h3>
            <span className="text-[11px] text-slate-500">
              Placement coordinates for <strong>{entity.title}</strong> [{entity.id}]
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold border border-slate-200">
            {entity.targetType}
          </span>
          <span
            className={`text-xs font-bold px-2.5 py-0.5 rounded font-mono ${
              entity.status === "APPROVED" || entity.status === "ACCEPTED"
                ? "bg-emerald-100 text-emerald-800"
                : entity.status === "REVOKED" || entity.status === "DENIED"
                ? "bg-rose-100 text-rose-800"
                : "bg-slate-100 text-slate-800"
            }`}
          >
            {entity.status}
          </span>
        </div>
      </div>

      {/* Grid of Classification Coordinate Blocks */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
        {/* Stratum Block */}
        <div className="p-3 bg-slate-50 rounded border border-slate-200 space-y-1">
          <div className="flex items-center justify-between text-[10px] text-slate-500 uppercase font-semibold">
            <span>Stratum</span>
            <span className="font-mono text-slate-700">Wt: {stratumWeight}</span>
          </div>
          <div className="text-sm font-bold text-slate-900 font-mono">
            {entity.stratum}
          </div>
          <div className="text-[11px] text-slate-600 truncate" title={stratumMeta?.name}>
            {stratumMeta?.name || "Structural Stratum"}
          </div>
          <div className="text-[10px] text-slate-500 font-mono">
            {entity.stratum === "S01" || entity.stratum === "S02" ? "Bedrock Invariant" : "Derived Authority"}
          </div>
        </div>

        {/* Level Block */}
        <div className="p-3 bg-slate-50 rounded border border-slate-200 space-y-1">
          <div className="flex items-center justify-between text-[10px] text-slate-500 uppercase font-semibold">
            <span>Operational Level</span>
            <span className="font-mono text-slate-700">Factor: {levelFactor}</span>
          </div>
          <div className="text-sm font-bold text-slate-900 font-mono">
            {entity.level}
          </div>
          <div className="text-[11px] text-slate-600 truncate" title={levelMeta?.name}>
            {levelMeta?.name || "Operational Tier"}
          </div>
          <div className="text-[10px] text-slate-500">
            {levelMeta?.domain || levelMeta?.op || "Operational Tier"}
          </div>
        </div>

        {/* Power Metric & Formula Score */}
        <div className="p-3 bg-slate-50 rounded border border-slate-200 space-y-1">
          <div className="flex items-center justify-between text-[10px] text-slate-500 uppercase font-semibold">
            <span>Power Metric</span>
            <Calculator className="w-3 h-3 text-slate-400" />
          </div>
          <div className="text-sm font-bold text-slate-900 font-mono">
            {entity.powerMetric} / 100
          </div>
          <div className="text-[10px] text-slate-600 font-mono">
            Weight({stratumWeight}) * Factor({levelFactor})
          </div>
          <div className="text-[10px] text-slate-500 truncate">
            {entity.formulaCalculation || "Placement Formula"}
          </div>
        </div>

        {/* Core Vault Destination */}
        <div className="p-3 bg-slate-50 rounded border border-slate-200 space-y-1">
          <div className="flex items-center justify-between text-[10px] text-slate-500 uppercase font-semibold">
            <span>Target Vault</span>
            <FolderLock className="w-3 h-3 text-slate-400" />
          </div>
          <div className="text-xs font-bold text-slate-900 truncate">
            {entity.vault}
          </div>
          <div className="text-[10px] text-slate-600">
            Branch: <strong>{entity.branch || "General Sovereign"}</strong>
          </div>
          <div className="text-[10px] text-slate-500">
            Holder: {entity.holder}
          </div>
        </div>
      </div>

      {/* Mathematical Breakdown Formula Detail */}
      <div className="p-3 bg-slate-900 text-white rounded-lg text-xs space-y-1 font-mono">
        <div className="flex items-center justify-between text-slate-400 text-[10px] uppercase tracking-wider">
          <span className="flex items-center space-x-1">
            <Calculator className="w-3 h-3 text-emerald-400" />
            <span>Mathematical Placement Algorithm</span>
          </span>
          <span>Computed: {computedPower} Pts</span>
        </div>
        <p className="text-slate-200 text-[11px] leading-relaxed">
          Score = Round( StratumWeight({stratumWeight}) * LevelFactor({levelFactor}) * 100 ) = {computedPower} Power Units.
        </p>
        <div className="text-[10px] text-slate-400 pt-0.5">
          Effective Bedrock Invariance: {entity.stratum === "S01" || entity.stratum === "S02" ? "100% Non-Contingent" : "Subordinate to S01/S02 Bedrock"}.
        </div>
      </div>

      {/* Interactive Prescribed Next Step Callout with Clickable Action Button */}
      <div className="p-4 bg-slate-900 text-white rounded-lg space-y-3 shadow-sm border border-slate-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-slate-300 text-xs font-bold uppercase tracking-wider">
            <ArrowRight className="w-4 h-4 text-emerald-400" />
            <span>Prescribed Next Operational Step</span>
          </div>
          <span className="text-[10px] font-mono bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800/60 font-semibold">
            Ready to Execute
          </span>
        </div>

        <div className="text-xs text-slate-200 leading-relaxed">
          <strong className="text-white block mb-0.5">{nextAction.label}</strong>
          <span>{entity.nextStep || nextAction.explanation}</span>
        </div>

        {/* Action Buttons to directly execute or open Case File */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => onExecuteNextStep(nextAction.verb)}
            className="flex-1 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-bold flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-sm hover:scale-[1.01]"
          >
            <span>Execute Next Step: {nextAction.verb}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {onOpenCaseFile && (
            <button
              type="button"
              onClick={onOpenCaseFile}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors cursor-pointer border border-slate-700"
            >
              <FileText className="w-3.5 h-3.5 text-slate-300" />
              <span>Open Case File Dossier</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
