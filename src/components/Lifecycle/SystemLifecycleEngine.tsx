import React, { useState } from "react";
import {
  SystemLifecycleEntity,
  SystemActionVerb,
  AuthorityTargetType,
  CoreVaultType,
} from "../../types";
import {
  INITIAL_SYSTEM_ENTITIES,
  HISTORICAL_STRUCTURE_TEMPLATES,
  evaluateAuthorityDocument,
} from "../../utils/authorityFormula";
import {
  SlidersHorizontal,
  Plus,
  RefreshCw,
  Search,
  CheckCircle,
  XCircle,
  AlertTriangle,
  ArrowRight,
  Shield,
  Layers,
  FileText,
  Sliders,
  DollarSign,
  UserCheck,
  Building2,
  Lock,
  ChevronRight,
  Trash2,
  FolderLock,
} from "lucide-react";

export const SystemLifecycleEngine: React.FC = () => {
  const [entities, setEntities] = useState<SystemLifecycleEntity[]>(INITIAL_SYSTEM_ENTITIES);
  const [selectedEntity, setSelectedEntity] = useState<SystemLifecycleEntity | null>(
    INITIAL_SYSTEM_ENTITIES[0] || null
  );
  const [activeVerb, setActiveVerb] = useState<SystemActionVerb>("Create");
  const [searchTerm, setSearchTerm] = useState("");
  const [targetTypeFilter, setTargetTypeFilter] = useState<string>("ALL");

  // Form State for creating/reorganizing/appointing
  const [formTitle, setFormTitle] = useState("");
  const [formHolder, setFormHolder] = useState("");
  const [formIssuingBody, setFormIssuingBody] = useState("");
  const [formTargetType, setFormTargetType] = useState<AuthorityTargetType>("Power / Office");
  const [formStratum, setFormStratum] = useState("S03");
  const [formLevel, setFormLevel] = useState("L3");
  const [formBranch, setFormBranch] = useState("Federal Government");
  const [formVault, setFormVault] = useState<CoreVaultType>("Charter Repository");
  const [formValue, setFormValue] = useState<number>(10000000);
  const [formParentGrant, setFormParentGrant] = useState("");
  const [formDetails, setFormDetails] = useState("");

  const verbs: { verb: SystemActionVerb; description: string }[] = [
    { verb: "Classify", description: "Assign to 8-Strata, 5-Levels, and 6-Core Vaults" },
    { verb: "Categorize", description: "Group into institutional branches and operational domains" },
    { verb: "Appoint / Determine", description: "Designate office, title, or sovereign standing" },
    { verb: "Approve / Deny", description: "Evaluate statutory parent grant and render verdict" },
    { verb: "Balance", description: "Harmonize credit issuance against Global Debt Reduction Index (GDRI)" },
    { verb: "Issue", description: "Grant credit limits, charters, seals, or administrative capacity" },
    { verb: "Revoke", description: "Nullify ultra vires decrees, expired accreditations, or unauthorized tokens" },
    { verb: "Reorganize", description: "Restructure succession trees, fiduciaries, or multi-sig signers" },
    { verb: "Create", description: "Establish new institutional entity, trust, or charter" },
  ];

  const handleExecuteAction = () => {
    if (!formTitle && activeVerb === "Create") return;

    if (activeVerb === "Create") {
      const evaluation = evaluateAuthorityDocument({
        documentTitle: formTitle,
        documentType: formTargetType,
        rawText: formDetails || formTitle,
        issuingAuthority: formIssuingBody,
        citedStatuteOrCharter: formParentGrant,
        subjectIdentity: formHolder,
      });

      const newEntity: SystemLifecycleEntity = {
        id: `SYS-${Date.now().toString().slice(-4)}`,
        title: formTitle,
        targetType: formTargetType,
        holder: formHolder || "Designated Fiduciary",
        issuingBody: formIssuingBody || "Chartering Authority",
        stratum: evaluation.classifiedStratum,
        level: evaluation.classifiedLevel,
        branch: formBranch,
        vault: evaluation.targetVault,
        status: evaluation.decision,
        appointedValue: evaluation.appointedCreditValue || formValue,
        powerMetric: evaluation.powerScore,
        parentGrant: formParentGrant || "Direct Organic Mandate",
        effectiveDate: new Date().toISOString().split("T")[0],
        nextStep: evaluation.nextPrescribedAction,
        formulaCalculation: evaluation.mathematicalFormulaBreakdown.formulaName,
        historyLog: [
          `${new Date().toISOString().split("T")[0]}: Created and Evaluated via ${evaluation.mathematicalFormulaBreakdown.formulaName}`,
        ],
      };

      setEntities([newEntity, ...entities]);
      setSelectedEntity(newEntity);
      setFormTitle("");
      setFormDetails("");
    } else if (selectedEntity && activeVerb === "Approve / Deny") {
      const isUltraVires = selectedEntity.parentGrant.toLowerCase().includes("none") || selectedEntity.parentGrant.toLowerCase().includes("informal");
      const updatedStatus = isUltraVires ? "DENIED" : "APPROVED";
      const updatedEntity: SystemLifecycleEntity = {
        ...selectedEntity,
        status: updatedStatus,
        nextStep: isUltraVires ? "Vacate action; decree is void ab initio." : "Anchor approval in S06 ledger and issue certificatory seal.",
        historyLog: [
          ...selectedEntity.historyLog,
          `${new Date().toISOString().split("T")[0]}: Status determined as ${updatedStatus}`,
        ],
      };
      updateEntityInList(updatedEntity);
    } else if (selectedEntity && activeVerb === "Revoke") {
      const updatedEntity: SystemLifecycleEntity = {
        ...selectedEntity,
        status: "REVOKED",
        appointedValue: 0,
        powerMetric: 0,
        nextStep: "Action/accreditation revoked. File formal S08 entry to notify parties.",
        historyLog: [
          ...selectedEntity.historyLog,
          `${new Date().toISOString().split("T")[0]}: Authority/Privilege formally REVOKED`,
        ],
      };
      updateEntityInList(updatedEntity);
    } else if (selectedEntity && activeVerb === "Balance") {
      const balancedValue = Math.round(selectedEntity.appointedValue * 0.95);
      const updatedEntity: SystemLifecycleEntity = {
        ...selectedEntity,
        status: "BALANCED",
        appointedValue: balancedValue,
        nextStep: "Balances aligned with Global Debt Reduction Index (GDRI) sum-zero constraint.",
        historyLog: [
          ...selectedEntity.historyLog,
          `${new Date().toISOString().split("T")[0]}: Balanced against GDRI index to ${balancedValue.toLocaleString()} FDC`,
        ],
      };
      updateEntityInList(updatedEntity);
    } else if (selectedEntity && activeVerb === "Issue") {
      const updatedEntity: SystemLifecycleEntity = {
        ...selectedEntity,
        status: "APPROVED",
        appointedValue: selectedEntity.appointedValue + 5000000,
        nextStep: "Credit / Mandate issued. 3-of-5 hardware keyholders notified for S06 signing.",
        historyLog: [
          ...selectedEntity.historyLog,
          `${new Date().toISOString().split("T")[0]}: Issued additional credit allocation (+5,000,000 FDC)`,
        ],
      };
      updateEntityInList(updatedEntity);
    } else if (selectedEntity && activeVerb === "Reorganize") {
      const updatedEntity: SystemLifecycleEntity = {
        ...selectedEntity,
        nextStep: "Succession tree re-aligned. Enforce Security Level 8 Heir Protection.",
        historyLog: [
          ...selectedEntity.historyLog,
          `${new Date().toISOString().split("T")[0]}: Structure reorganized under majorat covenants`,
        ],
      };
      updateEntityInList(updatedEntity);
    }
  };

  const updateEntityInList = (updated: SystemLifecycleEntity) => {
    setEntities(entities.map((e) => (e.id === updated.id ? updated : e)));
    setSelectedEntity(updated);
  };

  const handleLoadHistoricalTemplates = () => {
    setEntities(HISTORICAL_STRUCTURE_TEMPLATES);
    setSelectedEntity(HISTORICAL_STRUCTURE_TEMPLATES[0]);
  };

  const filteredEntities = entities.filter((e) => {
    const matchesSearch =
      e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.holder.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.issuingBody.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = targetTypeFilter === "ALL" || e.targetType === targetTypeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <SlidersHorizontal className="w-4 h-4 text-slate-700" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">
              System Authority Lifecycle Engine
            </h2>
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Governs the complete lifecycle of structural power: <strong>Classify</strong>, <strong>Categorize</strong>, <strong>Appoint</strong>, <strong>Approve/Deny</strong>, <strong>Balance</strong>, <strong>Issue</strong>, <strong>Revoke</strong>, <strong>Reorganize</strong>, and <strong>Create</strong>.
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs font-mono">
          <span className="px-2.5 py-1 bg-slate-100 border border-slate-200 rounded text-slate-700 font-semibold">
            {entities.length} Managed Entities
          </span>
        </div>
      </div>

      {/* Lifecycle Action Verbs Selector */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm space-y-3">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Select Lifecycle Operation
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-2">
          {verbs.map((v) => {
            const isSelected = activeVerb === v.verb;
            return (
              <button
                key={v.verb}
                onClick={() => setActiveVerb(v.verb)}
                className={`p-2.5 rounded border text-left flex flex-col justify-between transition-all cursor-pointer ${
                  isSelected
                    ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                    : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span className="text-xs font-bold whitespace-nowrap">{v.verb}</span>
                <span className={`text-[9px] mt-1 line-clamp-2 leading-tight ${isSelected ? "text-slate-300" : "text-slate-500"}`}>
                  {v.description}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Engine Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Entity Registry */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-widest text-slate-500">
                Structure & Authority Registry
              </div>
              <select
                value={targetTypeFilter}
                onChange={(e) => setTargetTypeFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded px-2 py-1 text-[11px] text-slate-700"
              >
                <option value="ALL">All Categories</option>
                <option value="Power / Office">Power / Office</option>
                <option value="Accreditation">Accreditation</option>
                <option value="Title / Dignity">Title / Dignity</option>
                <option value="Currency / Credit">Currency / Credit</option>
                <option value="Birth Certificate / Identity">Birth Certificate / Identity</option>
                <option value="Social Security / Tax ID">Social Security / Tax ID</option>
                <option value="Passport / Travel Mandate">Passport / Travel Mandate</option>
                <option value="Royal Charter / Sovereign Seal">Royal Charter / Sovereign Seal</option>
                <option value="Institutional Structure / Agency">Institutional Structure / Agency</option>
              </select>
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search entities, titles, holders..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:outline-hidden focus:border-slate-400"
              />
            </div>

            <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
              {filteredEntities.length === 0 ? (
                <div className="p-6 text-center text-slate-500 text-xs border border-dashed border-slate-200 rounded-lg space-y-2">
                  <FolderLock className="w-6 h-6 text-slate-400 mx-auto stroke-1" />
                  <p className="font-semibold text-slate-700">Registry Empty</p>
                  <p className="text-[11px] text-slate-500">
                    No active authority entities. Use the "Create" operation or load historical reference structures.
                  </p>
                  <button
                    onClick={handleLoadHistoricalTemplates}
                    className="mt-1 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px] font-semibold cursor-pointer border border-slate-300"
                  >
                    Load Historical Reference Structures
                  </button>
                </div>
              ) : (
                filteredEntities.map((ent) => {
                  const isSelected = selectedEntity?.id === ent.id;
                  return (
                    <div
                      key={ent.id}
                      onClick={() => setSelectedEntity(ent)}
                      className={`p-3.5 rounded-lg border text-left transition-all cursor-pointer ${
                        isSelected
                          ? "bg-slate-50 border-slate-900 shadow-sm ring-1 ring-slate-900"
                          : "bg-white border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-mono text-slate-500 font-semibold">{ent.id}</span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                            ent.status === "APPROVED" || ent.status === "ACCEPTED"
                              ? "bg-slate-100 text-slate-800 border-slate-300"
                              : ent.status === "REVOKED" || ent.status === "DENIED"
                              ? "bg-slate-200 text-slate-900 border-slate-400 line-through"
                              : "bg-slate-50 text-slate-700 border-slate-200"
                          }`}
                        >
                          {ent.status}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-slate-900">{ent.title}</div>
                      <div className="flex items-center justify-between mt-2 text-[11px] text-slate-600">
                        <span>{ent.targetType}</span>
                        <span className="font-mono font-semibold">
                          {ent.appointedValue > 0 ? `$${ent.appointedValue.toLocaleString()} FDC` : "Non-Monetary"}
                        </span>
                      </div>
                      <div className="flex items-center space-x-2 mt-2 text-[10px] text-slate-500">
                        <span className="px-1.5 py-0.5 bg-slate-100 rounded font-mono">{ent.stratum}</span>
                        <span className="px-1.5 py-0.5 bg-slate-100 rounded font-mono">{ent.level}</span>
                        <span>{ent.vault}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Execution Form / Decision Panel */}
        <div className="lg:col-span-7 space-y-4">
          {activeVerb === "Create" ? (
            /* CREATE NEW ENTITY FORM */
            <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500">
                    Create & Authorize System Entity
                  </h3>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Establishes new power, title, accreditation, charter, or credit unit with automated mathematical placement.
                  </p>
                </div>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Entity / Structure Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Sovereign Fiduciary Trust Facility or Royal Letters Patent"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Category / Target Type</label>
                    <select
                      value={formTargetType}
                      onChange={(e) => setFormTargetType(e.target.value as AuthorityTargetType)}
                      className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
                    >
                      <option value="Power / Office">Power / Office</option>
                      <option value="Accreditation">Accreditation</option>
                      <option value="Title / Dignity">Title / Dignity</option>
                      <option value="Currency / Credit">Currency / Credit</option>
                      <option value="Birth Certificate / Identity">Birth Certificate / Identity</option>
                      <option value="Social Security / Tax ID">Social Security / Tax ID</option>
                      <option value="Passport / Travel Mandate">Passport / Travel Mandate</option>
                      <option value="Royal Charter / Sovereign Seal">Royal Charter / Sovereign Seal</option>
                      <option value="Institutional Structure / Agency">Institutional Structure / Agency</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Holder / Designated Subject</label>
                    <input
                      type="text"
                      placeholder="e.g. Shane Jonathan Lozenich or Board of Regents"
                      value={formHolder}
                      onChange={(e) => setFormHolder(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Issuing Authority / Body</label>
                    <input
                      type="text"
                      placeholder="e.g. Sovereign Majorat Board or State Bureau"
                      value={formIssuingBody}
                      onChange={(e) => setFormIssuingBody(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Cited Parent Statute or Charter</label>
                    <input
                      type="text"
                      placeholder="e.g. Art. IV § 3 cl. 2 or Enabling Charter 1647"
                      value={formParentGrant}
                      onChange={(e) => setFormParentGrant(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Context & Operational Specifications</label>
                  <textarea
                    rows={3}
                    placeholder="Describe the operational powers, limits, credit parameters, or succession covenants..."
                    value={formDetails}
                    onChange={(e) => setFormDetails(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
                  />
                </div>

                <button
                  onClick={handleExecuteAction}
                  className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold flex items-center justify-center space-x-2 transition-colors cursor-pointer shadow-sm"
                >
                  <Plus className="w-4 h-4" />
                  <span>Execute Formula Placement & Create Entity</span>
                </button>
              </div>
            </div>
          ) : !selectedEntity ? (
            <div className="bg-white p-8 rounded-lg border border-slate-200 shadow-sm text-center space-y-3">
              <Building2 className="w-8 h-8 text-slate-400 mx-auto stroke-1" />
              <h3 className="text-sm font-bold text-slate-800">No Entity Selected</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Select an entity from the registry on the left, or select "Create" above to formulate and register a new institutional structure or power grant.
              </p>
              <button
                onClick={() => setActiveVerb("Create")}
                className="px-4 py-2 bg-slate-900 text-white rounded text-xs font-semibold cursor-pointer inline-flex items-center space-x-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Create New Entity</span>
              </button>
            </div>
          ) : (
            /* DETAILED INSPECTION & VERB EXECUTION CARD */
            <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <span className="text-[10px] font-mono uppercase text-slate-500 block font-semibold">
                    {selectedEntity.targetType} · {selectedEntity.branch}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 mt-0.5">{selectedEntity.title}</h3>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 font-semibold block uppercase">Current Status</span>
                  <span className="text-xs font-bold px-2.5 py-1 bg-slate-900 text-white rounded font-mono">
                    {selectedEntity.status}
                  </span>
                </div>
              </div>

              {/* Status & Quantitative Value Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded">
                  <span className="text-slate-500 text-[10px] uppercase font-semibold block">Appointed Value</span>
                  <span className="text-slate-900 font-bold font-mono text-sm mt-0.5 block">
                    {selectedEntity.appointedValue > 0 ? `$${selectedEntity.appointedValue.toLocaleString()} FDC` : "Non-Monetary"}
                  </span>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded">
                  <span className="text-slate-500 text-[10px] uppercase font-semibold block">Power Metric</span>
                  <span className="text-slate-900 font-bold font-mono text-sm mt-0.5 block">
                    {selectedEntity.powerMetric} / 100
                  </span>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded">
                  <span className="text-slate-500 text-[10px] uppercase font-semibold block">Stratum & Level</span>
                  <span className="text-slate-900 font-bold font-mono text-sm mt-0.5 block">
                    {selectedEntity.stratum} · {selectedEntity.level}
                  </span>
                </div>

                <div className="p-3 bg-slate-50 border border-slate-200 rounded">
                  <span className="text-slate-500 text-[10px] uppercase font-semibold block">Target Vault</span>
                  <span className="text-slate-900 font-semibold text-xs mt-0.5 block truncate">
                    {selectedEntity.vault}
                  </span>
                </div>
              </div>

              {/* Prescribed Next Action Callout */}
              <div className="p-4 bg-slate-900 text-white rounded-lg space-y-1.5 shadow-sm">
                <div className="flex items-center space-x-2 text-slate-300 text-xs font-bold uppercase tracking-wider">
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                  <span>Prescribed Next Operational Step</span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed font-sans">
                  {selectedEntity.nextStep}
                </p>
              </div>

              {/* Entity Relationships & Details */}
              <div className="space-y-2 text-xs">
                <div className="p-3 bg-slate-50 rounded border border-slate-200">
                  <strong className="text-slate-700 block text-[11px] mb-0.5">Holder / Authorized Subject:</strong>
                  <span className="text-slate-900 font-medium">{selectedEntity.holder}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded border border-slate-200">
                  <strong className="text-slate-700 block text-[11px] mb-0.5">Issuing Body / Parent Grant:</strong>
                  <span className="text-slate-900 font-medium">{selectedEntity.issuingBody} — <em>{selectedEntity.parentGrant}</em></span>
                </div>
                <div className="p-3 bg-slate-50 rounded border border-slate-200">
                  <strong className="text-slate-700 block text-[11px] mb-0.5">Mathematical Formula Applied:</strong>
                  <span className="text-slate-800 font-mono text-[11px]">{selectedEntity.formulaCalculation}</span>
                </div>
              </div>

              {/* Action Trigger Button */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <div className="text-[11px] text-slate-500">
                  Execute selected action: <strong>{activeVerb}</strong>
                </div>
                <button
                  onClick={handleExecuteAction}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold flex items-center space-x-2 transition-colors cursor-pointer shadow-sm"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Execute {activeVerb}</span>
                </button>
              </div>

              {/* Audit History Log */}
              <div className="pt-3 border-t border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-400 block mb-2">
                  Lifecycle Audit History
                </span>
                <div className="space-y-1">
                  {selectedEntity.historyLog.map((log, idx) => (
                    <div key={idx} className="text-[11px] font-mono text-slate-600 pl-2 border-l-2 border-slate-300">
                      {log}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
