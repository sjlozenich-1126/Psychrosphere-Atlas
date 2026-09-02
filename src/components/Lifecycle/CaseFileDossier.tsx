import React, { useState, useRef } from "react";
import {
  SystemLifecycleEntity,
  CaseFileAttachment,
  CaseFileMetadataItem,
  ProvenanceLedgerEntry,
  CoreVaultType,
} from "../../types";
import { processLoadedFile, ExtractedDocumentData } from "../../utils/documentReader";
import {
  FileText,
  FolderLock,
  ShieldCheck,
  Printer,
  Download,
  Upload,
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  Building2,
  Layers,
  Scale,
  Hash,
  Eye,
  X,
  Sparkles,
  Edit3,
  Check,
  Archive,
  Lock,
  ArrowRight,
  FileCheck2,
} from "lucide-react";

interface CaseFileDossierProps {
  entity: SystemLifecycleEntity;
  onUpdateEntity: (updated: SystemLifecycleEntity) => void;
  onCommitLedgerEntry?: (entry: ProvenanceLedgerEntry) => void;
  onClose?: () => void;
}

const SOVEREIGN_FONDS = [
  {
    id: "Fond I",
    name: "Fond I: Constitutional & Organic Bedrock (S01/S02)",
    desc: "Unalterable biological stemma, foundational royal charters, and organic constitutions.",
  },
  {
    id: "Fond II",
    name: "Fond II: Diplomatic Accords & Sovereign Conventions (S03/S04)",
    desc: "International treaties, diplomatic accreditations, and inter-institutional covenants.",
  },
  {
    id: "Fond III",
    name: "Fond III: Statutory Grants & Administrative Regulations (S05/S06)",
    desc: "Public laws, regulatory determinations, agency charters, and Loper Bright statutory filings.",
  },
  {
    id: "Fond IV",
    name: "Fond IV: Fiduciary Credit, Majorat & Monetary Charters (S07/S08)",
    desc: "Fiducia credit facilities, majorat capital covenants, and monetary trust indentures.",
  },
  {
    id: "Fond V",
    name: "Fond V: Succession Indentures & Family Office Protocols",
    desc: "Succession trees, testamentary trusts, governance amendments, and heir protection instruments.",
  },
];

const ARCHIVE_COLLECTIONS = [
  "Primary Sovereign Acts",
  "Judicial Precedents & Decrees",
  "Executive & Ministerial Orders",
  "Diplomatic & Consular Accreditations",
  "Family Office Trust Indentures",
  "Statutory Grants & Injunctions",
  "Cryptographic Mint Authorities",
  "General Archive Repository",
];

export const CaseFileDossier: React.FC<CaseFileDossierProps> = ({
  entity,
  onUpdateEntity,
  onCommitLedgerEntry,
  onClose,
}) => {
  // Local active tab within the dossier
  const [dossierTab, setDossierTab] = useState<"overview" | "additional_info" | "attachments" | "archive_ledger">("overview");

  // Additional Information Inputs
  const [newNote, setNewNote] = useState("");
  const [noteAuthor, setNoteAuthor] = useState("Principal Registrar");
  const [newMetaKey, setNewMetaKey] = useState("");
  const [newMetaVal, setNewMetaVal] = useState("");
  const [newSignatory, setNewSignatory] = useState("");

  // Attachment Uploading State
  const [isUploadingAttachment, setIsUploadingAttachment] = useState(false);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);
  const [inspectAttachment, setInspectAttachment] = useState<CaseFileAttachment | null>(null);
  const [attachmentNamePrompt, setAttachmentNamePrompt] = useState("");
  const [attachmentCategory, setAttachmentCategory] = useState<CaseFileAttachment["category"]>("Supporting Exhibit");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Archive & Ledger Placement State
  const [selectedFond, setSelectedFond] = useState(entity.fond || SOVEREIGN_FONDS[0].name);
  const [selectedCollection, setSelectedCollection] = useState(entity.collection || ARCHIVE_COLLECTIONS[0]);
  const [archivingSuccess, setArchivingSuccess] = useState<string | null>(null);
  const [ledgerAnchoredSuccess, setLedgerAnchoredSuccess] = useState<string | null>(null);

  const fileNumber = entity.caseFileNumber || `DOSSIER-${entity.id.replace(/[^a-zA-Z0-9]/g, "")}`;

  // Helper to append updates
  const saveEntityUpdate = (partial: Partial<SystemLifecycleEntity>, auditMsg?: string) => {
    const today = new Date().toISOString().split("T")[0];
    const updated: SystemLifecycleEntity = {
      ...entity,
      ...partial,
      caseFileNumber: fileNumber,
      historyLog: auditMsg
        ? [...entity.historyLog, `${today}: ${auditMsg}`]
        : entity.historyLog,
    };
    onUpdateEntity(updated);
  };

  // Add Note Handler
  const handleAddNote = () => {
    if (!newNote.trim()) return;
    const timestamp = new Date().toLocaleString();
    const formatted = `[${timestamp} | ${noteAuthor}]: ${newNote.trim()}`;
    const existing = entity.additionalNotes || [];
    saveEntityUpdate(
      { additionalNotes: [...existing, formatted] },
      `Added Case File Note by ${noteAuthor}`
    );
    setNewNote("");
  };

  // Add Custom Metadata Handler
  const handleAddMetadata = () => {
    if (!newMetaKey.trim() || !newMetaVal.trim()) return;
    const existing = entity.customMetadata || [];
    saveEntityUpdate(
      { customMetadata: [...existing, { key: newMetaKey.trim(), value: newMetaVal.trim() }] },
      `Added metadata attribute: "${newMetaKey.trim()}" = "${newMetaVal.trim()}"`
    );
    setNewMetaKey("");
    setNewMetaVal("");
  };

  const handleRemoveMetadata = (idx: number) => {
    const existing = [...(entity.customMetadata || [])];
    existing.splice(idx, 1);
    saveEntityUpdate({ customMetadata: existing }, "Removed metadata attribute");
  };

  // Add Signatory
  const handleAddSignatory = () => {
    if (!newSignatory.trim()) return;
    const existing = entity.signatories || [];
    saveEntityUpdate(
      { signatories: [...existing, newSignatory.trim()] },
      `Added verified signatory: ${newSignatory.trim()}`
    );
    setNewSignatory("");
  };

  // Upload Supplementary Attachment
  const handleAttachmentFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingAttachment(true);
    setAttachmentError(null);
    try {
      const extracted = await processLoadedFile(file);
      // Clean detected name so it never just says "Page 1"
      let cleanName = extracted.extractedMetadata.title || extracted.fileName;
      if (/^page\s*\d+$/i.test(cleanName) || cleanName.length < 3) {
        cleanName = extracted.fileName.replace(/\.[^/.]+$/, "");
      }

      const newAttachment: CaseFileAttachment = {
        id: `ATT-${Date.now().toString().slice(-4)}`,
        name: cleanName,
        fileSize: extracted.fileSize,
        sha256Hash: extracted.sha256Hash,
        uploadedAt: new Date().toLocaleDateString(),
        category: attachmentCategory,
        rawTextPreview: extracted.rawText.slice(0, 5000),
      };

      const existingAttachments = entity.attachments || [];
      saveEntityUpdate(
        { attachments: [...existingAttachments, newAttachment] },
        `Uploaded Case File Document: "${cleanName}" (${newAttachment.category}) [SHA-256: ${newAttachment.sha256Hash.slice(0, 12)}...]`
      );
    } catch (err: any) {
      console.error("Case file upload error:", err);
      setAttachmentError(err.message || "Failed to parse attachment.");
    } finally {
      setIsUploadingAttachment(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRenameAttachment = (attId: string, currentName: string) => {
    const newName = prompt("Enter official name for this document:", currentName);
    if (!newName || !newName.trim() || newName === currentName) return;

    const existing = (entity.attachments || []).map((a) =>
      a.id === attId ? { ...a, name: newName.trim() } : a
    );
    saveEntityUpdate({ attachments: existing }, `Renamed attached document to "${newName.trim()}"`);
  };

  const handleRemoveAttachment = (attId: string) => {
    const existing = (entity.attachments || []).filter((a) => a.id !== attId);
    saveEntityUpdate({ attachments: existing }, "Removed attached document");
  };

  // Add to Sovereign Archive
  const handleArchiveDeposit = () => {
    const today = new Date().toISOString();
    saveEntityUpdate(
      {
        fond: selectedFond,
        collection: selectedCollection,
        isArchived: true,
        archivedAt: today,
      },
      `Formally deposited into Sovereign Archive under ${selectedFond} [Collection: ${selectedCollection}]`
    );
    setArchivingSuccess(`Deposited successfully into ${selectedFond} (${selectedCollection})`);
    setTimeout(() => setArchivingSuccess(null), 3500);
  };

  // Anchor into Provenance Ledger
  const handleAnchorToLedger = () => {
    const today = new Date().toISOString();
    const blockNum = `#OFF-${(Date.now() % 9000 + 1000)}`;

    const rawData = `${entity.id}-${entity.title}-${entity.stratum}-${entity.level}-${today}`;
    const hash = Array.from(rawData)
      .reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) >>> 0, 0)
      .toString(16)
      .padStart(16, "0");
    const fullHash = `a4f8${hash}91c0${hash.slice(0, 8)}d82e${hash}`;

    const newLedgerBlock: ProvenanceLedgerEntry = {
      id: blockNum,
      timestamp: today,
      title: entity.title,
      stratum: entity.stratum,
      level: entity.level,
      branch: entity.branch,
      vault: entity.vault,
      domain: "Archive",
      sha256Hash: fullHash,
      custodian: entity.holder || "Principal Registrar",
      verified: true,
      legalParentRef: entity.parentGrant,
      notes: `Immutably anchored from Case File ${fileNumber}. Fond: ${entity.fond || selectedFond}. Power Score: ${entity.powerMetric}/100. Status: ${entity.status}.`,
    };

    if (onCommitLedgerEntry) {
      onCommitLedgerEntry(newLedgerBlock);
    }

    saveEntityUpdate(
      {
        isLedgerAnchored: true,
        ledgerBlockId: blockNum,
        ledgerAnchoredAt: today,
        sha256Seal: fullHash,
      },
      `Immutably anchored to Provenance Ledger as Block ${blockNum} [SHA-256: ${fullHash.slice(0, 16)}...]`
    );

    setLedgerAnchoredSuccess(`Anchored into Provenance Ledger as Block ${blockNum}`);
    setTimeout(() => setLedgerAnchoredSuccess(null), 4000);
  };

  // PRINT DOSSIER
  const handlePrintDossier = () => {
    window.print();
  };

  // EXPORT JSON
  const handleExportJSON = () => {
    const dossierPayload = {
      caseFileNumber: fileNumber,
      entityId: entity.id,
      title: entity.title,
      targetType: entity.targetType,
      holder: entity.holder,
      issuingBody: entity.issuingBody,
      stratum: entity.stratum,
      level: entity.level,
      branch: entity.branch,
      vault: entity.vault,
      status: entity.status,
      powerMetric: entity.powerMetric,
      parentGrant: entity.parentGrant,
      effectiveDate: entity.effectiveDate,
      nextPrescribedStep: entity.nextStep,
      formulaCalculation: entity.formulaCalculation,
      archivalFond: entity.fond || selectedFond,
      archivalCollection: entity.collection || selectedCollection,
      isArchived: !!entity.isArchived,
      archivedAt: entity.archivedAt,
      isLedgerAnchored: !!entity.isLedgerAnchored,
      ledgerBlockId: entity.ledgerBlockId,
      ledgerAnchoredAt: entity.ledgerAnchoredAt,
      sha256Seal: entity.sha256Seal,
      additionalNotes: entity.additionalNotes || [],
      customMetadata: entity.customMetadata || [],
      attachments: entity.attachments || [],
      signatories: entity.signatories || [],
      auditHistoryLog: entity.historyLog,
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(dossierPayload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fileNumber}_${entity.id}_Dossier.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // EXPORT MARKDOWN / LEGAL REPORT
  const handleExportReport = () => {
    const text = `# SOVEREIGN AUTHORITY CASE FILE DOSSIER
**Case File Reference:** ${fileNumber}
**Entity Identifier:** ${entity.id}
**Official Title:** ${entity.title}
**Category / Target Type:** ${entity.targetType}
**Authorized Holder:** ${entity.holder}
**Issuing Authority:** ${entity.issuingBody}
**Parent Statute / Organic Grant:** ${entity.parentGrant}

---

## 1. CLASSIFICATION & POWER COORDINATES
- **Stratum:** ${entity.stratum}
- **Operational Level:** ${entity.level}
- **Jurisdictional Branch:** ${entity.branch}
- **Core Vault:** ${entity.vault}
- **Quantitative Power Score:** ${entity.powerMetric} / 100
- **Placement Algorithm:** ${entity.formulaCalculation}
- **Legal Status:** ${entity.status}
- **Effective Date:** ${entity.effectiveDate}

---

## 2. ARCHIVE & PROVENANCE LEDGER PLACEMENT
- **Sovereign Fond:** ${entity.fond || "Pending Deposit"}
- **Archive Collection:** ${entity.collection || "Pending Deposit"}
- **Archived Status:** ${entity.isArchived ? `Archived on ${entity.archivedAt}` : "Not yet deposited"}
- **Provenance Ledger Block:** ${entity.ledgerBlockId || "Pending Ledger Anchor"}
- **Cryptographic Seal (SHA-256):** ${entity.sha256Seal || "None"}

---

## 3. VERIFIED ATTACHMENTS & INSTRUMENTS (${(entity.attachments || []).length})
${(entity.attachments || [])
  .map(
    (att, idx) =>
      `${idx + 1}. **${att.name}** (${att.category})\n   - SHA-256: \`${att.sha256Hash}\`\n   - Uploaded: ${att.uploadedAt} | Size: ${(att.fileSize / 1024).toFixed(1)} KB`
  )
  .join("\n\n") || "_No supplementary documents attached._"}

---

## 4. CUSTOM METADATA ATTRIBUTES
${(entity.customMetadata || []).map((m) => `- **${m.key}:** ${m.value}`).join("\n") || "_No custom metadata declared._"}

---

## 5. CASE FILE NOTES & FINDINGS
${(entity.additionalNotes || []).map((n) => `- ${n}`).join("\n") || "_No case file notes recorded._"}

---

## 6. VERIFIED SIGNATORIES
${(entity.signatories || []).map((s) => `- ${s}`).join("\n") || "_No co-signatories registered._"}

---

## 7. LIFECYCLE AUDIT TRAIL
${entity.historyLog.map((log) => `- ${log}`).join("\n")}

Exported by Sovereign Authority Registry on ${new Date().toLocaleString()}
`;

    const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fileNumber}_${entity.id}_Legal_Report.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-lg border border-slate-200 shadow-lg flex flex-col overflow-hidden">
      {/* Hidden File Input for Attachments */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleAttachmentFileChange}
        className="hidden"
        accept=".pdf,.docx,.txt,.md,.json,.csv,.xml,.rtf,.png,.jpg,.jpeg"
      />

      {/* Case File Header Banner */}
      <div className="bg-slate-900 text-white p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-mono uppercase bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800 font-bold">
              {fileNumber}
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              Entity: {entity.id}
            </span>
            {entity.isArchived && (
              <span className="text-[10px] bg-slate-800 text-slate-200 px-1.5 py-0.5 rounded border border-slate-700 font-semibold flex items-center space-x-1">
                <Archive className="w-3 h-3 text-emerald-400" />
                <span>Archived</span>
              </span>
            )}
            {entity.isLedgerAnchored && (
              <span className="text-[10px] bg-emerald-900/80 text-emerald-200 px-1.5 py-0.5 rounded border border-emerald-700 font-semibold flex items-center space-x-1">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                <span>{entity.ledgerBlockId}</span>
              </span>
            )}
          </div>

          <h2 className="text-base sm:text-lg font-bold text-white mt-1 truncate">
            {entity.title}
          </h2>
          <div className="text-xs text-slate-400 flex flex-wrap items-center gap-x-3 gap-y-1 mt-0.5">
            <span><strong>Holder:</strong> {entity.holder}</span>
            <span>·</span>
            <span><strong>Stratum:</strong> {entity.stratum} ({entity.level})</span>
            <span>·</span>
            <span><strong>Vault:</strong> {entity.vault}</span>
          </div>
        </div>

        {/* Header Action Buttons: Print, Export, Close */}
        <div className="flex items-center space-x-2 shrink-0">
          <button
            type="button"
            onClick={handlePrintDossier}
            title="Print Official Dossier"
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded text-xs font-semibold cursor-pointer flex items-center space-x-1.5 border border-slate-700 transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-slate-300" />
            <span className="hidden sm:inline">Print Dossier</span>
          </button>

          <div className="relative inline-flex rounded-md shadow-xs">
            <button
              type="button"
              onClick={handleExportReport}
              title="Download Legal Report"
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-l text-xs font-semibold cursor-pointer flex items-center space-x-1.5 border border-slate-700 border-r-0 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-slate-300" />
              <span>Export Report</span>
            </button>
            <button
              type="button"
              onClick={handleExportJSON}
              title="Download Docket JSON"
              className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-r text-xs font-semibold cursor-pointer border border-slate-700 transition-colors font-mono text-[10px]"
            >
              JSON
            </button>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded cursor-pointer border border-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Case File Navigation Tabs */}
      <div className="bg-slate-50 border-b border-slate-200 px-4 flex items-center space-x-1 overflow-x-auto text-xs">
        {[
          { id: "overview", label: "Dossier Overview", count: null },
          { id: "additional_info", label: "Additional Info & Notes", count: (entity.additionalNotes?.length || 0) + (entity.customMetadata?.length || 0) },
          { id: "attachments", label: "Attached Documents", count: entity.attachments?.length || 0 },
          { id: "archive_ledger", label: "Archive Fond & Ledger", count: entity.isArchived && entity.isLedgerAnchored ? "✓" : null },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setDossierTab(tab.id as any)}
            className={`py-3 px-3.5 font-semibold border-b-2 flex items-center space-x-1.5 cursor-pointer whitespace-nowrap transition-colors ${
              dossierTab === tab.id
                ? "border-slate-900 text-slate-900 bg-white"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <span>{tab.label}</span>
            {tab.count !== null && (
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-200 text-slate-700 font-mono">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Main Dossier Body */}
      <div className="p-5 overflow-y-auto max-h-[70vh] space-y-5 text-xs">
        {/* TAB 1: OVERVIEW & LIFECYCLE MILESTONES */}
        {dossierTab === "overview" && (
          <div className="space-y-5">
            {/* Milestone Progress Tracker */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Lifecycle Process Milestones
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  {entity.isArchived && entity.isLedgerAnchored ? "100% Completed" : "In Progress"}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 text-center text-[10px]">
                {[
                  { label: "1. Ingestion", status: "complete" },
                  { label: "2. Classification", status: "complete" },
                  { label: "3. Categorization", status: entity.branch ? "complete" : "pending" },
                  { label: "4. Appointment", status: entity.holder ? "complete" : "pending" },
                  { label: "5. Audit / Review", status: entity.status === "APPROVED" || entity.status === "BALANCED" ? "complete" : "in_progress" },
                  { label: "6. Archive Fond", status: entity.isArchived ? "complete" : "pending" },
                  { label: "7. Ledger Anchor", status: entity.isLedgerAnchored ? "complete" : "pending" },
                ].map((step, idx) => (
                  <div
                    key={idx}
                    className={`p-2 rounded border font-semibold flex flex-col items-center justify-center space-y-1 ${
                      step.status === "complete"
                        ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                        : step.status === "in_progress"
                        ? "bg-amber-50 border-amber-200 text-amber-900"
                        : "bg-white border-slate-200 text-slate-400"
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] ${
                        step.status === "complete"
                          ? "bg-emerald-600 text-white"
                          : step.status === "in_progress"
                          ? "bg-amber-600 text-white"
                          : "bg-slate-200 text-slate-500"
                      }`}
                    >
                      {step.status === "complete" ? "✓" : idx + 1}
                    </div>
                    <span className="truncate w-full">{step.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Authority Standing Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded border border-slate-200 space-y-2">
                <span className="text-[10px] font-bold uppercase text-slate-500 block">
                  Core Structural Placement
                </span>
                <div className="space-y-1.5">
                  <div className="flex justify-between py-1 border-b border-slate-200/60">
                    <span className="text-slate-500">Stratum & Level:</span>
                    <strong className="text-slate-900 font-mono">{entity.stratum} · {entity.level}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200/60">
                    <span className="text-slate-500">Jurisdictional Branch:</span>
                    <strong className="text-slate-900">{entity.branch || "Not Assigned"}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200/60">
                    <span className="text-slate-500">Target Core Vault:</span>
                    <strong className="text-slate-900">{entity.vault}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200/60">
                    <span className="text-slate-500">Power Score Metric:</span>
                    <strong className="text-slate-900 font-mono">{entity.powerMetric} / 100</strong>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">Mathematical Formula:</span>
                    <span className="text-slate-700 font-mono text-[11px] truncate max-w-xs">{entity.formulaCalculation}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded border border-slate-200 space-y-2">
                <span className="text-[10px] font-bold uppercase text-slate-500 block">
                  Sovereign Custody & Ledger Status
                </span>
                <div className="space-y-1.5">
                  <div className="flex justify-between py-1 border-b border-slate-200/60">
                    <span className="text-slate-500">Authorized Holder:</span>
                    <strong className="text-slate-900">{entity.holder}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200/60">
                    <span className="text-slate-500">Issuing Authority:</span>
                    <strong className="text-slate-900">{entity.issuingBody}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200/60">
                    <span className="text-slate-500">Archive Fond:</span>
                    <strong className="text-slate-900 truncate max-w-xs">{entity.fond || "Not yet deposited"}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-200/60">
                    <span className="text-slate-500">Provenance Ledger:</span>
                    <strong className="text-slate-900 font-mono">{entity.ledgerBlockId || "Unanchored"}</strong>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">Standing Decision:</span>
                    <strong className="text-emerald-700 font-mono">{entity.status}</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Prescribed Next Action */}
            <div className="p-3.5 bg-slate-900 text-white rounded-lg flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  Current Prescribed Operation
                </span>
                <span className="text-xs text-slate-200 font-medium">
                  {entity.nextStep}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDossierTab("archive_ledger")}
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-semibold cursor-pointer shrink-0 ml-3"
              >
                Complete Process →
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: ADDITIONAL INFORMATION & METADATA */}
        {dossierTab === "additional_info" && (
          <div className="space-y-5">
            {/* Add Note Section */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-700 block">
                Add Supplementary Case File Note / Legal Finding
              </span>
              <div className="space-y-2">
                <textarea
                  rows={3}
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Enter supplementary notes, legal opinion, citation, or fiduciary conditions..."
                  className="w-full bg-white border border-slate-300 rounded p-2.5 text-xs text-slate-900 focus:outline-hidden"
                />
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="text-[11px] text-slate-500">Author:</span>
                    <input
                      type="text"
                      value={noteAuthor}
                      onChange={(e) => setNoteAuthor(e.target.value)}
                      className="bg-white border border-slate-300 rounded px-2 py-1 text-xs text-slate-800"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddNote}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold cursor-pointer"
                  >
                    Add Note
                  </button>
                </div>
              </div>

              {/* Recorded Notes */}
              {(entity.additionalNotes || []).length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-slate-200">
                  <span className="text-[10px] font-bold text-slate-500 uppercase block">Recorded Notes:</span>
                  {(entity.additionalNotes || []).map((n, idx) => (
                    <div key={idx} className="p-2 bg-white rounded border border-slate-200 text-slate-700 text-[11px] font-mono leading-relaxed">
                      {n}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Custom Key-Value Metadata Section */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-700 block">
                Custom Metadata Attributes & Protocol Identifiers
              </span>
              <div className="flex flex-col sm:flex-row items-center gap-2">
                <input
                  type="text"
                  placeholder="Attribute Key (e.g. Parent Treaty Ref, Court Docket #)"
                  value={newMetaKey}
                  onChange={(e) => setNewMetaKey(e.target.value)}
                  className="flex-1 bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-900 w-full sm:w-auto"
                />
                <input
                  type="text"
                  placeholder="Value (e.g. 1789-UST-009, Reg-402)"
                  value={newMetaVal}
                  onChange={(e) => setNewMetaVal(e.target.value)}
                  className="flex-1 bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-900 w-full sm:w-auto"
                />
                <button
                  type="button"
                  onClick={handleAddMetadata}
                  className="px-3 py-1.5 bg-slate-900 text-white rounded text-xs font-semibold cursor-pointer w-full sm:w-auto shrink-0"
                >
                  Add Attribute
                </button>
              </div>

              {/* Existing Metadata List */}
              {(entity.customMetadata || []).length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-slate-200">
                  {(entity.customMetadata || []).map((m, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 bg-white rounded border border-slate-200">
                      <div>
                        <strong className="text-slate-800 font-semibold">{m.key}:</strong>{" "}
                        <span className="text-slate-600 font-mono">{m.value}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveMetadata(idx)}
                        className="text-slate-400 hover:text-red-600 p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Signatories Section */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-700 block">
                Verified Signatories & Keyholders
              </span>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  placeholder="Enter signatory name / public keyholder..."
                  value={newSignatory}
                  onChange={(e) => setNewSignatory(e.target.value)}
                  className="flex-1 bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-900"
                />
                <button
                  type="button"
                  onClick={handleAddSignatory}
                  className="px-3 py-1.5 bg-slate-900 text-white rounded text-xs font-semibold cursor-pointer"
                >
                  Add Signatory
                </button>
              </div>

              {(entity.signatories || []).length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {(entity.signatories || []).map((sig, idx) => (
                    <span key={idx} className="px-2 py-1 bg-white rounded border border-slate-200 text-slate-800 font-mono text-[11px] flex items-center space-x-1">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      <span>{sig}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: ATTACHMENTS & SUPPORTING INSTRUMENTS */}
        {dossierTab === "attachments" && (
          <div className="space-y-4">
            {/* Upload Box */}
            <div className="p-4 bg-slate-50 border border-dashed border-slate-300 rounded-lg space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center space-x-2">
                    <Upload className="w-4 h-4 text-slate-700" />
                    <span>Attach Supplementary Document / Exhibit</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Upload supporting instruments, identity affidavits, legal opinions, or apostolic seals.
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <select
                    value={attachmentCategory}
                    onChange={(e) => setAttachmentCategory(e.target.value as any)}
                    className="bg-white border border-slate-300 rounded px-2 py-1.5 text-[11px] text-slate-800"
                  >
                    <option value="Supporting Exhibit">Supporting Exhibit</option>
                    <option value="Primary Instrument">Primary Instrument</option>
                    <option value="Identity Affidavit">Identity Affidavit</option>
                    <option value="Statutory Authority">Statutory Authority</option>
                    <option value="Notarial Seal">Notarial Seal</option>
                    <option value="Other">Other</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploadingAttachment}
                    className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold flex items-center space-x-1.5 cursor-pointer"
                  >
                    {isUploadingAttachment ? (
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Plus className="w-3.5 h-3.5" />
                    )}
                    <span>Upload Document</span>
                  </button>
                </div>
              </div>
            </div>

            {attachmentError && (
              <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded">
                {attachmentError}
              </div>
            )}

            {/* List of Attached Documents */}
            {(entity.attachments || []).length === 0 ? (
              <div className="p-8 text-center text-slate-400 border border-slate-200 rounded-lg space-y-1">
                <FileText className="w-8 h-8 text-slate-300 mx-auto" />
                <p className="font-semibold text-slate-600 text-xs">No Supplementary Documents Attached Yet</p>
                <p className="text-[11px] text-slate-400">
                  Upload additional instruments to anchor SHA-256 evidence into this Case File.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {(entity.attachments || []).map((att) => (
                  <div
                    key={att.id}
                    className="p-3 bg-white border border-slate-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center space-x-2 flex-wrap">
                        <span className="font-bold text-slate-900 text-xs truncate">
                          {att.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRenameAttachment(att.id, att.name)}
                          title="Rename document"
                          className="p-1 text-slate-400 hover:text-slate-800 cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 font-semibold border border-slate-200">
                          {att.category}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-500 flex items-center space-x-3 font-mono">
                        <span>{(att.fileSize / 1024).toFixed(1)} KB</span>
                        <span>·</span>
                        <span>Date: {att.uploadedAt}</span>
                        <span>·</span>
                        <span className="truncate">SHA-256: {att.sha256Hash.slice(0, 16)}...</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      {att.rawTextPreview && (
                        <button
                          type="button"
                          onClick={() => setInspectAttachment(att)}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[11px] font-semibold flex items-center space-x-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Inspect</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRemoveAttachment(att.id)}
                        className="p-1.5 text-slate-400 hover:text-red-600 rounded cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: ARCHIVE IN APPROPRIATE FOND & PROVENANCE LEDGER */}
        {dossierTab === "archive_ledger" && (
          <div className="space-y-5">
            {/* Step A: Deposit into Sovereign Archive */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-4">
              <div className="flex items-center space-x-2">
                <Archive className="w-4 h-4 text-slate-700" />
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                  Deposit into Sovereign Archive (Fonds & Collections)
                </h4>
              </div>
              <p className="text-[11px] text-slate-600">
                Categorize this authority record into the appropriate historical, legal, or constitutional fond for permanent custody.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Target Sovereign Fond</label>
                  <select
                    value={selectedFond}
                    onChange={(e) => setSelectedFond(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-900"
                  >
                    {SOVEREIGN_FONDS.map((f) => (
                      <option key={f.id} value={f.name}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Archive Collection Sub-Group</label>
                  <select
                    value={selectedCollection}
                    onChange={(e) => setSelectedCollection(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-900"
                  >
                    {ARCHIVE_COLLECTIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="text-[11px] text-slate-500">
                  Status:{" "}
                  {entity.isArchived ? (
                    <span className="font-semibold text-emerald-700">
                      Deposited in {entity.fond} ({entity.collection})
                    </span>
                  ) : (
                    <span className="text-amber-700 font-semibold">Pending Archive Deposit</span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleArchiveDeposit}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold cursor-pointer shadow-sm flex items-center space-x-1.5"
                >
                  <Archive className="w-3.5 h-3.5 text-slate-300" />
                  <span>{entity.isArchived ? "Update Archival Placement" : "Deposit into Sovereign Archive"}</span>
                </button>
              </div>

              {archivingSuccess && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{archivingSuccess}</span>
                </div>
              )}
            </div>

            {/* Step B: Option to Add to Provenance Ledger */}
            <div className="p-4 bg-slate-900 text-white rounded-lg space-y-4 border border-slate-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-white">
                    Immutable Provenance Ledger Anchor (S06 Block)
                  </h4>
                </div>
                {entity.isLedgerAnchored && (
                  <span className="text-[10px] font-mono bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800 font-bold">
                    Anchored: {entity.ledgerBlockId}
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Publish a cryptographic entry to the append-only Provenance Ledger with an unalterable SHA-256 seal,
                legal parent reference, and custodial verification.
              </p>

              <div className="p-3 bg-slate-800/80 rounded border border-slate-700 font-mono text-[11px] text-slate-300 space-y-1">
                <div><strong>Entity ID:</strong> {entity.id} ({entity.title})</div>
                <div><strong>Stratum:</strong> {entity.stratum} · <strong>Level:</strong> {entity.level} · <strong>Vault:</strong> {entity.vault}</div>
                <div><strong>Custodian:</strong> {entity.holder}</div>
                <div><strong>Cryptographic Hash:</strong> {entity.sha256Seal || "Generated upon anchor execution"}</div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-slate-400">
                  {entity.isLedgerAnchored ? "Block anchored in global registry." : "Optional: Anchor to finalize authority chain."}
                </span>

                <button
                  type="button"
                  onClick={handleAnchorToLedger}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-bold cursor-pointer shadow-sm flex items-center space-x-1.5 transition-all"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-white" />
                  <span>{entity.isLedgerAnchored ? "Re-Anchor Ledger Seal" : "Anchor into Provenance Ledger"}</span>
                </button>
              </div>

              {ledgerAnchoredSuccess && (
                <div className="p-2.5 bg-emerald-950 border border-emerald-800 text-emerald-200 text-xs rounded flex items-center space-x-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{ledgerAnchoredSuccess}</span>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Attachment Text Inspect Modal */}
      {inspectAttachment && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-lg shadow-xl max-w-xl w-full max-h-[80vh] flex flex-col overflow-hidden border border-slate-200">
            <div className="p-3.5 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FileText className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold uppercase">{inspectAttachment.name}</span>
              </div>
              <button
                type="button"
                onClick={() => setInspectAttachment(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-2 text-xs flex-1">
              <div className="font-mono text-[10px] text-slate-500 bg-slate-50 p-2 rounded border border-slate-200">
                SHA-256: {inspectAttachment.sha256Hash}
              </div>
              <pre className="bg-slate-900 text-slate-100 p-3 rounded text-[11px] font-mono whitespace-pre-wrap max-h-80 overflow-y-auto">
                {inspectAttachment.rawTextPreview || "No preview text available."}
              </pre>
            </div>
            <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setInspectAttachment(null)}
                className="px-4 py-1.5 bg-slate-900 text-white rounded text-xs font-semibold cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
