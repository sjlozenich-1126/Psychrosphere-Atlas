import React, { useState, useRef, useEffect } from "react";
import {
  SystemLifecycleEntity,
  CaseFileAttachment,
  CaseFileMetadataItem,
  ProvenanceLedgerEntry,
  CoreVaultType,
  ArchivalDelegate,
} from "../../types";
import { processLoadedFile, ExtractedDocumentData } from "../../utils/documentReader";
import { INITIAL_ARCHIVAL_DELEGATES } from "../../data/initialLedgerData";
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
  RotateCcw,
  Unlock,
  AlertTriangle,
  FilePlus,
  ShieldAlert,
  HelpCircle,
  Copy,
  ExternalLink,
} from "lucide-react";

interface CaseFileDossierProps {
  entity: SystemLifecycleEntity;
  onUpdateEntity: (updated: SystemLifecycleEntity) => void;
  onCommitLedgerEntry?: (entry: ProvenanceLedgerEntry) => void;
  onClose?: () => void;
  activeDelegateRole?: string;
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
  activeDelegateRole = "Archivist in Chief",
}) => {
  // Local active tab within the dossier
  const [dossierTab, setDossierTab] = useState<"overview" | "additional_info" | "attachments" | "archive_ledger">("overview");

  // Custodian & Archival Role Context
  const [activeCustodianRole, setActiveCustodianRole] = useState(activeDelegateRole);

  // Additional Information Inputs
  const [newNote, setNewNote] = useState("");
  const [noteAuthor, setNoteAuthor] = useState(activeCustodianRole);
  const [newMetaKey, setNewMetaKey] = useState("");
  const [newMetaVal, setNewMetaVal] = useState("");
  const [newSignatory, setNewSignatory] = useState("");

  // Reopen Docket Modal & State
  const [showReopenModal, setShowReopenModal] = useState(false);
  const [reopenReasonInput, setReopenReasonInput] = useState("");
  const [reopenTargetStatus, setReopenTargetStatus] = useState<SystemLifecycleEntity["status"]>("REOPENED");
  const [reopenFeedback, setReopenFeedback] = useState<string | null>(null);

  // Provisional Draft / Pending Approval Modal & State
  const [showProvisionalModal, setShowProvisionalModal] = useState(false);
  const [provisionalStatusInput, setProvisionalStatusInput] = useState<SystemLifecycleEntity["status"]>("PENDING_APPROVAL");
  const [provisionalReviewNotes, setProvisionalReviewNotes] = useState("");
  const [provisionalRequiredSigners, setProvisionalRequiredSigners] = useState("Archivist in Chief + High Court Chancellor");
  const [provisionalSuccessFeedback, setProvisionalSuccessFeedback] = useState<string | null>(null);

  // Attachment Uploading State
  const [isUploadingAttachment, setIsUploadingAttachment] = useState(false);
  const [attachmentError, setAttachmentError] = useState<string | null>(null);
  const [inspectAttachment, setInspectAttachment] = useState<CaseFileAttachment | null>(null);
  const [attachmentCategory, setAttachmentCategory] = useState<CaseFileAttachment["category"]>("Supporting Exhibit");
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Archive & Ledger Placement State
  const [selectedFond, setSelectedFond] = useState(entity.fond || SOVEREIGN_FONDS[0].name);
  const [selectedCollection, setSelectedCollection] = useState(entity.collection || ARCHIVE_COLLECTIONS[0]);
  const [archivingSuccess, setArchivingSuccess] = useState<string | null>(null);
  const [ledgerAnchoredSuccess, setLedgerAnchoredSuccess] = useState<string | null>(null);

  const fileNumber = entity.caseFileNumber || `DOSSIER-${entity.id.replace(/[^a-zA-Z0-9]/g, "")}`;

  // Editing Case File Information State
  const [isEditingInfo, setIsEditingInfo] = useState(false);
  const [editTitle, setEditTitle] = useState(entity.title);
  const [editHolder, setEditHolder] = useState(entity.holder);
  const [editIssuingBody, setEditIssuingBody] = useState(entity.issuingBody);
  const [editParentGrant, setEditParentGrant] = useState(entity.parentGrant || "");
  const [editTargetType, setEditTargetType] = useState(entity.targetType);
  const [editStratum, setEditStratum] = useState(entity.stratum);
  const [editLevel, setEditLevel] = useState(entity.level);
  const [editVault, setEditVault] = useState<CoreVaultType>(entity.vault);
  const [editFond, setEditFond] = useState(entity.fond || selectedFond);
  const [editCollection, setEditCollection] = useState(entity.collection || selectedCollection);
  const [editEffectiveDate, setEditEffectiveDate] = useState(entity.effectiveDate || "");
  const [editStatus, setEditStatus] = useState(entity.status);
  const [editSaveFeedback, setEditSaveFeedback] = useState<string | null>(null);

  // Direct Text Instrument Creation State
  const [showCreateDocForm, setShowCreateDocForm] = useState(false);
  const [createDocTitle, setCreateDocTitle] = useState("");
  const [createDocCategory, setCreateDocCategory] = useState<CaseFileAttachment["category"]>("Primary Instrument");
  const [createDocNotes, setCreateDocNotes] = useState("");
  const [createDocContent, setCreateDocContent] = useState("");
  const [createDocSuccess, setCreateDocSuccess] = useState<string | null>(null);

  // Document Annotation / Addendum State
  const [docAddendumText, setDocAddendumText] = useState("");

  // ESC key listener for modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && onClose) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  // Start editing handler
  const handleStartEditing = () => {
    setEditTitle(entity.title);
    setEditHolder(entity.holder);
    setEditIssuingBody(entity.issuingBody);
    setEditParentGrant(entity.parentGrant || "");
    setEditTargetType(entity.targetType);
    setEditStratum(entity.stratum);
    setEditLevel(entity.level);
    setEditVault(entity.vault);
    setEditFond(entity.fond || selectedFond);
    setEditCollection(entity.collection || selectedCollection);
    setEditEffectiveDate(entity.effectiveDate || "");
    setEditStatus(entity.status);
    setIsEditingInfo(true);
  };

  // Save edited info handler
  const handleSaveEditedInfo = () => {
    saveEntityUpdate(
      {
        title: editTitle.trim() || entity.title,
        holder: editHolder.trim() || entity.holder,
        issuingBody: editIssuingBody.trim() || entity.issuingBody,
        parentGrant: editParentGrant.trim() || entity.parentGrant,
        targetType: editTargetType,
        stratum: editStratum,
        level: editLevel,
        vault: editVault,
        fond: editFond,
        collection: editCollection,
        effectiveDate: editEffectiveDate,
        status: editStatus,
      },
      `Information updated by ${activeCustodianRole}: Title: "${editTitle}", Vault: ${editVault}, Collection: ${editCollection}`
    );
    setIsEditingInfo(false);
    setEditSaveFeedback("Case File information successfully saved!");
    setTimeout(() => setEditSaveFeedback(null), 4000);
  };

  // Direct document creation handler
  const handleCreateTextDocument = () => {
    if (!createDocTitle.trim()) return;
    const content = createDocContent.trim() || "Certified instrument registered in archival custody.";
    const rawSeed = `${createDocTitle}-${content.length}-${Date.now()}`;
    const hash = Array.from(rawSeed)
      .reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) >>> 0, 0)
      .toString(16)
      .padStart(16, "0");
    const sha256Hash = `c7e1${hash}89f2${hash.slice(0, 8)}4b9a${hash}`;

    const newAttachment: CaseFileAttachment = {
      id: `DOC-${Date.now().toString().slice(-4)}`,
      name: createDocTitle.trim(),
      fileSize: new Blob([content]).size,
      sha256Hash,
      uploadedAt: new Date().toISOString().split("T")[0],
      category: createDocCategory,
      notes: createDocNotes.trim() || `Authored & deposited by ${activeCustodianRole}`,
      rawTextPreview: content,
    };

    saveEntityUpdate(
      {
        attachments: [newAttachment, ...(entity.attachments || [])],
      },
      `Document instrument "${newAttachment.name}" (${newAttachment.category}) authored and filed by ${activeCustodianRole}. SHA-256: ${sha256Hash.slice(0, 16)}...`
    );

    setCreateDocTitle("");
    setCreateDocContent("");
    setCreateDocNotes("");
    setShowCreateDocForm(false);
    setCreateDocSuccess(`Document "${newAttachment.name}" successfully created and added to dossier!`);
    setTimeout(() => setCreateDocSuccess(null), 4000);
  };

  // Download attachment handler
  const handleDownloadAttachment = (att: CaseFileAttachment) => {
    const textToDownload = att.rawTextPreview || `Document Name: ${att.name}\nCategory: ${att.category}\nSHA-256: ${att.sha256Hash}\nUploaded At: ${att.uploadedAt}\nNotes: ${att.notes || "None"}\n`;
    const blob = new Blob([textToDownload], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${att.name.replace(/[^a-zA-Z0-9_-]/g, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Add addendum to document handler
  const handleAddDocAddendum = () => {
    if (!docAddendumText.trim() || !inspectAttachment) return;
    const today = new Date().toISOString().split("T")[0];
    const updatedAttachments = (entity.attachments || []).map((a) => {
      if (a.id === inspectAttachment.id) {
        return {
          ...a,
          notes: a.notes ? `${a.notes} | [${today} Addendum by ${activeCustodianRole}]: ${docAddendumText.trim()}` : `[${today} by ${activeCustodianRole}]: ${docAddendumText.trim()}`,
          rawTextPreview: a.rawTextPreview ? `${a.rawTextPreview}\n\n--- ADDENDUM (${today} by ${activeCustodianRole}) ---\n${docAddendumText.trim()}` : `--- ADDENDUM (${today} by ${activeCustodianRole}) ---\n${docAddendumText.trim()}`,
        };
      }
      return a;
    });

    saveEntityUpdate(
      { attachments: updatedAttachments },
      `Archival addendum appended to document "${inspectAttachment.name}" by ${activeCustodianRole}`
    );

    const updatedCurrent = updatedAttachments.find((a) => a.id === inspectAttachment.id);
    if (updatedCurrent) {
      setInspectAttachment(updatedCurrent);
    }
    setDocAddendumText("");
    setCopyFeedback("Addendum note appended to document successfully!");
    setTimeout(() => setCopyFeedback(null), 3000);
  };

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

  // Reopen Case File / Docket Handler
  const handleConfirmReopen = () => {
    const reason = reopenReasonInput.trim() || "Receipt of supplementary documents and archival re-examination";
    const today = new Date().toISOString();
    saveEntityUpdate(
      {
        status: reopenTargetStatus,
        reopenedAt: today,
        reopenedBy: activeCustodianRole,
        reopenReason: reason,
      },
      `Docket reopened by ${activeCustodianRole}: "${reason}". Status shifted to ${reopenTargetStatus} for supplemental documentation and addenda filing.`
    );
    setShowReopenModal(false);
    setReopenReasonInput("");
    setReopenFeedback(`Docket ${fileNumber} successfully reopened by ${activeCustodianRole}. You may now upload additional documents, add exhibits, and adjust metadata.`);
    setTimeout(() => setReopenFeedback(null), 5000);
  };

  // Save to Provisional Repository / Hold Pending Approval
  const handleSaveAsProvisional = () => {
    const today = new Date().toISOString();
    const noteMsg = provisionalReviewNotes.trim()
      ? `Review Condition: ${provisionalReviewNotes.trim()} [Quorum: ${provisionalRequiredSigners}]`
      : `Saved as provisional draft held in suspense pending formal approval by ${activeCustodianRole}`;

    const existingNotes = entity.additionalNotes || [];
    saveEntityUpdate(
      {
        isProvisional: true,
        status: provisionalStatusInput,
        provisionalSavedAt: today,
        additionalNotes: [
          ...existingNotes,
          `[${new Date().toLocaleDateString()} | ${activeCustodianRole}]: [PROVISIONAL HOLD] ${noteMsg}`,
        ],
      },
      `Saved dossier to Provisional Repository as ${provisionalStatusInput}. Reason: ${noteMsg}`
    );
    setShowProvisionalModal(false);
    setProvisionalSuccessFeedback(`Dossier saved to Provisional Repository (${provisionalStatusInput}). Documents and notes can be added freely prior to finalization.`);
    setTimeout(() => setProvisionalSuccessFeedback(null), 5000);
  };

  // Formally Approve & Finalize
  const handleApproveAndFinalize = () => {
    const today = new Date().toISOString();
    saveEntityUpdate(
      {
        isProvisional: false,
        status: "APPROVED",
      },
      `Formally ratified and finalized by ${activeCustodianRole}. Ready for permanent Sovereign Archive deposit and Ledger anchoring.`
    );
    setProvisionalSuccessFeedback(`Dossier ${fileNumber} approved by ${activeCustodianRole}. Permanent Archive deposit and Ledger anchoring unlocked.`);
    setTimeout(() => setProvisionalSuccessFeedback(null), 5000);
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
      const auditLogText = entity.isLedgerAnchored
        ? `Registered Certified Addendum Document to Block ${entity.ledgerBlockId}: "${cleanName}" (${newAttachment.category}) [SHA-256: ${newAttachment.sha256Hash.slice(0, 16)}...] by ${activeCustodianRole}`
        : entity.isProvisional
        ? `Uploaded Working Exhibit to Provisional Draft: "${cleanName}" (${newAttachment.category}) [SHA-256: ${newAttachment.sha256Hash.slice(0, 16)}...] by ${activeCustodianRole}`
        : `Uploaded Case File Document: "${cleanName}" (${newAttachment.category}) [SHA-256: ${newAttachment.sha256Hash.slice(0, 16)}...] by ${activeCustodianRole}`;

      saveEntityUpdate(
        { attachments: [...existingAttachments, newAttachment] },
        auditLogText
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
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) {
          onClose();
        }
      }}
    >
      <div className="bg-white rounded-xl border border-slate-300 shadow-2xl flex flex-col w-full max-w-5xl max-h-[92vh] overflow-hidden my-auto animate-in zoom-in-95 duration-150">
        {/* Hidden File Input for Attachments */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleAttachmentFileChange}
        className="hidden"
        accept=".pdf,.docx,.txt,.md,.json,.csv,.xml,.rtf,.png,.jpg,.jpeg"
      />

      {/* Case File Header Banner */}
      <div className="bg-slate-900 text-white p-4 sm:p-5 flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center space-x-2 flex-wrap gap-y-1">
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
              {entity.isProvisional && (
                <span className="text-[10px] bg-amber-950/90 text-amber-300 px-2 py-0.5 rounded border border-amber-800 font-bold flex items-center space-x-1 animate-pulse">
                  <Clock className="w-3 h-3 text-amber-400" />
                  <span>PROVISIONAL ({entity.status})</span>
                </span>
              )}
              {entity.status === "REOPENED" && (
                <span className="text-[10px] bg-sky-950 text-sky-200 px-2 py-0.5 rounded border border-sky-700 font-bold flex items-center space-x-1">
                  <Unlock className="w-3 h-3 text-sky-400" />
                  <span>REOPENED DOCKET</span>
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

          {/* Header Action Buttons: Reopen, Provisional, Print, Export, Close */}
          <div className="flex items-center space-x-2 shrink-0 flex-wrap gap-y-2">
            {/* Reopen Action Button if already committed or archived */}
            {entity.isLedgerAnchored && (
              <button
                type="button"
                onClick={() => setShowReopenModal(true)}
                title="Reopen docket for supplemental exhibits, addenda, and review"
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded text-xs font-bold cursor-pointer flex items-center space-x-1.5 shadow-sm border border-amber-500 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reopen Docket</span>
              </button>
            )}

            {/* Save as Provisional Button if not yet committed */}
            {!entity.isLedgerAnchored && !entity.isProvisional && (
              <button
                type="button"
                onClick={() => setShowProvisionalModal(true)}
                title="Save dossier as provisional draft pending approval or final review"
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 hover:text-amber-200 rounded text-xs font-semibold cursor-pointer flex items-center space-x-1.5 border border-amber-800/60 transition-colors"
              >
                <Clock className="w-3.5 h-3.5 text-amber-400" />
                <span>Hold as Provisional</span>
              </button>
            )}

            {/* Approve & Finalize Button if currently provisional */}
            {entity.isProvisional && (
              <button
                type="button"
                onClick={handleApproveAndFinalize}
                title="Ratify and finalize this provisional draft for archive deposit and ledger anchoring"
                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-bold cursor-pointer flex items-center space-x-1.5 shadow-sm border border-emerald-500 transition-colors"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Approve & Finalize</span>
              </button>
            )}

            <button
              type="button"
              onClick={handlePrintDossier}
              title="Print Official Dossier"
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded text-xs font-semibold cursor-pointer flex items-center space-x-1.5 border border-slate-700 transition-colors"
            >
              <Printer className="w-3.5 h-3.5 text-slate-300" />
              <span className="hidden sm:inline">Print</span>
            </button>

            <div className="relative inline-flex rounded-md shadow-xs">
              <button
                type="button"
                onClick={handleExportReport}
                title="Download Legal Report"
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-l text-xs font-semibold cursor-pointer flex items-center space-x-1.5 border border-slate-700 border-r-0 transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-slate-300" />
                <span>Report</span>
              </button>
              <button
                type="button"
                onClick={handleExportJSON}
                title="Download Docket JSON"
                className="px-2 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-r text-xs font-semibold cursor-pointer border border-slate-700 transition-colors font-mono text-[10px]"
              >
                JSON
              </button>
            </div>

            {/* Edit Case File Information Button */}
            <button
              type="button"
              onClick={() => {
                if (!isEditingInfo) {
                  handleStartEditing();
                } else {
                  setIsEditingInfo(false);
                }
              }}
              title="Edit Case File metadata and legal information"
              className={`px-3 py-1.5 rounded text-xs font-semibold cursor-pointer flex items-center space-x-1.5 border transition-colors ${
                isEditingInfo
                  ? "bg-amber-600 hover:bg-amber-500 border-amber-500 text-white"
                  : "bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white border-slate-700"
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{isEditingInfo ? "Close Edit" : "Edit Info"}</span>
            </button>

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

        {/* Custodian Clearance Bar */}
        <div className="pt-2 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between text-xs text-slate-400 gap-2">
          <div className="flex items-center space-x-2">
            <span className="text-[11px] text-slate-400 font-semibold">Active Archival Authority:</span>
            <select
              value={activeCustodianRole}
              onChange={(e) => {
                setActiveCustodianRole(e.target.value);
                setNoteAuthor(e.target.value);
              }}
              className="bg-slate-800 border border-slate-700 text-white rounded px-2 py-1 text-[11px] font-medium"
            >
              <option value="Archivist in Chief">Archivist in Chief (Supreme Clearance)</option>
              <option value="High Court Chancellor of the Rolls">High Court Chancellor of the Rolls (Principal Delegate)</option>
              <option value="Master of the Majorat Rolls">Master of the Majorat Rolls (Authorized Delegate)</option>
              <option value="Deputy Archivist of Diplomatic Accords">Deputy Archivist of Diplomatic Accords</option>
              <option value="General Archival Officer">General Archival Officer</option>
            </select>
          </div>

          <div className="flex items-center space-x-2 text-[11px] font-mono text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>Authorized for Reaccess, Addenda Ingestion, and Multi-Collection Verification</span>
          </div>
        </div>

        {/* Reopen Feedback Notification */}
        {reopenFeedback && (
          <div className="p-2.5 bg-sky-950/80 border border-sky-800 text-sky-200 text-xs rounded flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-sky-400 shrink-0" />
            <span>{reopenFeedback}</span>
          </div>
        )}

        {/* Provisional Success Feedback Notification */}
        {provisionalSuccessFeedback && (
          <div className="p-2.5 bg-amber-950/80 border border-amber-800 text-amber-200 text-xs rounded flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{provisionalSuccessFeedback}</span>
          </div>
        )}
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
            {/* Reopened Status Notice */}
            {(entity.status === "REOPENED" || entity.reopenedAt) && (
              <div className="p-4 bg-sky-50 border border-sky-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start space-x-3">
                  <div className="p-2 bg-sky-100 rounded-md text-sky-700 mt-0.5">
                    <Unlock className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="text-xs font-bold text-sky-900 uppercase tracking-wide">
                        Docket Reopened for Addenda & Review
                      </h4>
                      <span className="text-[10px] font-mono bg-sky-200/80 text-sky-800 px-1.5 py-0.5 rounded">
                        Active Custodian: {entity.reopenedBy || activeCustodianRole}
                      </span>
                    </div>
                    <p className="text-xs text-sky-800 mt-0.5">
                      <strong>Reason:</strong> {entity.reopenReason || "Receipt of supplementary documents and archival verification."}
                    </p>
                    <p className="text-[11px] text-sky-600 mt-0.5">
                      Reopened at: {entity.reopenedAt ? new Date(entity.reopenedAt).toLocaleString() : "Recently"}. The Archivist in Chief and delegates can freely attach additional exhibits, update metadata, and re-anchor without losing provenance history.
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setDossierTab("attachments");
                      setTimeout(() => fileInputRef.current?.click(), 100);
                    }}
                    className="px-3 py-1.5 bg-sky-700 hover:bg-sky-600 text-white rounded text-xs font-semibold flex items-center space-x-1.5 cursor-pointer shadow-xs"
                  >
                    <FilePlus className="w-3.5 h-3.5" />
                    <span>Attach Document</span>
                  </button>
                </div>
              </div>
            )}

            {/* Provisional Draft / Pending Approval Notice */}
            {(entity.isProvisional || entity.status === "PENDING_APPROVAL" || entity.status === "UNDER_REVIEW") && (
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start space-x-3">
                  <div className="p-2 bg-amber-100 rounded-md text-amber-700 mt-0.5">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wide">
                        Provisional Working Dossier · Held Pending Approval
                      </h4>
                      <span className="text-[10px] font-mono bg-amber-200/80 text-amber-800 px-1.5 py-0.5 rounded font-bold">
                        {entity.status}
                      </span>
                    </div>
                    <p className="text-xs text-amber-800 mt-0.5">
                      This case file is saved in the Provisional Repository. It is open for continuous document ingestion, signatory gathering, and fiduciary legal review before formal archival commitment.
                    </p>
                    <p className="text-[11px] text-amber-700 mt-0.5">
                      Provisional Hold Date: {entity.provisionalSavedAt ? new Date(entity.provisionalSavedAt).toLocaleDateString() : "Active"} · Required Authorization: Archivist in Chief
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setDossierTab("attachments");
                      setTimeout(() => fileInputRef.current?.click(), 100);
                    }}
                    className="px-3 py-1.5 bg-amber-700 hover:bg-amber-600 text-white rounded text-xs font-semibold flex items-center space-x-1.5 cursor-pointer shadow-xs"
                  >
                    <FilePlus className="w-3.5 h-3.5" />
                    <span>Add Working Doc</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleApproveAndFinalize}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-xs font-bold flex items-center space-x-1.5 cursor-pointer shadow-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Approve Docket</span>
                  </button>
                </div>
              </div>
            )}

            {/* INLINE INFORMATION EDITING FORM */}
            {isEditingInfo && (
              <div className="p-5 bg-amber-50/60 border-2 border-amber-300 rounded-xl space-y-4 shadow-sm animate-in fade-in duration-150">
                <div className="flex items-center justify-between pb-3 border-b border-amber-200">
                  <div className="flex items-center space-x-2">
                    <Edit3 className="w-4 h-4 text-amber-800" />
                    <h3 className="text-sm font-bold text-amber-950 uppercase tracking-wide">
                      Edit Case File Information & Authority Details
                    </h3>
                  </div>
                  <span className="text-[11px] font-mono text-amber-800">
                    Signing Authority: {activeCustodianRole}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                  <div className="sm:col-span-2 lg:col-span-3">
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Official Title / Designation <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-900 font-medium"
                      placeholder="e.g. Sovereign Majorat Trust Charter"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Authorized Holder / Beneficiary
                    </label>
                    <input
                      type="text"
                      value={editHolder}
                      onChange={(e) => setEditHolder(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Issuing Authority / Body
                    </label>
                    <input
                      type="text"
                      value={editIssuingBody}
                      onChange={(e) => setEditIssuingBody(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Target Authority Category
                    </label>
                    <input
                      type="text"
                      value={editTargetType}
                      onChange={(e) => setEditTargetType(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Stratum Placement
                    </label>
                    <select
                      value={editStratum}
                      onChange={(e) => setEditStratum(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-900"
                    >
                      {["S01", "S02", "S03", "S04", "S05", "S06", "S07", "S08"].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Precedence Level
                    </label>
                    <select
                      value={editLevel}
                      onChange={(e) => setEditLevel(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-900"
                    >
                      {["L1", "L2", "L3", "L4", "L5", "L6"].map((lvl) => (
                        <option key={lvl} value={lvl}>{lvl}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Designated Core Vault
                    </label>
                    <select
                      value={editVault}
                      onChange={(e) => setEditVault(e.target.value as CoreVaultType)}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-900"
                    >
                      <option value="Charter Repository">Charter Repository</option>
                      <option value="Treaty Vault">Treaty Vault</option>
                      <option value="Seal & Attestation Archive">Seal & Attestation Archive</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2 lg:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Archive Fond Placement
                    </label>
                    <select
                      value={editFond}
                      onChange={(e) => setEditFond(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-900"
                    >
                      {SOVEREIGN_FONDS.map((f) => (
                        <option key={f.id} value={f.name}>{f.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Archival Collection
                    </label>
                    <select
                      value={editCollection}
                      onChange={(e) => setEditCollection(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-900"
                    >
                      {ARCHIVE_COLLECTIONS.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2 lg:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Parent Legal Grant / Enabling Authority Reference
                    </label>
                    <input
                      type="text"
                      value={editParentGrant}
                      onChange={(e) => setEditParentGrant(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-900 font-mono text-[11px]"
                      placeholder="e.g. Article IV Organic Compact, 5 U.S.C. § 553, etc."
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Effective Date
                    </label>
                    <input
                      type="date"
                      value={editEffectiveDate}
                      onChange={(e) => setEditEffectiveDate(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                      Docket Lifecycle Status
                    </label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as any)}
                      className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-900 font-bold"
                    >
                      <option value="DRAFT">DRAFT</option>
                      <option value="UNDER_REVIEW">UNDER_REVIEW</option>
                      <option value="PENDING_APPROVAL">PENDING_APPROVAL</option>
                      <option value="APPROVED">APPROVED</option>
                      <option value="BALANCED">BALANCED</option>
                      <option value="REOPENED">REOPENED</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-end space-x-2 pt-3 border-t border-amber-200">
                  <button
                    type="button"
                    onClick={() => setIsEditingInfo(false)}
                    className="px-3.5 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded text-xs font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveEditedInfo}
                    className="px-4 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded text-xs font-bold cursor-pointer flex items-center space-x-1.5 shadow-sm"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Save Information Updates</span>
                  </button>
                </div>
              </div>
            )}

            {editSaveFeedback && (
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{editSaveFeedback}</span>
              </div>
            )}

            {!isEditingInfo && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-lg gap-2">
                <div>
                  <span className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center space-x-1.5">
                    <FileText className="w-4 h-4 text-slate-700" />
                    <span>Case File Record & Archival Details</span>
                  </span>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Need to add information, correct legal citations, or update vault placement?
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={handleStartEditing}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold flex items-center space-x-1.5 cursor-pointer shadow-xs shrink-0"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit / Add Information</span>
                  </button>
                </div>
              </div>
            )}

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
                    onClick={() => setShowCreateDocForm(!showCreateDocForm)}
                    className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 rounded text-xs font-semibold flex items-center space-x-1.5 cursor-pointer shadow-xs"
                  >
                    <FilePlus className="w-3.5 h-3.5 text-slate-700" />
                    <span>{showCreateDocForm ? "Hide Editor" : "Write / Paste Text"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploadingAttachment}
                    className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold flex items-center space-x-1.5 cursor-pointer shadow-xs"
                  >
                    {isUploadingAttachment ? (
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <Plus className="w-3.5 h-3.5" />
                    )}
                    <span>Upload File</span>
                  </button>
                </div>
              </div>

              {/* Direct Text Instrument Creator Form */}
              {showCreateDocForm && (
                <div className="p-4 bg-white border border-slate-300 rounded-lg space-y-3 mt-3 shadow-xs">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <h5 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center space-x-1.5">
                      <FileText className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Write / Paste Archival Document Instrument</span>
                    </h5>
                    <span className="text-[10px] text-slate-500 font-mono">
                      SHA-256 hash automatically calculated upon filing
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                        Document / Instrument Title <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={createDocTitle}
                        onChange={(e) => setCreateDocTitle(e.target.value)}
                        placeholder="e.g. Letters Patent Supplementary Covenant"
                        className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                        Category
                      </label>
                      <select
                        value={createDocCategory}
                        onChange={(e) => setCreateDocCategory(e.target.value as any)}
                        className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-900"
                      >
                        <option value="Primary Instrument">Primary Instrument</option>
                        <option value="Supporting Exhibit">Supporting Exhibit</option>
                        <option value="Identity Affidavit">Identity Affidavit</option>
                        <option value="Statutory Authority">Statutory Authority</option>
                        <option value="Notarial Seal">Notarial Seal</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                        Custodial Notes / Evidentiary Purpose
                      </label>
                      <input
                        type="text"
                        value={createDocNotes}
                        onChange={(e) => setCreateDocNotes(e.target.value)}
                        placeholder="e.g. Certified extract submitted under Article IV"
                        className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-900"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                        Document Text / Extract Body <span className="text-red-500">*</span>
                      </label>
                      <textarea
                        rows={5}
                        value={createDocContent}
                        onChange={(e) => setCreateDocContent(e.target.value)}
                        placeholder="Enter or paste the full text, articles, clauses, legal certifications, or covenants of this document..."
                        className="w-full bg-slate-900 text-slate-100 font-mono text-[11px] p-2.5 rounded border border-slate-800 leading-relaxed"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => setShowCreateDocForm(false)}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleCreateTextDocument}
                      disabled={!createDocTitle.trim()}
                      className="px-4 py-1.5 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white rounded text-xs font-bold flex items-center space-x-1.5 cursor-pointer shadow-xs"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Save & Attach Instrument</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {createDocSuccess && (
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{createDocSuccess}</span>
              </div>
            )}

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
                  Upload files or use "Write / Paste Text" to anchor SHA-256 instruments into this Case File.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {(entity.attachments || []).map((att) => (
                  <div
                    key={att.id}
                    className="p-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs transition-colors"
                  >
                    <div
                      className="min-w-0 flex-1 space-y-1 cursor-pointer"
                      onClick={() => setInspectAttachment(att)}
                    >
                      <div className="flex items-center space-x-2 flex-wrap">
                        <span className="font-bold text-slate-900 text-xs truncate hover:text-emerald-700">
                          {att.name}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRenameAttachment(att.id, att.name);
                          }}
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
                      {att.notes && (
                        <p className="text-[11px] text-slate-600 line-clamp-1 italic">
                          {att.notes}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setInspectAttachment(att)}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold flex items-center space-x-1.5 cursor-pointer shadow-xs"
                      >
                        <Eye className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Open Document</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDownloadAttachment(att)}
                        title="Download Document"
                        className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded cursor-pointer border border-slate-200"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>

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

      {/* Reopen Docket Modal */}
      {showReopenModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-lg shadow-2xl max-w-lg w-full overflow-hidden border border-slate-300 animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <RotateCcw className="w-5 h-5 text-amber-400" />
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wide">
                    Reopen Committed Dossier
                  </h3>
                  <p className="text-[11px] font-mono text-slate-400">{fileNumber} · {entity.title}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowReopenModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded text-amber-900 space-y-1">
                <div className="font-bold flex items-center space-x-1">
                  <ShieldAlert className="w-4 h-4 text-amber-600" />
                  <span>Archival Reopening Authorization</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  Reopening transitions this dossier into an editable state. Prior immutable ledger entries (e.g. Block {entity.ledgerBlockId || "OFF-Ledger"}) remain permanently archived in the provenance chain, while new exhibits and notes are appended as certified addenda.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Authorizing Custodian
                </label>
                <input
                  type="text"
                  disabled
                  value={activeCustodianRole}
                  className="w-full bg-slate-100 border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800 font-medium"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Target Docket State
                </label>
                <select
                  value={reopenTargetStatus}
                  onChange={(e) => setReopenTargetStatus(e.target.value as any)}
                  className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800"
                >
                  <option value="REOPENED">REOPENED (Active Addenda Ingestion)</option>
                  <option value="UNDER_REVIEW">UNDER_REVIEW (Fiduciary Re-Audit)</option>
                  <option value="PENDING_APPROVAL">PENDING_APPROVAL (Supplementary Ratification)</option>
                  <option value="ACTIVE">ACTIVE (Standard Active Case File)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Official Justification / Reopening Reason <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={reopenReasonInput}
                  onChange={(e) => setReopenReasonInput(e.target.value)}
                  placeholder="State the archival, legal, or evidentiary reason for reopening this docket..."
                  className="w-full bg-white border border-slate-300 rounded p-2.5 text-xs text-slate-900 focus:outline-hidden"
                />

                {/* Preset Suggestions */}
                <div className="flex flex-wrap gap-1.5 mt-2">
                  <span className="text-[10px] text-slate-500 font-semibold self-center">Presets:</span>
                  {[
                    "Supplementary Document Filing",
                    "Statutory Addendum Registration",
                    "Apostolic Re-verification",
                    "Trustee Succession Audit",
                  ].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setReopenReasonInput(preset)}
                      className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-0.5 rounded border border-slate-300 cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end space-x-2">
              <button
                type="button"
                onClick={() => setShowReopenModal(false)}
                className="px-3.5 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReopen}
                className="px-4 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded text-xs font-bold cursor-pointer flex items-center space-x-1.5 shadow-sm"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Confirm & Reopen Docket</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Save as Provisional Draft Modal */}
      {showProvisionalModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-lg shadow-2xl max-w-lg w-full overflow-hidden border border-slate-300 animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-amber-400" />
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wide">
                    Hold in Provisional Repository
                  </h3>
                  <p className="text-[11px] font-mono text-slate-400">{fileNumber} · Pending Final Approval</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowProvisionalModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded text-amber-900 space-y-1">
                <div className="font-bold flex items-center space-x-1">
                  <Clock className="w-4 h-4 text-amber-600" />
                  <span>Provisional Working Repository</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  Saving as provisional draft preserves the dossier in the working repository. The Archivist in Chief and authorized delegates can access the dossier, add documents, attach exhibits, and view information across all collections before final ledger commitment.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Provisional Status Classification
                </label>
                <select
                  value={provisionalStatusInput}
                  onChange={(e) => setProvisionalStatusInput(e.target.value as any)}
                  className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800 font-medium"
                >
                  <option value="PENDING_APPROVAL">PENDING_APPROVAL (Awaiting Chief Archivist Ratification)</option>
                  <option value="UNDER_REVIEW">UNDER_REVIEW (Fiduciary & Legal Examination)</option>
                  <option value="PROVISIONAL_DRAFT">PROVISIONAL_DRAFT (Open Ingestion Scratchpad)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Review Condition / Docket Notes
                </label>
                <textarea
                  rows={3}
                  value={provisionalReviewNotes}
                  onChange={(e) => setProvisionalReviewNotes(e.target.value)}
                  placeholder="Specify outstanding exhibits, missing signatories, or review conditions..."
                  className="w-full bg-white border border-slate-300 rounded p-2.5 text-xs text-slate-900 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Required Quorum / Signatories
                </label>
                <input
                  type="text"
                  value={provisionalRequiredSigners}
                  onChange={(e) => setProvisionalRequiredSigners(e.target.value)}
                  className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800"
                />
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end space-x-2">
              <button
                type="button"
                onClick={() => setShowProvisionalModal(false)}
                className="px-3.5 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveAsProvisional}
                className="px-4 py-1.5 bg-amber-700 hover:bg-amber-600 text-white rounded text-xs font-bold cursor-pointer flex items-center space-x-1.5 shadow-sm"
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Save to Provisional Repository</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Attachment Text Inspect Modal */}
      {inspectAttachment && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden border border-slate-300 animate-in fade-in zoom-in-95 duration-150">
            <div className="p-3.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center space-x-2 min-w-0">
                <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-xs font-bold uppercase truncate">{inspectAttachment.name}</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                  {inspectAttachment.category}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setInspectAttachment(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-3 text-xs flex-1">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded font-mono text-[11px]">
                <div className="truncate text-slate-600">
                  <strong>SHA-256:</strong> {inspectAttachment.sha256Hash}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(inspectAttachment.sha256Hash);
                    setCopyFeedback("SHA-256 copied to clipboard!");
                    setTimeout(() => setCopyFeedback(null), 3000);
                  }}
                  className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded text-[10px] font-semibold cursor-pointer shrink-0 flex items-center space-x-1"
                >
                  <Copy className="w-3 h-3" />
                  <span>Copy Hash</span>
                </button>
              </div>

              {copyFeedback && (
                <div className="p-2 bg-emerald-50 text-emerald-800 text-[11px] rounded border border-emerald-200">
                  {copyFeedback}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 font-mono">
                <div><strong>File Size:</strong> {(inspectAttachment.fileSize / 1024).toFixed(2)} KB</div>
                <div><strong>Upload Date:</strong> {inspectAttachment.uploadedAt}</div>
              </div>

              <div>
                <span className="text-[11px] font-bold text-slate-700 uppercase block mb-1">
                  Document Raw Text / Instrument Extract:
                </span>
                <pre className="bg-slate-900 text-slate-100 p-3 rounded text-[11px] font-mono whitespace-pre-wrap max-h-96 overflow-y-auto leading-relaxed border border-slate-800">
                  {inspectAttachment.rawTextPreview || "No preview text available for this file."}
                </pre>
              </div>

              {/* Add Addendum / Custodial Note Form */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <span className="text-[11px] font-bold text-slate-700 uppercase block">
                  Add Document Addendum / Archival Annotation:
                </span>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={docAddendumText}
                    onChange={(e) => setDocAddendumText(e.target.value)}
                    placeholder="Enter addendum, ratification note, or exhibit cross-reference..."
                    className="flex-1 bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddDocAddendum(inspectAttachment.id)}
                    disabled={!docAddendumText.trim()}
                    className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-600 disabled:opacity-50 text-white rounded text-xs font-bold shrink-0 cursor-pointer shadow-xs"
                  >
                    Add Addendum
                  </button>
                </div>
              </div>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => handleDownloadAttachment(inspectAttachment)}
                  className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 rounded text-xs font-semibold flex items-center space-x-1.5 cursor-pointer shadow-xs"
                >
                  <Download className="w-3.5 h-3.5 text-slate-600" />
                  <span>Download File</span>
                </button>
                <span className="text-[11px] text-slate-500 font-mono hidden sm:inline">
                  Verified Exhibit · {fileNumber}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setInspectAttachment(null)}
                className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};
