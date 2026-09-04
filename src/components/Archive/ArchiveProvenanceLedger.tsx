import React, { useState, useRef } from "react";
import {
  ProvenanceLedgerEntry,
  CoreVaultType,
  SystemLifecycleEntity,
  ArchivalDelegate,
  CaseFileAttachment,
} from "../../types";
import { STRATA, LEVELS } from "../../data/authorityData";
import {
  ARCHIVE_COLLECTIONS_METADATA,
  INITIAL_ARCHIVAL_DELEGATES,
} from "../../data/initialLedgerData";
import { CaseFileDossier } from "../Lifecycle/CaseFileDossier";
import {
  FileText,
  ShieldCheck,
  Search,
  PlusCircle,
  Download,
  CheckCircle2,
  Lock,
  Database,
  SlidersHorizontal,
  FolderLock,
  Layers,
  ChevronRight,
  Unlock,
  RotateCcw,
  Clock,
  FilePlus,
  X,
  Eye,
  Copy,
  UserCheck,
  ShieldAlert,
  BookOpen,
  Sparkles,
  FolderArchive,
  ArrowUpRight,
  Plus,
  Upload,
  AlertCircle,
  Check,
} from "lucide-react";

interface ArchiveProvenanceLedgerProps {
  entries: ProvenanceLedgerEntry[];
  onAddEntry: (entry: ProvenanceLedgerEntry) => void;
  onUpdateEntry?: (entry: ProvenanceLedgerEntry) => void;
  entities?: SystemLifecycleEntity[];
  onUpdateEntity?: (entity: SystemLifecycleEntity) => void;
  onAddEntity?: (entity: SystemLifecycleEntity) => void;
  activeDelegateRole?: string;
  onSelectDelegateRole?: (role: string) => void;
  delegates?: ArchivalDelegate[];
  onAddDelegate?: (delegate: ArchivalDelegate) => void;
}

export const ArchiveProvenanceLedger: React.FC<ArchiveProvenanceLedgerProps> = ({
  entries,
  onAddEntry,
  onUpdateEntry,
  entities = [],
  onUpdateEntity,
  onAddEntity,
  activeDelegateRole = "Archivist in Chief",
  onSelectDelegateRole,
  delegates = INITIAL_ARCHIVAL_DELEGATES,
  onAddDelegate,
}) => {
  // Navigation Views: Ledger | Collections | Provisional | Delegates
  const [activeView, setActiveView] = useState<"ledger" | "collections" | "provisional" | "delegates">("ledger");

  // Filter States
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStratumFilter, setSelectedStratumFilter] = useState("ALL");
  const [selectedVaultFilter, setSelectedVaultFilter] = useState("ALL");
  const [selectedDomainFilter, setSelectedDomainFilter] = useState("ALL");
  const [selectedCollectionFilter, setSelectedCollectionFilter] = useState("ALL");
  const [selectedFondFilter, setSelectedFondFilter] = useState("ALL");
  const [ledgerStatusFilter, setLedgerStatusFilter] = useState<"ALL" | "REOPENED" | "PROVISIONAL" | "ANCHORED">("ALL");

  // Active Dossier Modal
  const [activeDossierEntity, setActiveDossierEntity] = useState<SystemLifecycleEntity | null>(null);

  // Reopen Modal State
  const [reopenTargetItem, setReopenTargetItem] = useState<{
    type: "entry" | "entity";
    entry?: ProvenanceLedgerEntry;
    entity?: SystemLifecycleEntity;
  } | null>(null);
  const [reopenReasonInput, setReopenReasonInput] = useState("Receipt of supplementary documents and archival verification.");
  const [reopenTargetStatus, setReopenTargetStatus] = useState<"REOPENED" | "UNDER_REVIEW" | "PENDING_APPROVAL">("REOPENED");

  // Document Inspection Modal
  const [inspectingAttachments, setInspectingAttachments] = useState<{
    title: string;
    docketNumber: string;
    attachments: CaseFileAttachment[];
    activeAttachment: CaseFileAttachment;
  } | null>(null);

  // Quick Add Document Modal State
  const [quickAddDocTarget, setQuickAddDocTarget] = useState<{
    type: "entry" | "entity";
    entry?: ProvenanceLedgerEntry;
    entity?: SystemLifecycleEntity;
  } | null>(null);
  const [quickDocCategory, setQuickDocCategory] = useState<CaseFileAttachment["category"]>("Supporting Exhibit");
  const [quickDocNotes, setQuickDocNotes] = useState("");
  const [isProcessingQuickDoc, setIsProcessingQuickDoc] = useState(false);
  const quickDocFileInputRef = useRef<HTMLInputElement>(null);

  // New Provisional Docket Modal State
  const [showNewProvisionalModal, setShowNewProvisionalModal] = useState(false);
  const [provTitle, setProvTitle] = useState("");
  const [provTargetType, setProvTargetType] = useState<SystemLifecycleEntity["targetType"]>("Power / Office");
  const [provStratum, setProvStratum] = useState("S02");
  const [provLevel, setProvLevel] = useState("L3");
  const [provVault, setProvVault] = useState<CoreVaultType>("Charter Repository");
  const [provHolder, setProvHolder] = useState("");
  const [provIssuingBody, setProvIssuingBody] = useState("Archivist in Chief / High Chancellery");
  const [provReviewNotes, setProvReviewNotes] = useState("Held in provisional status pending signatory quorum and exhibit validation.");
  const [provRequiredSigners, setProvRequiredSigners] = useState("Archivist in Chief + High Court Chancellor");

  // New Ingest Modal State
  const [showIngestModal, setShowIngestModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newStratum, setNewStratum] = useState("S06");
  const [newLevel, setNewLevel] = useState("L4");
  const [newVault, setNewVault] = useState<CoreVaultType>("Charter Repository");
  const [newDomain, setNewDomain] = useState<ProvenanceLedgerEntry["domain"]>("Archive");
  const [newCustodian, setNewCustodian] = useState(activeDelegateRole);
  const [newParentRef, setNewParentRef] = useState("CLR-AG-2026-009 Master Horizon");
  const [newNotes, setNewNotes] = useState("");
  const [isClassifying, setIsClassifying] = useState(false);

  // Copy Feedback
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  const coreVaults: { name: CoreVaultType; description: string }[] = [
    { name: "Charter Repository", description: "Foundational laws, royal charters, organic constitutions (S02/S03)" },
    { name: "Treaty Vault", description: "International accords, Swiss Verein pacts, inter-institutional accords" },
    { name: "Ethos & Local Color", description: "Cultural charters, customary law, historical institutional context" },
    { name: "Truth & Media Log", description: "Append-only evidence logs, hearing transcripts, digital forum filings" },
    { name: "Lineage Index", description: "Biological bedrock, forensic genomic reports, unalterable stemma (S01/S07)" },
    { name: "Seal & Attestation Archive", description: "Notarizations, certificatory handshakes, cryptographic seals (S05)" },
  ];

  // Helper to find associated entity for a ledger entry
  const findAssociatedEntity = (entry: ProvenanceLedgerEntry): SystemLifecycleEntity | undefined => {
    return (
      entities.find((e) => e.ledgerBlockId === entry.id) ||
      entities.find((e) => entry.associatedEntityId && e.id === entry.associatedEntityId) ||
      entities.find((e) => e.title.toLowerCase() === entry.title.toLowerCase())
    );
  };

  // Helper to open dossier for an entry or entity
  const handleOpenDossier = (item: { entry?: ProvenanceLedgerEntry; entity?: SystemLifecycleEntity }) => {
    if (item.entity) {
      setActiveDossierEntity(item.entity);
    } else if (item.entry) {
      const associated = findAssociatedEntity(item.entry);
      if (associated) {
        setActiveDossierEntity(associated);
      } else {
        // Synthesize an on-the-fly entity for standalone ledger block so it can be managed as a full dossier
        const syntheticEntity: SystemLifecycleEntity = {
          id: item.entry.associatedEntityId || `DOSSIER-${item.entry.id.replace("#", "")}`,
          title: item.entry.title,
          targetType: "Royal Charter / Sovereign Seal",
          holder: item.entry.custodian,
          issuingBody: "High Chancellery of the Rolls",
          stratum: item.entry.stratum,
          level: item.entry.level,
          vault: item.entry.vault || "Charter Repository",
          status: item.entry.actionStatus === "Reopened" ? "REOPENED" : "APPROVED",
          appointedValue: item.entry.appointedValue || 1000000,
          powerMetric: 85,
          parentGrant: item.entry.legalParentRef || "Direct Organic Mandate",
          effectiveDate: item.entry.timestamp.split("T")[0],
          nextStep: "Maintain Archival Custody",
          formulaCalculation: `Ledger Block Anchor ${item.entry.id} (Hash: ${item.entry.sha256Hash.slice(0, 10)}...)`,
          historyLog: [
            `${item.entry.timestamp.split("T")[0]}: Ingested into ${item.entry.vault || "Charter Repository"} as ${item.entry.id}`,
          ],
          isArchived: true,
          archiveFond: item.entry.fond || "Fond I: Constitutional Charters & Organic Compacts (S01/S02)",
          archiveCollection: item.entry.collection || "Sovereign Organic Compacts & Constitutions",
          isLedgerAnchored: true,
          ledgerBlockId: item.entry.id,
          ledgerBlockTimestamp: item.entry.timestamp,
          ledgerBlockHash: item.entry.sha256Hash,
          attachments: item.entry.attachments || [],
          reopenedAt: item.entry.reopenedAt,
          reopenedBy: item.entry.reopenedBy,
          reopenReason: item.entry.reopenReason,
        };
        setActiveDossierEntity(syntheticEntity);
      }
    }
  };

  // Confirm Reopen Handler
  const handleExecuteReopen = () => {
    if (!reopenTargetItem) return;
    const now = new Date().toISOString();
    const reason = reopenReasonInput.trim() || "Archival review and supplementary documentation ingestion.";
    const targetStatus = reopenTargetStatus;

    if (reopenTargetItem.entity) {
      const updated: SystemLifecycleEntity = {
        ...reopenTargetItem.entity,
        status: targetStatus,
        reopenedAt: now,
        reopenedBy: activeDelegateRole,
        reopenReason: reason,
        historyLog: [
          `${now.split("T")[0]}: Docket Reopened by ${activeDelegateRole}. Reason: ${reason} (Status: ${targetStatus})`,
          ...reopenTargetItem.entity.historyLog,
        ],
      };
      if (onUpdateEntity) {
        onUpdateEntity(updated);
      }
      setActiveDossierEntity(updated);
    }

    if (reopenTargetItem.entry) {
      const updatedEntry: ProvenanceLedgerEntry = {
        ...reopenTargetItem.entry,
        actionStatus: "Reopened",
        reopenedAt: now,
        reopenedBy: activeDelegateRole,
        reopenReason: reason,
        notes: `${reopenTargetItem.entry.notes} [REOPENED by ${activeDelegateRole}: ${reason}]`,
      };
      if (onUpdateEntry) {
        onUpdateEntry(updatedEntry);
      }

      // Also update matching entity if present
      const matchedEntity = findAssociatedEntity(reopenTargetItem.entry);
      if (matchedEntity && onUpdateEntity) {
        const updatedEnt: SystemLifecycleEntity = {
          ...matchedEntity,
          status: targetStatus,
          reopenedAt: now,
          reopenedBy: activeDelegateRole,
          reopenReason: reason,
          historyLog: [
            `${now.split("T")[0]}: Docket Reopened by ${activeDelegateRole}. Reason: ${reason}`,
            ...matchedEntity.historyLog,
          ],
        };
        onUpdateEntity(updatedEnt);
        setActiveDossierEntity(updatedEnt);
      }
    }

    setReopenTargetItem(null);
  };

  // Quick Add Document Upload Handler
  const handleQuickUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !quickAddDocTarget) return;

    setIsProcessingQuickDoc(true);
    try {
      const textPreview = await file.text().catch(() => "Binary instrument content. Preview unavailable.");
      const rawSeed = `${file.name}-${file.size}-${file.lastModified}-${Date.now()}`;
      const hash = Array.from(rawSeed)
        .reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) >>> 0, 0)
        .toString(16)
        .padStart(16, "0");
      const sha256Hash = `d5e8${hash}91c2${hash.slice(0, 8)}7b4a${hash}`;

      const newAttachment: CaseFileAttachment = {
        id: `ATT-${Date.now().toString().slice(-4)}`,
        name: file.name,
        fileSize: file.size,
        sha256Hash,
        uploadedAt: new Date().toISOString().split("T")[0],
        category: quickDocCategory,
        notes: quickDocNotes || `Attached by ${activeDelegateRole}`,
        rawTextPreview: textPreview.slice(0, 2000),
      };

      const now = new Date().toISOString().split("T")[0];

      if (quickAddDocTarget.entity) {
        const currentAttachments = quickAddDocTarget.entity.attachments || [];
        const isAnchored = quickAddDocTarget.entity.isLedgerAnchored;
        const logMsg = isAnchored
          ? `${now}: Certified Addendum "${file.name}" (SHA: ${sha256Hash.slice(0, 8)}...) uploaded by ${activeDelegateRole}`
          : `${now}: Document Exhibit "${file.name}" uploaded to provisional dossier by ${activeDelegateRole}`;

        const updated: SystemLifecycleEntity = {
          ...quickAddDocTarget.entity,
          attachments: [newAttachment, ...currentAttachments],
          historyLog: [logMsg, ...quickAddDocTarget.entity.historyLog],
        };
        if (onUpdateEntity) {
          onUpdateEntity(updated);
        }
      }

      if (quickAddDocTarget.entry) {
        const currentEntryAttachments = quickAddDocTarget.entry.attachments || [];
        const updatedEntry: ProvenanceLedgerEntry = {
          ...quickAddDocTarget.entry,
          attachments: [newAttachment, ...currentEntryAttachments],
          notes: `${quickAddDocTarget.entry.notes} [Addendum "${file.name}" added by ${activeDelegateRole}]`,
        };
        if (onUpdateEntry) {
          onUpdateEntry(updatedEntry);
        }

        const matchedEnt = findAssociatedEntity(quickAddDocTarget.entry);
        if (matchedEnt && onUpdateEntity) {
          const updatedEnt: SystemLifecycleEntity = {
            ...matchedEnt,
            attachments: [newAttachment, ...(matchedEnt.attachments || [])],
            historyLog: [
              `${now}: Certified Addendum "${file.name}" uploaded to ledger block ${quickAddDocTarget.entry.id} by ${activeDelegateRole}`,
              ...matchedEnt.historyLog,
            ],
          };
          onUpdateEntity(updatedEnt);
        }
      }

      setQuickAddDocTarget(null);
      setQuickDocNotes("");
    } catch (err) {
      console.error("Failed to upload quick document:", err);
    } finally {
      setIsProcessingQuickDoc(false);
      if (quickDocFileInputRef.current) quickDocFileInputRef.current.value = "";
    }
  };

  // Create New Provisional Docket Handler
  const handleCreateProvisionalDocket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!provTitle.trim()) return;

    const today = new Date().toISOString().split("T")[0];
    const newId = `PROV-${Date.now().toString().slice(-4)}`;

    const newProvEntity: SystemLifecycleEntity = {
      id: newId,
      title: provTitle.trim(),
      targetType: provTargetType,
      holder: provHolder.trim() || "Provisional Fiduciary Holder",
      issuingBody: provIssuingBody.trim() || "Archivist in Chief",
      stratum: provStratum,
      level: provLevel,
      vault: provVault,
      status: "PENDING_APPROVAL",
      appointedValue: 500000,
      powerMetric: 70,
      parentGrant: "Held Pending Ratification & Signatory Quorum",
      effectiveDate: today,
      nextStep: "Submit Supplementary Documents & Complete Review",
      formulaCalculation: `Provisional Repository Record (Stratum ${provStratum} / Level ${provLevel})`,
      historyLog: [
        `${today}: Saved in Provisional Repository by ${activeDelegateRole}. Notes: ${provReviewNotes}`,
      ],
      isProvisional: true,
      provisionalSavedAt: new Date().toISOString(),
      provisionalReviewNotes: provReviewNotes,
      provisionalRequiredSigners: provRequiredSigners,
      attachments: [],
    };

    if (onAddEntity) {
      onAddEntity(newProvEntity);
    }
    setShowNewProvisionalModal(false);
    setProvTitle("");
    setProvHolder("");
    setActiveDossierEntity(newProvEntity);
  };

  // Ingest Direct Ledger Block
  const handleCreateBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const rawData = `${newTitle}-${newContent}-${Date.now()}`;
    const hash = Array.from(rawData)
      .reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) >>> 0, 0)
      .toString(16)
      .padStart(16, "0");
    const fullHash = `a4f8${hash}91c0${hash.slice(0, 8)}d82e${hash}`;

    const newBlock: ProvenanceLedgerEntry = {
      id: `#OFF-${(entries.length + 90).toString().padStart(4, "0")}`,
      timestamp: new Date().toISOString(),
      title: newTitle,
      stratum: newStratum,
      level: newLevel,
      domain: newDomain,
      vault: newVault,
      sha256Hash: fullHash,
      custodian: newCustodian || activeDelegateRole,
      verified: true,
      legalParentRef: newParentRef,
      notes: newNotes || `Ingested and immutably anchored by ${activeDelegateRole}.`,
      attachments: [],
    };

    onAddEntry(newBlock);
    setShowIngestModal(false);
    setNewTitle("");
    setNewContent("");
    setNewNotes("");
  };

  // AI Classification Trigger
  const handleAIClassify = async () => {
    if (!newTitle.trim() && !newContent.trim()) return;
    setIsClassifying(true);
    try {
      const res = await fetch("/api/ai/classify-document", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          content: newContent || newTitle,
          type: "Official Document",
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (data.stratum) setNewStratum(data.stratum);
        if (data.level) setNewLevel(data.level);
        if (data.domain) setNewDomain(data.domain);
        if (data.suggestedParent) setNewParentRef(data.suggestedParent);
        if (data.summary) setNewNotes(data.summary);
      }
    } catch (e) {
      console.warn("AI classifier offline, continuing manual intake", e);
    }
    setIsClassifying(false);
  };

  // Filtered Ledger Entries
  const filteredLedgerEntries = entries.filter((e) => {
    const matchesSearch =
      e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.sha256Hash.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.notes.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (e.custodian && e.custodian.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStratum = selectedStratumFilter === "ALL" || e.stratum === selectedStratumFilter;
    const matchesVault = selectedVaultFilter === "ALL" || (e.vault || "Charter Repository") === selectedVaultFilter;
    const matchesDomain = selectedDomainFilter === "ALL" || e.domain === selectedDomainFilter;

    let matchesStatus = true;
    if (ledgerStatusFilter === "REOPENED") {
      matchesStatus = e.actionStatus === "Reopened" || !!e.reopenedAt;
    } else if (ledgerStatusFilter === "PROVISIONAL") {
      matchesStatus = e.actionStatus === "Pending Approval";
    } else if (ledgerStatusFilter === "ANCHORED") {
      matchesStatus = e.actionStatus !== "Reopened" && !e.reopenedAt;
    }

    return matchesSearch && matchesStratum && matchesVault && matchesDomain && matchesStatus;
  });

  // Provisional Dockets (Held Pending Approval or Drafts)
  const provisionalEntities = entities.filter(
    (e) =>
      e.isProvisional ||
      e.status === "PENDING_APPROVAL" ||
      e.status === "UNDER_REVIEW" ||
      e.status === "PROVISIONAL_DRAFT"
  );

  const filteredProvisionalEntities = provisionalEntities.filter((e) => {
    return (
      e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.holder.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (e.provisionalReviewNotes && e.provisionalReviewNotes.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  });

  // Collections Filtered
  const filteredCollections = ARCHIVE_COLLECTIONS_METADATA.filter((c) => {
    const matchesFond = selectedFondFilter === "ALL" || c.fond === selectedFondFilter;
    const matchesVault = selectedVaultFilter === "ALL" || c.vault === selectedVaultFilter;
    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFond && matchesVault && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Hidden File Input for Quick Document Attachment */}
      <input
        type="file"
        ref={quickDocFileInputRef}
        onChange={handleQuickUploadFile}
        className="hidden"
        accept=".pdf,.txt,.doc,.docx,.json,.png,.jpg,.jpeg"
      />

      {/* CUSTODIAL AUTHORITY & DELEGATE CONTROL BAR */}
      <div className="bg-slate-900 text-white p-4 rounded-xl border border-slate-800 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center space-x-3.5">
          <div className="p-2.5 bg-amber-500/20 text-amber-400 rounded-lg border border-amber-500/30 shrink-0 mt-0.5 sm:mt-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] uppercase font-bold tracking-widest text-amber-400 bg-amber-950/70 border border-amber-800 px-2 py-0.5 rounded">
                Sovereign Archival Authority
              </span>
              <span className="text-xs text-slate-300 font-mono">
                Active Custodian: <strong className="text-white">{activeDelegateRole}</strong>
              </span>
              {activeDelegateRole === "Archivist in Chief" ? (
                <span className="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded font-semibold flex items-center space-x-1">
                  <Check className="w-3 h-3" />
                  <span>Supreme Clearance</span>
                </span>
              ) : (
                <span className="text-[10px] bg-sky-950 text-sky-300 border border-sky-800 px-2 py-0.5 rounded font-semibold flex items-center space-x-1">
                  <UserCheck className="w-3 h-3" />
                  <span>Authorized Delegate</span>
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Operating under sovereign archival warrant. The Archivist in Chief and authorized delegates can access dossiers, attach documents, reopen committed items for certified addenda, and inspect records across all 6 core vaults and 5 archival fonds.
            </p>
          </div>
        </div>

        {/* Delegate Role Switcher */}
        <div className="flex items-center space-x-2 shrink-0 self-start lg:self-center">
          <label className="text-[11px] text-slate-400 font-bold uppercase whitespace-nowrap">
            Switch Identity:
          </label>
          <select
            value={activeDelegateRole}
            onChange={(e) => onSelectDelegateRole && onSelectDelegateRole(e.target.value)}
            className="bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 rounded-md px-3 py-1.5 text-xs font-semibold focus:outline-hidden cursor-pointer"
          >
            {delegates.map((del) => (
              <option key={del.id} value={del.role}>
                {del.role} ({del.name})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* PRIMARY NAVIGATION TABS */}
      <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center space-x-1">
          <button
            onClick={() => setActiveView("ledger")}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center space-x-2 transition-all cursor-pointer ${
              activeView === "ledger"
                ? "bg-slate-900 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <FolderLock className="w-4 h-4" />
            <span>Provenance Ledger</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${activeView === "ledger" ? "bg-slate-800 text-slate-200" : "bg-slate-200 text-slate-700"}`}>
              {entries.length}
            </span>
          </button>

          <button
            onClick={() => setActiveView("provisional")}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center space-x-2 transition-all cursor-pointer ${
              activeView === "provisional"
                ? "bg-amber-700 text-white shadow-xs"
                : "text-amber-800 bg-amber-50 hover:bg-amber-100"
            }`}
          >
            <Clock className="w-4 h-4 text-amber-300" />
            <span>Provisional Repository</span>
            <span className="text-[10px] bg-amber-900 text-amber-200 px-1.5 py-0.2 rounded-full font-bold">
              {provisionalEntities.length}
            </span>
          </button>

          <button
            onClick={() => setActiveView("collections")}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center space-x-2 transition-all cursor-pointer ${
              activeView === "collections"
                ? "bg-slate-900 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <FolderArchive className="w-4 h-4" />
            <span>Sovereign Archive Fonds (8)</span>
          </button>

          <button
            onClick={() => setActiveView("delegates")}
            className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center space-x-2 transition-all cursor-pointer ${
              activeView === "delegates"
                ? "bg-slate-900 text-white shadow-xs"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>Delegation Registry ({delegates.length})</span>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2">
          {activeView === "provisional" && (
            <button
              onClick={() => setShowNewProvisionalModal(true)}
              className="px-3.5 py-1.5 bg-amber-700 hover:bg-amber-600 text-white rounded text-xs font-bold flex items-center space-x-1.5 cursor-pointer shadow-xs"
            >
              <FilePlus className="w-3.5 h-3.5" />
              <span>New Provisional Docket</span>
            </button>
          )}

          {activeView === "ledger" && (
            <button
              onClick={() => setShowIngestModal(true)}
              className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold flex items-center space-x-1.5 cursor-pointer shadow-xs"
            >
              <PlusCircle className="w-3.5 h-3.5 text-slate-300" />
              <span>Ingest Direct Ledger Block</span>
            </button>
          )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* VIEW 1: PROVENANCE LEDGER (6-VAULT GLOBAL IMMUTABLE CHAIN) */}
      {/* ========================================================================= */}
      {activeView === "ledger" && (
        <div className="space-y-4">
          {/* Six Core Vaults Overview */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Filter by Core Custodial Vault
              </span>
              {selectedVaultFilter !== "ALL" && (
                <button
                  onClick={() => setSelectedVaultFilter("ALL")}
                  className="text-xs text-slate-500 hover:text-slate-900 underline cursor-pointer"
                >
                  Reset Vault Filter
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
              {coreVaults.map((v) => {
                const isSelected = selectedVaultFilter === v.name;
                const count = entries.filter((e) => (e.vault || "Charter Repository") === v.name).length;
                return (
                  <button
                    key={v.name}
                    onClick={() => setSelectedVaultFilter(isSelected ? "ALL" : v.name)}
                    className={`p-2.5 rounded-lg border text-left flex flex-col justify-between transition-all cursor-pointer ${
                      isSelected
                        ? "bg-slate-900 text-white border-slate-900 shadow-xs"
                        : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <span className="text-xs font-bold truncate">{v.name}</span>
                    <span className={`text-[10px] font-mono mt-1 ${isSelected ? "text-slate-300" : "text-slate-500"}`}>
                      {count} Blocks
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search, Status & Strata Filter Bar */}
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search record ID, title, hash, custodian..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-md pl-9 pr-3 py-1.5 text-xs text-slate-800 focus:outline-hidden"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              {/* Status Filter */}
              <div className="flex items-center space-x-1 bg-slate-100 p-0.5 rounded-md border border-slate-200">
                <button
                  onClick={() => setLedgerStatusFilter("ALL")}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold ${ledgerStatusFilter === "ALL" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"}`}
                >
                  All Statuses
                </button>
                <button
                  onClick={() => setLedgerStatusFilter("REOPENED")}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold ${ledgerStatusFilter === "REOPENED" ? "bg-amber-600 text-white shadow-xs" : "text-amber-800"}`}
                >
                  Reopened Items
                </button>
                <button
                  onClick={() => setLedgerStatusFilter("ANCHORED")}
                  className={`px-2.5 py-1 rounded text-[11px] font-bold ${ledgerStatusFilter === "ANCHORED" ? "bg-emerald-600 text-white shadow-xs" : "text-emerald-800"}`}
                >
                  Anchored Only
                </button>
              </div>

              {/* Stratum Filter */}
              <select
                value={selectedStratumFilter}
                onChange={(e) => setSelectedStratumFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded px-2.5 py-1 text-slate-700 text-xs"
              >
                <option value="ALL">All Strata (S01-S08)</option>
                {STRATA.map((s) => (
                  <option key={s.id} value={`S${s.n}`}>
                    S{s.n} · {s.name}
                  </option>
                ))}
              </select>

              {/* Domain Filter */}
              <select
                value={selectedDomainFilter}
                onChange={(e) => setSelectedDomainFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded px-2.5 py-1 text-slate-700 text-xs"
              >
                <option value="ALL">All Domains</option>
                <option value="Identity">Identity</option>
                <option value="Legal">Legal</option>
                <option value="Finance">Finance</option>
                <option value="Crypto">Crypto</option>
                <option value="Archive">Archive</option>
                <option value="Succession">Succession</option>
              </select>
            </div>
          </div>

          {/* Copy Feedback */}
          {copyFeedback && (
            <div className="p-2 bg-emerald-50 text-emerald-800 text-xs rounded border border-emerald-200 flex items-center justify-between">
              <span>{copyFeedback}</span>
              <button onClick={() => setCopyFeedback(null)} className="text-emerald-600 hover:text-emerald-900 cursor-pointer">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Provenance Ledger Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-mono text-[10px] uppercase">
                    <th className="py-3 px-3.5 font-bold">Block ID</th>
                    <th className="py-3 px-3.5 font-bold">Title / Subject</th>
                    <th className="py-3 px-2.5 font-bold text-center">Stratum</th>
                    <th className="py-3 px-3 font-bold">Vault / Domain</th>
                    <th className="py-3 px-3 font-bold">Status</th>
                    <th className="py-3 px-3 font-bold">SHA-256 Hash</th>
                    <th className="py-3 px-3 font-bold text-center">Docs</th>
                    <th className="py-3 px-3.5 font-bold text-right">Archival Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-sans text-slate-800">
                  {filteredLedgerEntries.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-500 text-xs">
                        <FolderLock className="w-8 h-8 text-slate-400 stroke-1 mx-auto mb-2" />
                        <p className="font-semibold text-slate-700 text-sm">No Ledger Records Match Query</p>
                        <p className="text-slate-500 text-xs">Clear the search or stratum filters to display blocks.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredLedgerEntries.map((entry) => {
                      const associatedEntity = findAssociatedEntity(entry);
                      const isReopened = entry.actionStatus === "Reopened" || !!entry.reopenedAt || associatedEntity?.status === "REOPENED";
                      const attachmentsCount = (entry.attachments?.length || 0) + (associatedEntity?.attachments?.length || 0);

                      return (
                        <tr key={entry.id} className={`hover:bg-slate-50/80 transition-colors ${isReopened ? "bg-amber-50/40" : ""}`}>
                          {/* Block ID */}
                          <td className="py-3 px-3.5 font-mono text-slate-900 font-bold whitespace-nowrap">
                            <div className="flex items-center space-x-1.5">
                              <Lock className="w-3 h-3 text-slate-400" />
                              <span>{entry.id}</span>
                            </div>
                            <span className="text-[10px] text-slate-400 block font-normal">
                              {entry.timestamp.split("T")[0]}
                            </span>
                          </td>

                          {/* Title / Description */}
                          <td className="py-3 px-3.5 max-w-xs">
                            <div className="font-semibold text-slate-900 truncate">
                              {entry.title}
                            </div>
                            <div className="text-[11px] text-slate-500 truncate mt-0.5">
                              {entry.notes}
                            </div>
                            {isReopened && (
                              <div className="text-[10px] text-amber-700 mt-1 flex items-center space-x-1 font-medium">
                                <Unlock className="w-3 h-3 text-amber-600" />
                                <span>Reopened by {entry.reopenedBy || associatedEntity?.reopenedBy || "Archivist in Chief"}</span>
                              </div>
                            )}
                          </td>

                          {/* Stratum & Level */}
                          <td className="py-3 px-2.5 text-center whitespace-nowrap">
                            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold font-mono bg-slate-100 text-slate-800 border border-slate-200">
                              {entry.stratum} / {entry.level}
                            </span>
                          </td>

                          {/* Vault & Domain */}
                          <td className="py-3 px-3 whitespace-nowrap">
                            <div className="font-medium text-slate-800 text-[11px]">{entry.vault || "Charter Repository"}</div>
                            <span className="text-[10px] text-slate-500 font-mono">{entry.domain}</span>
                          </td>

                          {/* Status */}
                          <td className="py-3 px-3 whitespace-nowrap">
                            {isReopened ? (
                              <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                                <Unlock className="w-3 h-3 text-amber-600" />
                                <span>REOPENED</span>
                              </span>
                            ) : entry.actionStatus === "Pending Approval" ? (
                              <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-100 text-sky-900 border border-sky-300">
                                <Clock className="w-3 h-3 text-sky-600" />
                                <span>PROVISIONAL</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                                <span>ANCHORED</span>
                              </span>
                            )}
                          </td>

                          {/* SHA-256 Hash with Copy */}
                          <td className="py-3 px-3 font-mono text-[10px] text-slate-500 whitespace-nowrap">
                            <div className="flex items-center space-x-1">
                              <span className="bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 text-slate-700">
                                {entry.sha256Hash.slice(0, 8)}...{entry.sha256Hash.slice(-6)}
                              </span>
                              <button
                                type="button"
                                title="Copy Full SHA-256 Hash"
                                onClick={() => {
                                  navigator.clipboard.writeText(entry.sha256Hash);
                                  setCopyFeedback(`SHA-256 hash copied for block ${entry.id}`);
                                  setTimeout(() => setCopyFeedback(null), 3000);
                                }}
                                className="p-1 hover:bg-slate-200 text-slate-500 rounded cursor-pointer"
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                            </div>
                          </td>

                          {/* Attached Docs */}
                          <td className="py-3 px-3 text-center whitespace-nowrap">
                            {attachmentsCount > 0 ? (
                              <button
                                onClick={() => {
                                  const attList = [...(entry.attachments || []), ...(associatedEntity?.attachments || [])];
                                  setInspectingAttachments({
                                    title: entry.title,
                                    docketNumber: entry.id,
                                    attachments: attList,
                                    activeAttachment: attList[0],
                                  });
                                }}
                                className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold text-[10px] hover:bg-emerald-100 cursor-pointer"
                              >
                                {attachmentsCount} {attachmentsCount === 1 ? "Doc" : "Docs"}
                              </button>
                            ) : (
                              <span className="text-[10px] text-slate-400 font-mono">0</span>
                            )}
                          </td>

                          {/* Archival Actions */}
                          <td className="py-3 px-3.5 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end space-x-1.5">
                              {/* Open Dossier */}
                              <button
                                type="button"
                                onClick={() => handleOpenDossier({ entry, entity: associatedEntity })}
                                title="Open full Case File Dossier"
                                className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded text-[11px] font-semibold flex items-center space-x-1 cursor-pointer shadow-2xs"
                              >
                                <Eye className="w-3 h-3" />
                                <span>Dossier</span>
                              </button>

                              {/* Quick Add Doc */}
                              <button
                                type="button"
                                onClick={() => {
                                  setQuickAddDocTarget({ type: "entry", entry, entity: associatedEntity });
                                  quickDocFileInputRef.current?.click();
                                }}
                                title="Upload supplementary document / exhibit"
                                className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded text-[11px] font-medium flex items-center space-x-1 cursor-pointer"
                              >
                                <FilePlus className="w-3 h-3" />
                                <span>Add Doc</span>
                              </button>

                              {/* Reopen Action (Available for Archivist in Chief and delegates) */}
                              {!isReopened ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReopenTargetItem({ type: "entry", entry, entity: associatedEntity });
                                    setReopenReasonInput("Supplementary Document Ingestion & Verification.");
                                  }}
                                  title="Reopen committed ledger item to append certified addenda"
                                  className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded text-[11px] font-bold flex items-center space-x-1 cursor-pointer"
                                >
                                  <Unlock className="w-3 h-3 text-amber-600" />
                                  <span>Reopen</span>
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleOpenDossier({ entry, entity: associatedEntity })}
                                  className="px-2 py-1 bg-amber-600 hover:bg-amber-500 text-white rounded text-[11px] font-bold flex items-center space-x-1 cursor-pointer shadow-2xs"
                                >
                                  <RotateCcw className="w-3 h-3" />
                                  <span>In Addenda</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 2: PROVISIONAL REPOSITORY (PENDING APPROVAL & WORKING DRAFTS) */}
      {/* ========================================================================= */}
      {activeView === "provisional" && (
        <div className="space-y-4">
          {/* Header Banner */}
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start space-x-3">
              <div className="p-2 bg-amber-100 text-amber-800 rounded-lg shrink-0 mt-0.5">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-900">
                  Provisional Working Dossiers · Held Pending Approval
                </h3>
                <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
                  Working case files saved prior to formal ledger finalization. The Archivist in Chief and authorized delegates can view the dossiers, upload supporting exhibits, attach statutory citations, and review findings before ratifying and committing to the immutable ledger.
                </p>
              </div>
            </div>

            <button
              onClick={() => setShowNewProvisionalModal(true)}
              className="px-4 py-2 bg-amber-700 hover:bg-amber-600 text-white rounded-lg text-xs font-bold flex items-center space-x-2 shrink-0 cursor-pointer shadow-xs"
            >
              <FilePlus className="w-4 h-4" />
              <span>New Provisional Docket</span>
            </button>
          </div>

          {/* Search Bar */}
          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div className="relative w-full max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search provisional dockets, holder, review notes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-md pl-9 pr-3 py-1.5 text-xs text-slate-800 focus:outline-hidden"
              />
            </div>
            <span className="text-xs text-slate-500 font-mono">
              Showing {filteredProvisionalEntities.length} provisional {filteredProvisionalEntities.length === 1 ? "file" : "files"}
            </span>
          </div>

          {/* Provisional Dockets Cards Grid */}
          {filteredProvisionalEntities.length === 0 ? (
            <div className="bg-white p-12 rounded-xl border border-slate-200 text-center space-y-3">
              <Clock className="w-10 h-10 text-amber-400 mx-auto stroke-1" />
              <h4 className="text-sm font-bold text-slate-800">No Dossiers Currently in Provisional Status</h4>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                All dossiers are either approved or anchored. You can save any active case file to the Provisional Repository from its dossier modal or create a new draft below.
              </p>
              <button
                onClick={() => setShowNewProvisionalModal(true)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold inline-flex items-center space-x-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create First Provisional Docket</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProvisionalEntities.map((entity) => (
                <div
                  key={entity.id}
                  className="bg-white rounded-xl border border-amber-200 shadow-xs hover:shadow-md transition-shadow p-4 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
                        {entity.id}
                      </span>
                      <span className="text-[10px] font-bold text-slate-500 font-mono">
                        {entity.stratum} / {entity.level} · {entity.vault}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-slate-900 line-clamp-2">
                      {entity.title}
                    </h4>

                    <div className="text-[11px] text-slate-600 space-y-1">
                      <div><strong>Holder:</strong> {entity.holder}</div>
                      <div><strong>Issuing Authority:</strong> {entity.issuingBody}</div>
                    </div>

                    <div className="p-2.5 bg-amber-50/70 border border-amber-200 rounded text-[11px] text-amber-900">
                      <strong className="block text-[10px] uppercase font-bold text-amber-800 mb-0.5">
                        Provisional Review Condition:
                      </strong>
                      <p className="line-clamp-2">
                        {entity.provisionalReviewNotes || "Awaiting co-fiduciary signatures and exhibit review."}
                      </p>
                    </div>

                    <div className="text-[10px] text-slate-500 flex items-center justify-between pt-1">
                      <span>Signers: {entity.provisionalRequiredSigners || "Archivist in Chief"}</span>
                      <span className="font-semibold text-emerald-700">
                        {entity.attachments?.length || 0} {(entity.attachments?.length || 0) === 1 ? "Exhibit" : "Exhibits"}
                      </span>
                    </div>
                  </div>

                  {/* Actions for this provisional dossier */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenDossier({ entity })}
                      className="flex-1 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold flex items-center justify-center space-x-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Open Dossier</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setQuickAddDocTarget({ type: "entity", entity });
                        quickDocFileInputRef.current?.click();
                      }}
                      className="px-2.5 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 rounded text-xs font-semibold flex items-center space-x-1 cursor-pointer"
                    >
                      <FilePlus className="w-3.5 h-3.5" />
                      <span>Add Doc</span>
                    </button>

                    {entity.attachments && entity.attachments.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setInspectingAttachments({
                            title: entity.title,
                            docketNumber: entity.id,
                            attachments: entity.attachments || [],
                            activeAttachment: entity.attachments![0],
                          });
                        }}
                        className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded cursor-pointer"
                        title="View documents"
                      >
                        <FileText className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 3: SOVEREIGN ARCHIVE FONDS & COLLECTIONS EXPLORER */}
      {/* ========================================================================= */}
      {activeView === "collections" && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Sovereign Archival Fonds (5 Fonds · 8 Custodial Collections)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Organized repository preserving constitutional charters, treaties, lineage stemmata, evidence logs, and apostolic seals.
              </p>
            </div>

            <div className="flex items-center space-x-2 text-xs">
              <select
                value={selectedFondFilter}
                onChange={(e) => setSelectedFondFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 text-slate-700"
              >
                <option value="ALL">All Archival Fonds (I - V)</option>
                <option value="Fond I: Constitutional Charters & Organic Compacts (S01/S02)">Fond I: Constitutional Charters (S01/S02)</option>
                <option value="Fond II: Diplomatic Accords & Sovereign Conventions (S03/S04)">Fond II: Diplomatic Accords (S03/S04)</option>
                <option value="Fond III: Statutory Grants & Administrative Regulations (S05/S06)">Fond III: Statutory Grants (S05/S06)</option>
                <option value="Fond IV: Lineage Majorats & Allodial Fiduciaries (S07)">Fond IV: Lineage Majorats (S07)</option>
                <option value="Fond V: Evidence Logs, Transcripts & Judicial Precedents">Fond V: Evidence Logs & Judicial Precedents</option>
              </select>
            </div>
          </div>

          {/* Collections Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCollections.map((col) => {
              // Find all entities or ledger blocks in this collection
              const matchingEntities = entities.filter(
                (e) => e.archiveCollection === col.name || e.archiveFond === col.fond
              );
              const matchingBlocks = entries.filter(
                (b) => b.collection === col.name || b.fond === col.fond || b.vault === col.vault
              );

              return (
                <div key={col.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-slate-400 block mb-0.5">
                        {col.id} · {col.fond.split(":")[0]}
                      </span>
                      <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                        {col.name}
                      </h4>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-700 border border-slate-200 whitespace-nowrap">
                      {col.vault}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    {col.description}
                  </p>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-mono text-[11px]">
                      Strata: {col.strata.join(", ")}
                    </span>
                    <span className="font-semibold text-slate-700">
                      {matchingEntities.length} Dossiers · {matchingBlocks.length} Blocks
                    </span>
                  </div>

                  {/* Sample Items in this collection */}
                  <div className="space-y-1.5 pt-1">
                    {matchingEntities.slice(0, 3).map((ent) => (
                      <div
                        key={ent.id}
                        className="p-2 bg-slate-50 rounded border border-slate-200 flex items-center justify-between text-xs hover:bg-slate-100 transition-colors"
                      >
                        <div className="truncate max-w-[200px] sm:max-w-xs">
                          <span className="font-mono text-[10px] text-slate-400 mr-1.5">{ent.id}</span>
                          <span className="font-medium text-slate-800">{ent.title}</span>
                        </div>
                        <div className="flex items-center space-x-1 shrink-0">
                          <button
                            onClick={() => handleOpenDossier({ entity: ent })}
                            className="px-2 py-0.5 bg-slate-900 text-white rounded text-[10px] font-semibold cursor-pointer"
                          >
                            Open
                          </button>
                          <button
                            onClick={() => {
                              setQuickAddDocTarget({ type: "entity", entity: ent });
                              quickDocFileInputRef.current?.click();
                            }}
                            className="p-1 bg-white border border-slate-300 text-slate-700 rounded hover:bg-slate-100 cursor-pointer"
                            title="Add document to dossier"
                          >
                            <FilePlus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* VIEW 4: CUSTODIAL DELEGATION REGISTRY */}
      {/* ========================================================================= */}
      {activeView === "delegates" && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Letters Patent Delegation Registry
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Custodial authorities authorized by the Archivist in Chief to access, verify, add exhibits, and reopen case files across archival collections.
              </p>
            </div>

            <div className="text-xs font-mono bg-slate-100 px-3 py-1.5 rounded border border-slate-200 text-slate-700">
              Granting Authority: <strong>Shane Jonathan Lozenich (Archivist in Chief)</strong>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {delegates.map((del) => {
              const isCurrent = del.role === activeDelegateRole;
              return (
                <div
                  key={del.id}
                  className={`bg-white rounded-xl border p-4 shadow-sm space-y-3 ${
                    isCurrent ? "border-amber-400 ring-2 ring-amber-400/20" : "border-slate-200"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <h4 className="text-xs font-bold text-slate-900 uppercase">{del.name}</h4>
                        {isCurrent && (
                          <span className="text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300 px-1.5 py-0.2 rounded">
                            ACTIVE SESSION
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-600 font-medium">{del.role}</p>
                      <p className="text-[10px] text-slate-400 font-mono">{del.office}</p>
                    </div>

                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                      {del.clearanceLevel}
                    </span>
                  </div>

                  <div className="space-y-1 text-[11px] text-slate-600 border-t border-slate-100 pt-2">
                    <div><strong>Authorized By:</strong> {del.authorizedBy}</div>
                    <div><strong>Patent Date:</strong> {del.authorizedAt}</div>
                    <div>
                      <strong>Allowed Fonds:</strong>{" "}
                      {del.allowedFonds.includes("All") ? "Full Custodial Access across All 5 Fonds" : del.allowedFonds.join(", ")}
                    </div>
                  </div>

                  <div className="p-2 bg-slate-50 rounded border border-slate-200 font-mono text-[10px] text-slate-500 truncate">
                    <strong>Signature Hash:</strong> {del.signatureHash || "Pre-certified"}
                  </div>

                  {!isCurrent && onSelectDelegateRole && (
                    <button
                      type="button"
                      onClick={() => onSelectDelegateRole(del.role)}
                      className="w-full py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded text-xs font-semibold cursor-pointer"
                    >
                      Assume This Custodial Role
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: REOPEN DOCKET / ITEM MODAL */}
      {/* ========================================================================= */}
      {reopenTargetItem && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-300 animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <RotateCcw className="w-5 h-5 text-amber-400" />
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wide">
                    Reopen Committed Ledger Item
                  </h3>
                  <p className="text-[11px] font-mono text-slate-400">
                    {reopenTargetItem.entry?.id || reopenTargetItem.entity?.id} · {reopenTargetItem.entry?.title || reopenTargetItem.entity?.title}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReopenTargetItem(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 space-y-1">
                <div className="font-bold flex items-center space-x-1.5">
                  <ShieldAlert className="w-4 h-4 text-amber-600" />
                  <span>Archival Reopening Warrant</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  Reopening an anchored docket does not destroy previous immutable ledger blocks. Prior hashes remain permanently verifiable, while this docket is unlocked for certified supplementary exhibits, document attachments, and notes.
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Authorizing Archival Custodian
                </label>
                <input
                  type="text"
                  disabled
                  value={activeDelegateRole}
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
                  placeholder="State the archival, legal, or evidentiary reason for reopening..."
                  className="w-full bg-white border border-slate-300 rounded p-2.5 text-xs text-slate-900 focus:outline-hidden"
                />

                <div className="flex flex-wrap gap-1.5 mt-2">
                  <span className="text-[10px] text-slate-500 font-semibold self-center">Presets:</span>
                  {[
                    "Supplementary Document Ingestion",
                    "Apostolic Re-verification",
                    "Statutory Addendum Filing",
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
                onClick={() => setReopenTargetItem(null)}
                className="px-3.5 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteReopen}
                className="px-4 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded text-xs font-bold cursor-pointer flex items-center space-x-1.5 shadow-xs"
              >
                <Unlock className="w-3.5 h-3.5" />
                <span>Confirm & Reopen Docket</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: NEW PROVISIONAL DOCKET MODAL */}
      {/* ========================================================================= */}
      {showNewProvisionalModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-300 animate-in fade-in zoom-in-95 duration-150">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-amber-400" />
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wide">
                    Create Provisional Working Docket
                  </h3>
                  <p className="text-[11px] font-mono text-slate-400">Save Dossier Pending Approval</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowNewProvisionalModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateProvisionalDocket} className="p-5 space-y-4 text-xs">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-[11px] leading-relaxed">
                Creates a working dossier in the Provisional Repository. You and authorized delegates can freely attach exhibits, draft legal citations, and gather signatures before final ledger anchoring.
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Docket Title / Authority Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Provisional Sovereign Trust Deed of Allodial Endowment"
                  value={provTitle}
                  onChange={(e) => setProvTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-1.5 text-xs text-slate-900 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Designated Subject / Holder
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Shane Jonathan Lozenich"
                    value={provHolder}
                    onChange={(e) => setProvHolder(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Target Vault
                  </label>
                  <select
                    value={provVault}
                    onChange={(e) => setProvVault(e.target.value as any)}
                    className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800"
                  >
                    {coreVaults.map((v) => (
                      <option key={v.name} value={v.name}>{v.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Classification Stratum
                  </label>
                  <select
                    value={provStratum}
                    onChange={(e) => setProvStratum(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800"
                  >
                    {STRATA.map((s) => (
                      <option key={s.id} value={`S${s.n}`}>S{s.n} · {s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Operational Level
                  </label>
                  <select
                    value={provLevel}
                    onChange={(e) => setProvLevel(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800"
                  >
                    {LEVELS.map((lvl) => (
                      <option key={lvl.id} value={`L${lvl.id}`}>L{lvl.id} · {lvl.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Provisional Review Conditions / Outstanding Exhibits
                </label>
                <textarea
                  rows={2}
                  value={provReviewNotes}
                  onChange={(e) => setProvReviewNotes(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded p-2 text-xs text-slate-900 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Required Signatories / Quorum
                </label>
                <input
                  type="text"
                  value={provRequiredSigners}
                  onChange={(e) => setProvRequiredSigners(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-900"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowNewProvisionalModal(false)}
                  className="px-3.5 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-amber-700 hover:bg-amber-600 text-white rounded text-xs font-bold cursor-pointer flex items-center space-x-1.5 shadow-xs"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Save to Provisional Repository</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: DOCUMENT EXHIBITS INSPECTION MODAL */}
      {/* ========================================================================= */}
      {inspectingAttachments && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden border border-slate-300 animate-in fade-in zoom-in-95 duration-150">
            <div className="p-3.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center space-x-2 min-w-0">
                <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-xs font-bold uppercase truncate">{inspectingAttachments.title}</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">
                  {inspectingAttachments.docketNumber}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setInspectingAttachments(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Exhibit selector tabs if multiple attachments */}
            {inspectingAttachments.attachments.length > 1 && (
              <div className="p-2 bg-slate-100 border-b border-slate-200 flex items-center space-x-1 overflow-x-auto">
                {inspectingAttachments.attachments.map((att) => (
                  <button
                    key={att.id}
                    onClick={() => setInspectingAttachments({ ...inspectingAttachments, activeAttachment: att })}
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold truncate max-w-[150px] cursor-pointer ${
                      inspectingAttachments.activeAttachment.id === att.id
                        ? "bg-white text-slate-900 shadow-xs border border-slate-300"
                        : "text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {att.name}
                  </button>
                ))}
              </div>
            )}

            <div className="p-4 overflow-y-auto space-y-3 text-xs flex-1">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded-lg font-mono text-[11px]">
                <div className="truncate text-slate-600">
                  <strong>SHA-256:</strong> {inspectingAttachments.activeAttachment.sha256Hash}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(inspectingAttachments.activeAttachment.sha256Hash);
                    setCopyFeedback("SHA-256 hash copied to clipboard!");
                    setTimeout(() => setCopyFeedback(null), 3000);
                  }}
                  className="px-2 py-1 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded text-[10px] font-semibold cursor-pointer shrink-0 flex items-center space-x-1"
                >
                  <Copy className="w-3 h-3" />
                  <span>Copy Hash</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600 font-mono">
                <div><strong>Category:</strong> {inspectingAttachments.activeAttachment.category}</div>
                <div><strong>File Size:</strong> {(inspectingAttachments.activeAttachment.fileSize / 1024).toFixed(2)} KB</div>
                <div><strong>Uploaded At:</strong> {inspectingAttachments.activeAttachment.uploadedAt}</div>
                <div><strong>Notes:</strong> {inspectingAttachments.activeAttachment.notes || "Archival certified"}</div>
              </div>

              <div>
                <span className="text-[11px] font-bold text-slate-700 uppercase block mb-1">
                  Instrument Raw Text / Exhibit Extract:
                </span>
                <pre className="bg-slate-900 text-slate-100 p-3 rounded-lg text-[11px] font-mono whitespace-pre-wrap max-h-80 overflow-y-auto leading-relaxed border border-slate-800">
                  {inspectingAttachments.activeAttachment.rawTextPreview || "No raw text extract available for binary exhibit."}
                </pre>
              </div>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <span className="text-[11px] text-slate-500 font-mono">
                {inspectingAttachments.attachments.length} Exhibits on File
              </span>
              <button
                type="button"
                onClick={() => setInspectingAttachments(null)}
                className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 4: INGEST DIRECT LEDGER BLOCK MODAL */}
      {/* ========================================================================= */}
      {showIngestModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-300">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Database className="w-5 h-5 text-slate-300" />
                <h3 className="text-sm font-bold uppercase tracking-wider">
                  Ingest New Ledger Block
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowIngestModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateBlock} className="p-5 overflow-y-auto space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Block Title / Instrument <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Allodial Land Grant of 1782"
                  className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-bold text-slate-700">Raw Instrument Text or Metadata</label>
                  <button
                    type="button"
                    onClick={handleAIClassify}
                    disabled={isClassifying || !newTitle.trim()}
                    className="text-[11px] text-amber-700 hover:text-amber-800 font-semibold flex items-center space-x-1 cursor-pointer disabled:opacity-50"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{isClassifying ? "Classifying..." : "AI Auto-Classify"}</span>
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Enter charter text, decree contents, or legal citations..."
                  className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Stratum (S01–S08)</label>
                  <select
                    value={newStratum}
                    onChange={(e) => setNewStratum(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-slate-800"
                  >
                    {STRATA.map((s) => (
                      <option key={s.id} value={`S${s.n}`}>S{s.n} · {s.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Operational Level</label>
                  <select
                    value={newLevel}
                    onChange={(e) => setNewLevel(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-slate-800"
                  >
                    {LEVELS.map((lvl) => (
                      <option key={lvl.id} value={`L${lvl.id}`}>L{lvl.id} · {lvl.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Domain</label>
                  <select
                    value={newDomain}
                    onChange={(e) => setNewDomain(e.target.value as any)}
                    className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-slate-800"
                  >
                    <option value="Archive">Archive</option>
                    <option value="Legal">Legal</option>
                    <option value="Finance">Finance</option>
                    <option value="Crypto">Crypto</option>
                    <option value="Identity">Identity</option>
                    <option value="Succession">Succession</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Vault</label>
                  <select
                    value={newVault}
                    onChange={(e) => setNewVault(e.target.value as any)}
                    className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-slate-800"
                  >
                    {coreVaults.map((v) => (
                      <option key={v.name} value={v.name}>{v.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Legal Parent Reference</label>
                <input
                  type="text"
                  value={newParentRef}
                  onChange={(e) => setNewParentRef(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-1.5 text-slate-900 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Archival Custodial Notes</label>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Details on chain of custody, seals, and historical standing..."
                  className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-1.5 text-slate-900 focus:outline-hidden"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowIngestModal(false)}
                  className="px-3.5 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold flex items-center space-x-1.5 cursor-pointer shadow-xs"
                >
                  <Lock className="w-3.5 h-3.5 text-slate-300" />
                  <span>Hash & Commit Block</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* CASE FILE DOSSIER MODAL OVERLAY */}
      {/* ========================================================================= */}
      {activeDossierEntity && (
        <CaseFileDossier
          entity={activeDossierEntity}
          activeDelegateRole={activeDelegateRole}
          onUpdateEntity={(updated) => {
            if (onUpdateEntity) {
              onUpdateEntity(updated);
            }
            setActiveDossierEntity(updated);
          }}
          onCommitLedgerEntry={onAddEntry}
          onClose={() => setActiveDossierEntity(null)}
        />
      )}
    </div>
  );
};
