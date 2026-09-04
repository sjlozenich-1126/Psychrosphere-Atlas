import React, { useState, useRef, useEffect } from "react";
import {
  SystemLifecycleEntity,
  SystemActionVerb,
  AuthorityTargetType,
  CoreVaultType,
  ProvenanceLedgerEntry,
} from "../../types";
import {
  INITIAL_SYSTEM_ENTITIES,
  evaluateAuthorityDocument,
  STRATA_WEIGHTS,
  LEVEL_FACTORS,
} from "../../utils/authorityFormula";
import { processLoadedFile, ExtractedDocumentData } from "../../utils/documentReader";
import { SectionDocUploader } from "./SectionDocUploader";
import { ClassificationBreakdown } from "./ClassificationBreakdown";
import { CaseFileDossier } from "./CaseFileDossier";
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
  UserCheck,
  Building2,
  Lock,
  ChevronRight,
  Trash2,
  FolderLock,
  Upload,
  Download,
  FileUp,
  FileCheck2,
  Scale,
  Award,
  Sparkles,
  Check,
  X,
  Clock,
  Printer,
  Archive,
  FolderCheck,
} from "lucide-react";

interface SystemLifecycleEngineProps {
  onCommitLedgerEntry?: (entry: ProvenanceLedgerEntry) => void;
  onNavigateTab?: (tab: string) => void;
  entities?: SystemLifecycleEntity[];
  onUpdateEntity?: (updated: SystemLifecycleEntity) => void;
  onAddEntity?: (newEntity: SystemLifecycleEntity) => void;
  activeDelegateRole?: string;
}

export const SystemLifecycleEngine: React.FC<SystemLifecycleEngineProps> = ({
  onCommitLedgerEntry,
  onNavigateTab,
  entities: externalEntities,
  onUpdateEntity,
  onAddEntity,
  activeDelegateRole = "Archivist in Chief",
}) => {
  const [localEntities, setLocalEntities] = useState<SystemLifecycleEntity[]>(INITIAL_SYSTEM_ENTITIES);
  const entities = externalEntities || localEntities;

  const handleAddNewEntity = (newEntity: SystemLifecycleEntity) => {
    if (onAddEntity) {
      onAddEntity(newEntity);
    } else {
      setLocalEntities((prev) => [newEntity, ...prev]);
    }
  };

  const handleUpdateSingleEntity = (updated: SystemLifecycleEntity) => {
    if (onUpdateEntity) {
      onUpdateEntity(updated);
    } else {
      setLocalEntities((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
    }
  };

  const [selectedEntity, setSelectedEntity] = useState<SystemLifecycleEntity | null>(
    entities[0] || null
  );
  const [activeVerb, setActiveVerb] = useState<SystemActionVerb>("Classify");
  const [searchTerm, setSearchTerm] = useState("");
  const [targetTypeFilter, setTargetTypeFilter] = useState<string>("ALL");

  // Case File Dossier & Classification Breakdown State
  const [isCaseFileOpen, setIsCaseFileOpen] = useState(false);
  const [activeCaseFileEntity, setActiveCaseFileEntity] = useState<SystemLifecycleEntity | null>(null);
  const [latestEvaluatedEntity, setLatestEvaluatedEntity] = useState<SystemLifecycleEntity | null>(null);
  const [lastExecutedVerb, setLastExecutedVerb] = useState<SystemActionVerb | null>(null);

  // File Upload State
  const [isReadingFile, setIsReadingFile] = useState(false);
  const [fileReadError, setFileReadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Section-specific uploaded documents
  const [sectionDocs, setSectionDocs] = useState<Partial<Record<SystemActionVerb, ExtractedDocumentData>>>({});

  // Active Action Execution Feedback Toast
  const [executionFeedback, setExecutionFeedback] = useState<{
    verb: string;
    targetTitle: string;
    message: string;
    timestamp: string;
  } | null>(null);
  const [executingVerb, setExecutingVerb] = useState<string | null>(null);

  // 1. Classify State
  const [classifyStratum, setClassifyStratum] = useState("S02");
  const [classifyLevel, setClassifyLevel] = useState("L3");
  const [classifyVault, setClassifyVault] = useState<CoreVaultType>("Charter Repository");

  // 2. Categorize State
  const [categorizeBranch, setCategorizeBranch] = useState("Deep Authority Chain");
  const [categorizeTargetType, setCategorizeTargetType] = useState<AuthorityTargetType>("Royal Charter / Sovereign Seal");
  const [categorizeDomain, setCategorizeDomain] = useState("Governance & Majorat Covenants");

  // 3. Appoint / Determine State
  const [appointHolder, setAppointHolder] = useState("");
  const [appointTitle, setAppointTitle] = useState("");
  const [appointStanding, setAppointStanding] = useState("Inherent Sovereign Standing (S01/S02)");
  const [appointRole, setAppointRole] = useState("Sole Fiduciary Custodian");

  // 4. Approve / Deny State
  const [approveDecision, setApproveDecision] = useState<"APPROVED" | "DENIED" | "AUDIT">("APPROVED");
  const [approveReason, setApproveReason] = useState("Statutory parent authority verified under enabling charter");

  // 5. Balance State
  const [balanceCovenant, setBalanceCovenant] = useState("Constitutional Precedence Invariant (S01/S02 Bedrock)");
  const [balanceStandard, setBalanceStandard] = useState("Harmonized Dynamic (88/100)");

  // 6. Issue State
  const [issueInstrument, setIssueInstrument] = useState("Sovereign Charter Grant");
  const [issueSigners, setIssueSigners] = useState("3-of-5 Hardware Keyholders (Multi-Sig)");
  const [issueLedgerAnchor, setIssueLedgerAnchor] = useState(true);

  // 7. Revoke State
  const [revokeReason, setRevokeReason] = useState("Ultra Vires (Lack of Statutory Parent Grant under Loper Bright)");
  const [revokeScope, setRevokeScope] = useState("Immediate Void Ab Initio");

  // 8. Reorganize State
  const [reorganizeModel, setReorganizeModel] = useState("Direct Primogeniture Succession (Majorat)");
  const [reorganizeDirectives, setReorganizeDirectives] = useState(
    "Re-align successor branches, mandate 3-of-5 hardware keyholder signing, and enforce Security Level 8 Heir Protection covenants."
  );

  // 9. Create Form State
  const [formTitle, setFormTitle] = useState("");
  const [formHolder, setFormHolder] = useState("");
  const [formIssuingBody, setFormIssuingBody] = useState("");
  const [formTargetType, setFormTargetType] = useState<AuthorityTargetType>("Power / Office");
  const [formStratum, setFormStratum] = useState("S03");
  const [formLevel, setFormLevel] = useState("L3");
  const [formBranch, setFormBranch] = useState("Federal Government");
  const [formVault, setFormVault] = useState<CoreVaultType>("Charter Repository");
  const [formParentGrant, setFormParentGrant] = useState("");
  const [formDetails, setFormDetails] = useState("");

  // Sync state with selected entity when selection changes
  useEffect(() => {
    if (selectedEntity) {
      setClassifyStratum(selectedEntity.stratum);
      setClassifyLevel(selectedEntity.level);
      setClassifyVault(selectedEntity.vault);
      setCategorizeBranch(selectedEntity.branch);
      setCategorizeTargetType(selectedEntity.targetType);
      setAppointHolder(selectedEntity.holder);
      setAppointTitle(selectedEntity.title);
    }
  }, [selectedEntity?.id]);

  const verbs: { verb: SystemActionVerb; description: string; icon: React.FC<{ className?: string }> }[] = [
    { verb: "Classify", description: "Assign to 8-Strata, 5-Levels, and 6-Core Vaults", icon: Layers },
    { verb: "Categorize", description: "Group into institutional branches and operational domains", icon: SlidersHorizontal },
    { verb: "Appoint / Determine", description: "Designate office, title, or sovereign standing", icon: UserCheck },
    { verb: "Approve / Deny", description: "Evaluate statutory parent grant and render verdict", icon: Shield },
    { verb: "Balance", description: "Harmonize authority standing against Constitutional constraints", icon: Scale },
    { verb: "Issue", description: "Grant mandates, charters, seals, or administrative capacity", icon: Award },
    { verb: "Revoke", description: "Nullify ultra vires decrees, expired accreditations, or unauthorized tokens", icon: XCircle },
    { verb: "Reorganize", description: "Restructure succession trees, fiduciaries, or multi-sig signers", icon: RefreshCw },
    { verb: "Create", description: "Establish new institutional entity, trust, or charter", icon: Plus },
  ];

  const updateEntityInList = (updated: SystemLifecycleEntity) => {
    if (onUpdateEntity) {
      onUpdateEntity(updated);
    }
    setLocalEntities((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
    setSelectedEntity(updated);
    setLatestEvaluatedEntity(updated);
    if (activeCaseFileEntity && activeCaseFileEntity.id === updated.id) {
      setActiveCaseFileEntity(updated);
    }
  };

  const handleSectionDocumentRenamed = (verb: SystemActionVerb, newName: string) => {
    const trimmed = newName.trim();
    if (!trimmed) return;

    setSectionDocs((prev) => {
      const existing = prev[verb];
      if (!existing) return prev;
      return {
        ...prev,
        [verb]: {
          ...existing,
          fileName: trimmed,
          extractedMetadata: {
            ...existing.extractedMetadata,
            title: trimmed,
          },
        },
      };
    });

    if (verb === "Create") {
      setFormTitle(trimmed);
    } else if (verb === "Appoint / Determine") {
      setAppointTitle(trimmed);
    } else if (selectedEntity) {
      const updated: SystemLifecycleEntity = {
        ...selectedEntity,
        title: trimmed,
        historyLog: [
          ...selectedEntity.historyLog,
          `${new Date().toISOString().split("T")[0]}: Document renamed to "${trimmed}" during ${verb} operation`,
        ],
      };
      updateEntityInList(updated);
    }

    setExecutionFeedback({
      verb: "Document Renamed",
      targetTitle: trimmed,
      message: `Updated document name to "${trimmed}" for ${verb} operation.`,
      timestamp: new Date().toLocaleTimeString(),
    });
  };

  const handlePrintRegistry = () => {
    window.print();
  };

  const handleExportAllJSON = () => {
    const payload = {
      recordType: "PSYCHROSPHERE_SYSTEM_AUTHORITY_REGISTRY",
      timestamp: new Date().toISOString(),
      entityCount: entities.length,
      entities,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Authority_Registry_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportAllCSV = () => {
    const headers = [
      "ID",
      "Title",
      "Target Type",
      "Holder",
      "Issuing Body",
      "Stratum",
      "Level",
      "Branch",
      "Vault",
      "Power Metric",
      "Status",
      "Fond",
      "Collection",
      "Archived",
      "Ledger Block",
      "Effective Date",
    ];
    const rows = entities.map((e) => [
      `"${e.id}"`,
      `"${e.title.replace(/"/g, '""')}"`,
      `"${e.targetType}"`,
      `"${e.holder.replace(/"/g, '""')}"`,
      `"${e.issuingBody.replace(/"/g, '""')}"`,
      `"${e.stratum}"`,
      `"${e.level}"`,
      `"${e.branch}"`,
      `"${e.vault}"`,
      e.powerMetric,
      `"${e.status}"`,
      `"${(e.fond || "").replace(/"/g, '""')}"`,
      `"${(e.collection || "").replace(/"/g, '""')}"`,
      e.isArchived ? "YES" : "NO",
      `"${e.ledgerBlockId || ""}"`,
      `"${e.effectiveDate}"`,
    ]);
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Authority_Registry_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsReadingFile(true);
    setFileReadError(null);
    try {
      const extracted: ExtractedDocumentData = await processLoadedFile(file);
      const meta = extracted.extractedMetadata;

      const evaluation = evaluateAuthorityDocument({
        documentTitle: meta.title || file.name,
        documentType: (meta.documentType as AuthorityTargetType) || "Institutional Structure / Agency",
        rawText: extracted.rawText,
        issuingAuthority: meta.issuingAuthority,
        citedStatuteOrCharter: meta.citedStatuteOrCharter,
        subjectIdentity: meta.subjectIdentity,
      });

      const newEntity: SystemLifecycleEntity = {
        id: `SYS-${Date.now().toString().slice(-4)}`,
        title: meta.title || file.name,
        targetType: (meta.documentType as AuthorityTargetType) || "Institutional Structure / Agency",
        holder: meta.subjectIdentity || "Authenticated Subject",
        issuingBody: meta.issuingAuthority || "Issuing Body of Record",
        stratum: evaluation.classifiedStratum,
        level: evaluation.classifiedLevel,
        branch: evaluation.branch,
        vault: evaluation.targetVault,
        status: evaluation.decision,
        appointedValue: 0,
        powerMetric: evaluation.powerScore,
        parentGrant: meta.citedStatuteOrCharter || "Direct Organic Authority",
        effectiveDate: meta.datesFound?.[0] || new Date().toISOString().split("T")[0],
        nextStep: evaluation.nextPrescribedAction,
        formulaCalculation: `${evaluation.mathematicalFormulaBreakdown.formulaName} (SHA-256: ${extracted.sha256Hash.slice(0, 12)}...)`,
        historyLog: [
          `${new Date().toISOString().split("T")[0]}: Ingested from real file "${file.name}" (SHA-256: ${extracted.sha256Hash.slice(0, 16)}...)`,
          `${new Date().toISOString().split("T")[0]}: Classified to ${evaluation.classifiedStratum} (${evaluation.classifiedLevel}) -> ${evaluation.targetVault}`,
        ],
      };

      handleAddNewEntity(newEntity);
      setSelectedEntity(newEntity);
      setExecutionFeedback({
        verb: "Document Ingestion",
        targetTitle: newEntity.title,
        message: `Successfully uploaded, parsed, and registered as ${newEntity.id}.`,
        timestamp: new Date().toLocaleTimeString(),
      });
    } catch (err: any) {
      console.error("File parsing error:", err);
      setFileReadError(err.message || "Failed to parse document");
    } finally {
      setIsReadingFile(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSectionDocumentLoaded = (verb: SystemActionVerb, extracted: ExtractedDocumentData) => {
    setSectionDocs((prev) => ({ ...prev, [verb]: extracted }));

    const meta = extracted.extractedMetadata;
    const lower = extracted.rawText.toLowerCase();

    // 1. CLASSIFY: Auto-evaluate and set stratum, level, vault
    if (verb === "Classify") {
      const evaluation = evaluateAuthorityDocument({
        documentTitle: meta.title || extracted.fileName,
        documentType: (meta.documentType as AuthorityTargetType) || "Institutional Structure / Agency",
        rawText: extracted.rawText,
        issuingAuthority: meta.issuingAuthority,
        citedStatuteOrCharter: meta.citedStatuteOrCharter,
        subjectIdentity: meta.subjectIdentity,
      });
      setClassifyStratum(evaluation.classifiedStratum);
      setClassifyLevel(evaluation.classifiedLevel);
      setClassifyVault(evaluation.targetVault);
    }
    // 2. CATEGORIZE: Set branch, domain, target type
    else if (verb === "Categorize") {
      const evaluation = evaluateAuthorityDocument({
        documentTitle: meta.title || extracted.fileName,
        documentType: (meta.documentType as AuthorityTargetType) || "Institutional Structure / Agency",
        rawText: extracted.rawText,
        issuingAuthority: meta.issuingAuthority,
        citedStatuteOrCharter: meta.citedStatuteOrCharter,
        subjectIdentity: meta.subjectIdentity,
      });
      setCategorizeBranch(evaluation.branch);
      if (meta.documentType) {
        setCategorizeTargetType(meta.documentType as AuthorityTargetType);
      }
      if (lower.includes("identity") || lower.includes("birth") || lower.includes("passport")) {
        setCategorizeDomain("Identity & Sovereign Standing");
      } else if (lower.includes("court") || lower.includes("procedure") || lower.includes("docket")) {
        setCategorizeDomain("Legal & Administrative Procedure");
      } else if (lower.includes("monetary") || lower.includes("credit") || lower.includes("currency")) {
        setCategorizeDomain("Monetary & Fiduciary Custody");
      } else if (lower.includes("certificatory") || lower.includes("diplomatic") || lower.includes("seal")) {
        setCategorizeDomain("Certificatory & Diplomatic");
      } else {
        setCategorizeDomain("Governance & Majorat Covenants");
      }
    }
    // 3. APPOINT / DETERMINE: Set appointee, title, role, standing
    else if (verb === "Appoint / Determine") {
      if (meta.subjectIdentity) setAppointHolder(meta.subjectIdentity);
      if (meta.title) setAppointTitle(meta.title);
      if (lower.includes("trustee")) {
        setAppointRole("High Trustee of Record");
      } else if (lower.includes("envoy") || lower.includes("diplomatic")) {
        setAppointRole("Authorized Diplomatic Envoy");
        setAppointStanding("Diplomatic Extraterritorial Standing (S05)");
      } else if (lower.includes("board") || lower.includes("supervisory")) {
        setAppointRole("Supervisory Board Member");
      } else {
        setAppointRole("Sole Fiduciary Custodian");
      }
      if (lower.includes("sovereign") || lower.includes("inherent")) {
        setAppointStanding("Inherent Sovereign Standing (S01/S02)");
      }
    }
    // 4. APPROVE / DENY: Audit parent statutory grant under Loper Bright
    else if (verb === "Approve / Deny") {
      const citation = meta.citedStatuteOrCharter;
      const isUltraVires =
        !citation &&
        !lower.includes("statute") &&
        !lower.includes("article") &&
        !lower.includes("charter") &&
        !lower.includes("constitution");
      if (isUltraVires) {
        setApproveDecision("DENIED");
        setApproveReason(
          "Ultra vires ab initio: Document lacks valid statutory parent grant under Loper Bright review."
        );
      } else {
        setApproveDecision("APPROVED");
        setApproveReason(`Valid statutory authority confirmed: ${citation || "Direct organic mandate verified"}`);
      }
    }
    // 5. BALANCE: Calibrate against constitutional constraints
    else if (verb === "Balance") {
      if (lower.includes("separation of powers")) {
        setBalanceCovenant("Separation of Powers Equilibrium");
        setBalanceStandard("Strict Separation Audit (82/100)");
      } else if (lower.includes("zero-sum")) {
        setBalanceCovenant("Zero-Sum Sovereign Authority Equilibrium");
        setBalanceStandard("Maximum Equilibrium (95/100)");
      } else {
        setBalanceCovenant("Constitutional Precedence Invariant (S01/S02 Bedrock)");
        setBalanceStandard("Harmonized Dynamic (88/100)");
      }
    }
    // 6. ISSUE: Set instrument and enable cryptographic ledger anchor
    else if (verb === "Issue") {
      if (lower.includes("patent")) {
        setIssueInstrument("Letters Patent & Enrolled Covenants");
      } else if (lower.includes("seal") || lower.includes("attestation")) {
        setIssueInstrument("Certificatory Seal of Attestation");
      } else if (lower.includes("diplomatic") || lower.includes("safe conduct")) {
        setIssueInstrument("Safe Conduct Diplomatic Mandate");
      } else {
        setIssueInstrument("Sovereign Charter Grant");
      }
      setIssueLedgerAnchor(true);
    }
    // 7. REVOKE: Detect invalidity causes and set revoke parameters
    else if (verb === "Revoke") {
      if (lower.includes("ultra vires") || lower.includes("unauthorized") || lower.includes("lack of")) {
        setRevokeReason("Ultra Vires (Lack of Statutory Parent Grant under Loper Bright)");
        setRevokeScope("Immediate Void Ab Initio (Record Excision)");
      } else if (lower.includes("expired") || lower.includes("non-compliance")) {
        setRevokeReason("Expired Accreditation / Procedural Non-Compliance");
        setRevokeScope("Suspension Pending Administrative Audit");
      } else {
        setRevokeReason("Executive Nullification ab Initio");
        setRevokeScope("Immediate Void Ab Initio (Record Excision)");
      }
    }
    // 8. REORGANIZE: Set succession covenants
    else if (verb === "Reorganize") {
      if (lower.includes("primogeniture") || lower.includes("majorat")) {
        setReorganizeModel("Direct Primogeniture Succession (Majorat)");
      } else if (lower.includes("trustee") || lower.includes("board")) {
        setReorganizeModel("Collegiate Board of Trustees Structure");
      } else if (lower.includes("heir") || lower.includes("protection")) {
        setReorganizeModel("Heir Protection Protocol (Security Level 8)");
      }
      setReorganizeDirectives(
        `Restructure per uploaded document "${extracted.fileName}" (SHA-256: ${extracted.sha256Hash.slice(0, 12)}...): Enforce succession covenants, fiduciary quorum, and keyholder thresholds.`
      );
    }
    // 9. CREATE: Fill creation form fields
    else if (verb === "Create") {
      setFormTitle(meta.title || extracted.fileName.replace(/\.[^/.]+$/, ""));
      if (meta.documentType) setFormTargetType(meta.documentType as AuthorityTargetType);
      if (meta.subjectIdentity) setFormHolder(meta.subjectIdentity);
      if (meta.issuingAuthority) setFormIssuingBody(meta.issuingAuthority);
      if (meta.citedStatuteOrCharter) setFormParentGrant(meta.citedStatuteOrCharter);
      const evaluation = evaluateAuthorityDocument({
        documentTitle: meta.title || extracted.fileName,
        documentType: (meta.documentType as AuthorityTargetType) || "Institutional Structure / Agency",
        rawText: extracted.rawText,
        issuingAuthority: meta.issuingAuthority,
        citedStatuteOrCharter: meta.citedStatuteOrCharter,
        subjectIdentity: meta.subjectIdentity,
      });
      setFormVault(evaluation.targetVault);
      setFormBranch(evaluation.branch);
      setFormDetails(
        `Extracted from "${extracted.fileName}" (SHA-256: ${extracted.sha256Hash.slice(0, 16)}...). ${extracted.rawText.slice(0, 240)}...`
      );
    }

    // If no entity is currently selected and we are in options 1-8, instantiate and select it automatically
    if (!selectedEntity && verb !== "Create") {
      const evaluation = evaluateAuthorityDocument({
        documentTitle: meta.title || extracted.fileName,
        documentType: (meta.documentType as AuthorityTargetType) || "Institutional Structure / Agency",
        rawText: extracted.rawText,
        issuingAuthority: meta.issuingAuthority,
        citedStatuteOrCharter: meta.citedStatuteOrCharter,
        subjectIdentity: meta.subjectIdentity,
      });

      const newEnt: SystemLifecycleEntity = {
        id: `SYS-${Date.now().toString().slice(-4)}`,
        title: meta.title || extracted.fileName,
        targetType: (meta.documentType as AuthorityTargetType) || "Institutional Structure / Agency",
        holder: meta.subjectIdentity || "Authenticated Subject",
        issuingBody: meta.issuingAuthority || "Issuing Body of Record",
        stratum: evaluation.classifiedStratum,
        level: evaluation.classifiedLevel,
        branch: evaluation.branch,
        vault: evaluation.targetVault,
        status: evaluation.decision,
        appointedValue: 0,
        powerMetric: evaluation.powerScore,
        parentGrant: meta.citedStatuteOrCharter || "Direct Organic Authority",
        effectiveDate: meta.datesFound?.[0] || new Date().toISOString().split("T")[0],
        nextStep: evaluation.nextPrescribedAction,
        formulaCalculation: `${evaluation.mathematicalFormulaBreakdown.formulaName} (SHA-256: ${extracted.sha256Hash.slice(0, 12)}...)`,
        historyLog: [
          `${new Date().toISOString().split("T")[0]}: Ingested via ${verb} upload from "${extracted.fileName}" (SHA-256: ${extracted.sha256Hash.slice(0, 16)}...)`,
        ],
      };

      handleAddNewEntity(newEnt);
      setSelectedEntity(newEnt);
    }

    setExecutionFeedback({
      verb: `${verb} Document Ingestion`,
      targetTitle: meta.title || extracted.fileName,
      message: `Parsed document data, verified SHA-256 (${extracted.sha256Hash.slice(0, 8)}...), and populated ${verb} inputs.`,
      timestamp: new Date().toLocaleTimeString(),
    });
  };

  const handleClearSectionDoc = (verb: SystemActionVerb) => {
    setSectionDocs((prev) => {
      const copy = { ...prev };
      delete copy[verb];
      return copy;
    });
  };

  const handleApplyDocMetadataToSelectedEntity = (verb: SystemActionVerb) => {
    const doc = sectionDocs[verb];
    if (!doc || !selectedEntity) return;
    const meta = doc.extractedMetadata;
    const today = new Date().toISOString().split("T")[0];
    const updated: SystemLifecycleEntity = {
      ...selectedEntity,
      title: meta.title || selectedEntity.title,
      holder: meta.subjectIdentity || selectedEntity.holder,
      issuingBody: meta.issuingAuthority || selectedEntity.issuingBody,
      parentGrant: meta.citedStatuteOrCharter || selectedEntity.parentGrant,
      formulaCalculation: `${selectedEntity.formulaCalculation} [Doc SHA-256: ${doc.sha256Hash.slice(0, 10)}...]`,
      historyLog: [
        ...selectedEntity.historyLog,
        `${today}: Synchronized record with uploaded document "${doc.fileName}" (SHA-256: ${doc.sha256Hash.slice(0, 16)}...)`,
      ],
    };
    updateEntityInList(updated);
    setExecutionFeedback({
      verb: "Metadata Sync",
      targetTitle: updated.title,
      message: `Synchronized ${updated.id} title and attributes from "${doc.fileName}".`,
      timestamp: new Date().toLocaleTimeString(),
    });
  };

  const handleExecuteAction = () => {
    const today = new Date().toISOString().split("T")[0];
    const activeDoc = sectionDocs[activeVerb];
    const docAudit = activeDoc
      ? ` [Document Attached: "${activeDoc.fileName}" | SHA-256: ${activeDoc.sha256Hash.slice(0, 12)}...]`
      : "";

    setExecutingVerb(activeVerb);
    setLastExecutedVerb(activeVerb);
    setTimeout(() => setExecutingVerb(null), 1200);

    // OPTION 9: CREATE
    if (activeVerb === "Create") {
      const finalTitle =
        formTitle.trim() ||
        `Sovereign Authority Mandate (${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })})`;

      const evaluation = evaluateAuthorityDocument({
        documentTitle: finalTitle,
        documentType: formTargetType,
        rawText: formDetails || finalTitle,
        issuingAuthority: formIssuingBody || "Chartering Authority",
        citedStatuteOrCharter: formParentGrant || "Direct Organic Mandate",
        subjectIdentity: formHolder || "Designated Fiduciary",
      });

      const newEntity: SystemLifecycleEntity = {
        id: `SYS-${Date.now().toString().slice(-4)}`,
        title: finalTitle,
        targetType: formTargetType,
        holder: formHolder || "Designated Fiduciary",
        issuingBody: formIssuingBody || "Chartering Authority",
        stratum: evaluation.classifiedStratum,
        level: evaluation.classifiedLevel,
        branch: formBranch,
        vault: evaluation.targetVault,
        status: evaluation.decision,
        appointedValue: 0,
        powerMetric: evaluation.powerScore,
        parentGrant: formParentGrant || "Direct Organic Mandate",
        effectiveDate: today,
        nextStep: evaluation.nextPrescribedAction,
        formulaCalculation: `${evaluation.mathematicalFormulaBreakdown.formulaName}${activeDoc ? ` (Doc SHA-256: ${activeDoc.sha256Hash.slice(0, 10)}...)` : ""}`,
        historyLog: [
          `${today}: Created and Evaluated via ${evaluation.mathematicalFormulaBreakdown.formulaName}${docAudit}`,
        ],
      };

      if (onAddEntity) {
        onAddEntity(newEntity);
      } else {
        setLocalEntities([newEntity, ...entities]);
      }
      setSelectedEntity(newEntity);
      setLatestEvaluatedEntity(newEntity);
      setFormTitle("");
      setFormDetails("");

      setExecutionFeedback({
        verb: "Create",
        targetTitle: newEntity.title,
        message: `Entity created and classified into Stratum ${newEntity.stratum} (${newEntity.level}) in ${newEntity.vault}${activeDoc ? ` with document "${activeDoc.fileName}"` : ""}.`,
        timestamp: new Date().toLocaleTimeString(),
      });
      return;
    }

    // FOR OPTIONS 1-8: TARGET ENTITY REQUIRED
    const target = selectedEntity || entities[0];
    if (!target) {
      setFileReadError("Please select or create an entity first to execute this action.");
      return;
    }
    if (!selectedEntity && target) {
      setSelectedEntity(target);
    }

    // OPTION 1: CLASSIFY
    if (activeVerb === "Classify") {
      const baseWeight = STRATA_WEIGHTS[classifyStratum]?.weight ?? 0.75;
      const levelFactor = LEVEL_FACTORS[classifyLevel]?.factor ?? 0.8;
      const newPower = Math.round(baseWeight * levelFactor * 100);

      const updatedEntity: SystemLifecycleEntity = {
        ...target,
        stratum: classifyStratum,
        level: classifyLevel,
        vault: classifyVault,
        powerMetric: newPower,
        formulaCalculation: `Reclassified via Placement Formula: Weight(${classifyStratum})=${baseWeight} * Factor(${classifyLevel})=${levelFactor}${activeDoc ? ` [Doc SHA-256: ${activeDoc.sha256Hash.slice(0, 10)}...]` : ""}`,
        nextStep: `Placement confirmed in ${classifyVault}. Stratum ${classifyStratum} and Level ${classifyLevel} anchored.`,
        historyLog: [
          ...target.historyLog,
          `${today}: Reclassified to Stratum ${classifyStratum} (${classifyLevel}) in ${classifyVault} [Power Score: ${newPower}/100]${docAudit}`,
        ],
      };
      updateEntityInList(updatedEntity);
      setExecutionFeedback({
        verb: "Classify",
        targetTitle: updatedEntity.title,
        message: `Reclassified to Stratum ${classifyStratum} (${classifyLevel}) in ${classifyVault}. Power Score calculated: ${newPower}/100${activeDoc ? ` (Document verified: "${activeDoc.fileName}")` : ""}.`,
        timestamp: new Date().toLocaleTimeString(),
      });
    }

    // OPTION 2: CATEGORIZE
    else if (activeVerb === "Categorize") {
      const updatedEntity: SystemLifecycleEntity = {
        ...target,
        branch: categorizeBranch,
        targetType: categorizeTargetType,
        nextStep: `Jurisdictional branch assigned to ${categorizeBranch}. Domain "${categorizeDomain}" verified.`,
        historyLog: [
          ...target.historyLog,
          `${today}: Categorized under Branch: ${categorizeBranch} · Domain: ${categorizeDomain} · Category: ${categorizeTargetType}${docAudit}`,
        ],
      };
      updateEntityInList(updatedEntity);
      setExecutionFeedback({
        verb: "Categorize",
        targetTitle: updatedEntity.title,
        message: `Categorized under "${categorizeBranch}" in the ${categorizeDomain} domain as "${categorizeTargetType}"${activeDoc ? ` (Document verified: "${activeDoc.fileName}")` : ""}.`,
        timestamp: new Date().toLocaleTimeString(),
      });
    }

    // OPTION 3: APPOINT / DETERMINE
    else if (activeVerb === "Appoint / Determine") {
      const effectiveHolder = appointHolder.trim() || target.holder;
      const effectiveTitle = appointTitle.trim() || target.title;
      const newPower = Math.min(100, Math.max(target.powerMetric, 75) + 10);

      const updatedEntity: SystemLifecycleEntity = {
        ...target,
        holder: effectiveHolder,
        title: effectiveTitle,
        status: "APPROVED",
        powerMetric: newPower,
        nextStep: `Appointment of ${effectiveHolder} as ${appointRole} formally entered. Multi-sig attestation pending.`,
        historyLog: [
          ...target.historyLog,
          `${today}: Formally Appointed ${effectiveHolder} as ${appointRole} with ${appointStanding} [Power: ${newPower}/100]${docAudit}`,
        ],
      };
      updateEntityInList(updatedEntity);
      setExecutionFeedback({
        verb: "Appoint / Determine",
        targetTitle: updatedEntity.title,
        message: `Appointed ${effectiveHolder} as ${appointRole} with ${appointStanding}${activeDoc ? ` (Document verified: "${activeDoc.fileName}")` : ""}.`,
        timestamp: new Date().toLocaleTimeString(),
      });
    }

    // OPTION 4: APPROVE / DENY
    else if (activeVerb === "Approve / Deny") {
      let finalDecision: "APPROVED" | "DENIED" = "APPROVED";
      let reasonText = approveReason;

      if (approveDecision === "AUDIT") {
        const isUltraVires =
          target.parentGrant.toLowerCase().includes("none") ||
          target.parentGrant.toLowerCase().includes("informal") ||
          target.parentGrant.trim() === "";
        finalDecision = isUltraVires ? "DENIED" : "APPROVED";
        reasonText = isUltraVires
          ? "Ultra vires ab initio: Lacks valid statutory parent grant under Loper Bright standard."
          : `Valid statutory parent grant confirmed: ${target.parentGrant}`;
      } else {
        finalDecision = approveDecision;
      }

      const isApproved = finalDecision === "APPROVED";
      const updatedEntity: SystemLifecycleEntity = {
        ...target,
        status: finalDecision,
        powerMetric: isApproved ? Math.min(100, Math.max(target.powerMetric, 80)) : 10,
        nextStep: isApproved
          ? "Anchor approval in S06 ledger and issue certificatory seal."
          : "Vacate ultra vires action; decree is void ab initio under Loper Bright review.",
        historyLog: [
          ...target.historyLog,
          `${today}: Determination rendered: ${finalDecision} — ${reasonText}${docAudit}`,
        ],
      };
      updateEntityInList(updatedEntity);
      setExecutionFeedback({
        verb: "Approve / Deny",
        targetTitle: updatedEntity.title,
        message: `Determination executed: ${finalDecision}. ${reasonText}${activeDoc ? ` (Document verified: "${activeDoc.fileName}")` : ""}.`,
        timestamp: new Date().toLocaleTimeString(),
      });
    }

    // OPTION 5: BALANCE
    else if (activeVerb === "Balance") {
      let targetPower = 88;
      if (balanceStandard.includes("Strict")) targetPower = 82;
      if (balanceStandard.includes("Maximum")) targetPower = 95;

      const updatedEntity: SystemLifecycleEntity = {
        ...target,
        status: "BALANCED",
        powerMetric: targetPower,
        nextStep: `Authority harmonized under ${balanceCovenant}. Zero-sum constitutional hierarchy confirmed.`,
        historyLog: [
          ...target.historyLog,
          `${today}: Balanced against sovereign hierarchy covenants (${balanceCovenant}) [Power Calibrated: ${targetPower}/100]${docAudit}`,
        ],
      };
      updateEntityInList(updatedEntity);
      setExecutionFeedback({
        verb: "Balance",
        targetTitle: updatedEntity.title,
        message: `Balanced against Constitutional covenants under "${balanceCovenant}". Power calibrated to ${targetPower}/100${activeDoc ? ` (Document verified: "${activeDoc.fileName}")` : ""}.`,
        timestamp: new Date().toLocaleTimeString(),
      });
    }

    // OPTION 6: ISSUE
    else if (activeVerb === "Issue") {
      const newPower = Math.min(100, Math.max(target.powerMetric, 85) + 8);
      const updatedEntity: SystemLifecycleEntity = {
        ...target,
        status: "APPROVED",
        powerMetric: newPower,
        nextStep: `Mandate formally issued as ${issueInstrument}. ${issueSigners} notified for S06 cryptographic anchoring.`,
        historyLog: [
          ...target.historyLog,
          `${today}: Formally issued as ${issueInstrument} under ${issueSigners} policy ${issueLedgerAnchor ? "[S06 Hash Anchored]" : ""}${docAudit}`,
        ],
      };
      updateEntityInList(updatedEntity);
      setExecutionFeedback({
        verb: "Issue",
        targetTitle: updatedEntity.title,
        message: `Formally issued as ${issueInstrument} under ${issueSigners} policy${activeDoc ? ` (Document verified: "${activeDoc.fileName}")` : ""}.`,
        timestamp: new Date().toLocaleTimeString(),
      });
    }

    // OPTION 7: REVOKE
    else if (activeVerb === "Revoke") {
      const updatedEntity: SystemLifecycleEntity = {
        ...target,
        status: "REVOKED",
        powerMetric: 0,
        nextStep: `Authority formally revoked: ${revokeReason}. Null and void ab initio under S08 procedural audit.`,
        historyLog: [
          ...target.historyLog,
          `${today}: Formally REVOKED — Reason: ${revokeReason} (${revokeScope})${docAudit}`,
        ],
      };
      updateEntityInList(updatedEntity);
      setExecutionFeedback({
        verb: "Revoke",
        targetTitle: updatedEntity.title,
        message: `Authority revoked: ${revokeReason}. Status updated to REVOKED${activeDoc ? ` (Document verified: "${activeDoc.fileName}")` : ""}.`,
        timestamp: new Date().toLocaleTimeString(),
      });
    }

    // OPTION 8: REORGANIZE
    else if (activeVerb === "Reorganize") {
      const updatedEntity: SystemLifecycleEntity = {
        ...target,
        nextStep: `Succession tree reorganized under ${reorganizeModel}. Enforce Security Level 8 Heir Protection.`,
        historyLog: [
          ...target.historyLog,
          `${today}: Structure reorganized under ${reorganizeModel} — Directives: ${reorganizeDirectives}${docAudit}`,
        ],
      };
      updateEntityInList(updatedEntity);
      setExecutionFeedback({
        verb: "Reorganize",
        targetTitle: updatedEntity.title,
        message: `Succession and governance structure reorganized under ${reorganizeModel}${activeDoc ? ` (Document verified: "${activeDoc.fileName}")` : ""}.`,
        timestamp: new Date().toLocaleTimeString(),
      });
    }
  };

  const handleDeleteSelectedEntity = () => {
    if (!selectedEntity) return;
    const remaining = entities.filter((e) => e.id !== selectedEntity.id);
    if (!externalEntities) {
      setLocalEntities(remaining);
    } else if (onUpdateEntity) {
      onUpdateEntity({ ...selectedEntity, status: "REVOKED", nextStep: "Revoked and archived" });
    }
    setSelectedEntity(remaining[0] || null);
  };

  const handleResetInitialEntities = () => {
    if (!externalEntities) {
      setLocalEntities(INITIAL_SYSTEM_ENTITIES);
    }
    setSelectedEntity(INITIAL_SYSTEM_ENTITIES[0] || null);
    setExecutionFeedback({
      verb: "Reset Registry",
      targetTitle: "Foundational Entities",
      message: "Reset registry with foundational sovereign and institutional authority records.",
      timestamp: new Date().toLocaleTimeString(),
    });
  };

  const handleExportDocket = () => {
    if (!selectedEntity) return;
    const payload = {
      recordType: "PSYCHROSPHERE_SYSTEM_LIFECYCLE_DOCKET",
      timestamp: new Date().toISOString(),
      entity: selectedEntity,
      certification: "Certified ready for inclusion in court proceedings, administrative hearings, or banking underwriting.",
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `LIFECYCLE-${selectedEntity.id}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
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
      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        className="hidden"
        accept=".pdf,.docx,.txt,.md,.json,.csv,.xml,.rtf,.png,.jpg,.jpeg"
      />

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
            Governs the 9 operational lifecycle phases: <strong>Classify</strong>, <strong>Categorize</strong>, <strong>Appoint/Determine</strong>, <strong>Approve/Deny</strong>, <strong>Balance</strong>, <strong>Issue</strong>, <strong>Revoke</strong>, <strong>Reorganize</strong>, and <strong>Create</strong>.
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2 text-xs">
          {selectedEntity && (
            <button
              onClick={() => {
                setActiveCaseFileEntity(selectedEntity);
                setIsCaseFileOpen(true);
              }}
              className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded font-semibold flex items-center space-x-1.5 cursor-pointer shadow-sm transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-emerald-200" />
              <span>Open Case File</span>
            </button>
          )}

          <button
            onClick={handlePrintRegistry}
            title="Print Official Registry & Authority Records"
            className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 rounded font-semibold flex items-center space-x-1.5 cursor-pointer border border-slate-300 transition-colors"
          >
            <Printer className="w-3.5 h-3.5 text-slate-500" />
            <span>Print</span>
          </button>

          <div className="inline-flex rounded-md shadow-xs">
            <button
              onClick={handleExportAllJSON}
              title="Export Registry as JSON"
              className="px-2.5 py-1.5 bg-white hover:bg-slate-100 text-slate-700 rounded-l font-semibold flex items-center space-x-1 border border-slate-300 border-r-0 cursor-pointer text-[11px]"
            >
              <Download className="w-3 h-3 text-slate-500" />
              <span>JSON</span>
            </button>
            <button
              onClick={handleExportAllCSV}
              title="Export Registry as CSV"
              className="px-2.5 py-1.5 bg-white hover:bg-slate-100 text-slate-700 rounded-r font-semibold flex items-center space-x-1 border border-slate-300 cursor-pointer text-[11px]"
            >
              <span>CSV</span>
            </button>
          </div>

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={isReadingFile}
            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded font-semibold flex items-center space-x-1.5 cursor-pointer shadow-sm disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>{isReadingFile ? "Reading Document..." : "Load Actual Document"}</span>
          </button>
        </div>
      </div>

      {fileReadError && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
            <span>{fileReadError}</span>
          </div>
          <button onClick={() => setFileReadError(null)} className="text-red-500 hover:text-red-700">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Lifecycle Action Verbs Selector (9 Options) */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Select Lifecycle Operation (9 Operations)
          </div>
          <span className="text-[10px] text-slate-400 font-mono">
            Active: <strong className="text-slate-700">{activeVerb}</strong>
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-9 gap-2">
          {verbs.map((v) => {
            const isSelected = activeVerb === v.verb;
            const Icon = v.icon;
            return (
              <button
                key={v.verb}
                onClick={() => setActiveVerb(v.verb)}
                className={`p-2.5 rounded border text-left flex flex-col justify-between transition-all cursor-pointer ${
                  isSelected
                    ? "bg-slate-900 text-white border-slate-900 shadow-sm ring-1 ring-slate-900"
                    : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold whitespace-nowrap">{v.verb}</span>
                  <Icon className={`w-3.5 h-3.5 shrink-0 ${isSelected ? "text-slate-300" : "text-slate-400"}`} />
                </div>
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
                <div className="p-6 text-center text-slate-500 text-xs border border-dashed border-slate-200 rounded-lg space-y-3">
                  <FolderLock className="w-6 h-6 text-slate-400 mx-auto stroke-1" />
                  <div>
                    <p className="font-semibold text-slate-700">No Records Found</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Load initial template entities, upload a document, or create a new authority record.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-2 pt-1">
                    <button
                      onClick={handleResetInitialEntities}
                      className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold cursor-pointer"
                    >
                      Load Foundational Entities
                    </button>
                    <button
                      onClick={() => setActiveVerb("Create")}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-xs font-semibold cursor-pointer border border-slate-300"
                    >
                      Create Entity Form
                    </button>
                  </div>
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
                      <div className="text-xs font-bold text-slate-900 line-clamp-1">{ent.title}</div>
                      <div className="text-[11px] text-slate-600 line-clamp-1 mt-0.5">
                        Holder: <strong>{ent.holder}</strong>
                      </div>
                      <div className="flex items-center space-x-2 mt-2 text-[10px] text-slate-500">
                        <span className="px-1.5 py-0.5 bg-slate-100 rounded font-mono font-semibold">{ent.stratum}</span>
                        <span className="px-1.5 py-0.5 bg-slate-100 rounded font-mono font-semibold">{ent.level}</span>
                        <span className="truncate">{ent.vault}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Execution Form & Decision Panel */}
        <div className="lg:col-span-7 space-y-4">
          {/* Execution Feedback Notification */}
          {executionFeedback && (
            <div className="p-4 bg-slate-900 text-white rounded-lg shadow-sm border border-slate-800 flex items-start justify-between space-x-3 transition-all">
              <div className="flex items-start space-x-3">
                <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-white uppercase tracking-wider">
                      {executionFeedback.verb} Executed Successfully
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      [{executionFeedback.timestamp}]
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5">
                    <strong>Target:</strong> {executionFeedback.targetTitle}
                  </p>
                  <p className="text-xs text-slate-200 mt-1 leading-relaxed">
                    {executionFeedback.message}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setExecutionFeedback(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* DEDICATED WORKSPACE FOR THE ACTIVE VERB */}
          {activeVerb === "Create" ? (
            /* CREATE NEW ENTITY FORM */
            <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <div className="flex items-center space-x-2">
                  <Plus className="w-4 h-4 text-slate-700" />
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-700">
                    Create & Authorize System Entity
                  </h3>
                </div>
                <p className="text-xs text-slate-600 mt-0.5">
                  Establish new institutional structure, office, accreditation, or charter with automated placement.
                </p>
              </div>

              {/* Section Document Uploader */}
              <SectionDocUploader
                sectionVerb="Create"
                activeDoc={sectionDocs["Create"]}
                onDocumentLoaded={(doc) => handleSectionDocumentLoaded("Create", doc)}
                onClearDoc={() => handleClearSectionDoc("Create")}
                onDocumentRenamed={(newName) => handleSectionDocumentRenamed("Create", newName)}
              />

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
                      placeholder="e.g. Shane Jonathan Lozenich or Designated Fiduciary"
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
                      placeholder="e.g. Art. IV § 3 cl. 2 or Enabling Charter"
                      value={formParentGrant}
                      onChange={(e) => setFormParentGrant(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Target Core Vault</label>
                    <select
                      value={formVault}
                      onChange={(e) => setFormVault(e.target.value as CoreVaultType)}
                      className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
                    >
                      <option value="Charter Repository">Charter Repository</option>
                      <option value="Treaty Vault">Treaty Vault</option>
                      <option value="Ethos & Local Color">Ethos & Local Color</option>
                      <option value="Truth & Media Log">Truth & Media Log</option>
                      <option value="Lineage Index">Lineage Index</option>
                      <option value="Seal & Attestation Archive">Seal & Attestation Archive</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Jurisdictional Branch</label>
                    <select
                      value={formBranch}
                      onChange={(e) => setFormBranch(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
                    >
                      <option value="Deep Authority Chain">Deep Authority Chain</option>
                      <option value="Federal Government">Federal Government</option>
                      <option value="Federal Reserve">Federal Reserve</option>
                      <option value="State & County">State & County</option>
                      <option value="Universities">Universities</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Context & Operational Specifications</label>
                  <textarea
                    rows={3}
                    placeholder="Describe the operational powers, limits, structural parameters, or succession covenants..."
                    value={formDetails}
                    onChange={(e) => setFormDetails(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
                  />
                </div>

                <button
                  id="execute-create-btn"
                  onClick={handleExecuteAction}
                  className={`w-full py-2.5 rounded text-xs font-semibold flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-sm mt-2 ${
                    executingVerb === "Create"
                      ? "bg-emerald-800 text-white ring-2 ring-emerald-400"
                      : "bg-slate-900 hover:bg-slate-800 text-white"
                  }`}
                >
                  {executingVerb === "Create" ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400 animate-bounce" />
                      <span className="text-emerald-300">Entity Created Successfully!</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>Execute Formula Placement & Create Entity</span>
                    </>
                  )}
                </button>
              </div>

              {/* POST-CREATION CASE FILE BREAKDOWN & PROMPT */}
              {latestEvaluatedEntity && (
                <div className="space-y-3 pt-2">
                  <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-xs">
                    <div className="flex items-center space-x-2">
                      <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div>
                        <span className="text-xs font-bold text-emerald-900 block">
                          Case File Initialized: {latestEvaluatedEntity.title}
                        </span>
                        <span className="text-[11px] text-emerald-700 font-mono">
                          Tracking ID: {latestEvaluatedEntity.id} · Stratum {latestEvaluatedEntity.stratum} ({latestEvaluatedEntity.level})
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setActiveCaseFileEntity(latestEvaluatedEntity);
                        setIsCaseFileOpen(true);
                      }}
                      className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded text-xs font-semibold cursor-pointer shadow-xs flex items-center justify-center space-x-1.5 transition-colors shrink-0"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Open Case File Dossier</span>
                    </button>
                  </div>

                  <ClassificationBreakdown
                    entity={latestEvaluatedEntity}
                    lastExecutedVerb="Create"
                    onExecuteNextStep={(nextVerb) => {
                      setActiveVerb(nextVerb);
                      setSelectedEntity(latestEvaluatedEntity);
                    }}
                    onOpenCaseFile={() => {
                      setActiveCaseFileEntity(latestEvaluatedEntity);
                      setIsCaseFileOpen(true);
                    }}
                  />
                </div>
              )}
            </div>
          ) : !selectedEntity ? (
            <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm text-center space-y-4">
              <Building2 className="w-8 h-8 text-slate-400 mx-auto stroke-1" />
              <div>
                <h3 className="text-sm font-bold text-slate-800">No Entity Selected for {activeVerb}</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                  Upload a document below to immediately ingest, analyze, and create an authority entity for {activeVerb}, or select an existing entity from the registry.
                </p>
              </div>

              {/* Section Document Uploader directly accessible even when no entity is selected */}
              <div className="max-w-xl mx-auto text-left">
                <SectionDocUploader
                  sectionVerb={activeVerb}
                  activeDoc={sectionDocs[activeVerb]}
                  onDocumentLoaded={(doc) => handleSectionDocumentLoaded(activeVerb, doc)}
                  onClearDoc={() => handleClearSectionDoc(activeVerb)}
                  onDocumentRenamed={(newName) => handleSectionDocumentRenamed(activeVerb, newName)}
                />
              </div>

              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  onClick={handleResetInitialEntities}
                  className="px-4 py-2 bg-slate-900 text-white rounded text-xs font-semibold cursor-pointer inline-flex items-center space-x-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Load Foundational Entities</span>
                </button>
                <button
                  onClick={() => setActiveVerb("Create")}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded text-xs font-semibold cursor-pointer inline-flex items-center space-x-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create New Entity</span>
                </button>
              </div>
            </div>
          ) : (
            /* ACTIVE VERB EXECUTION INTERFACE FOR SELECTED ENTITY */
            <div className="space-y-4">
              {/* Target Entity Context Header */}
              <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className="text-[10px] font-mono uppercase text-slate-500 font-bold px-1.5 py-0.5 bg-slate-100 rounded">
                      {selectedEntity.id}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-500 truncate">
                      {selectedEntity.targetType} · {selectedEntity.branch}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mt-1 truncate">
                    {selectedEntity.title}
                  </h3>
                </div>

                <div className="flex items-center flex-wrap gap-2 shrink-0">
                  <span className="text-xs font-bold px-2.5 py-1 bg-slate-900 text-white rounded font-mono">
                    {selectedEntity.status}
                  </span>
                  <button
                    onClick={() => {
                      setActiveCaseFileEntity(selectedEntity);
                      setIsCaseFileOpen(true);
                    }}
                    title="Open Case File Dossier"
                    className="px-2.5 py-1 bg-emerald-700 hover:bg-emerald-600 text-white rounded text-xs font-semibold flex items-center space-x-1 cursor-pointer transition-colors shadow-xs"
                  >
                    <FileText className="w-3.5 h-3.5 text-emerald-200" />
                    <span>Case File</span>
                  </button>
                  <button
                    onClick={handlePrintRegistry}
                    title="Print Authority Docket"
                    className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded border border-slate-300 cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={handleExportDocket}
                    title="Export Docket JSON"
                    className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded border border-slate-300 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={handleDeleteSelectedEntity}
                    title="Delete Record"
                    className="p-1.5 bg-slate-100 hover:bg-red-100 text-slate-600 hover:text-red-700 rounded border border-slate-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* SPECIFIC ACTION CONFIGURATION & EXECUTION CARD FOR EACH OF THE VERBS */}
              <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm space-y-4">
                {/* 1. CLASSIFY PANEL */}
                {activeVerb === "Classify" && (
                  <div className="space-y-4 text-xs">
                    <div className="border-b border-slate-100 pb-2">
                      <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center space-x-2">
                        <Layers className="w-4 h-4 text-slate-700" />
                        <span>Classify: Strata, Levels & Core Vaults</span>
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Assign placement coordinates across 8 Strata (S01-S08), 5 Operational Levels (L1-L5), and 6 Core Vaults.
                      </p>
                    </div>

                    {/* Document Ingestion for Classify */}
                    <SectionDocUploader
                      sectionVerb="Classify"
                      activeDoc={sectionDocs["Classify"]}
                      onDocumentLoaded={(doc) => handleSectionDocumentLoaded("Classify", doc)}
                      onClearDoc={() => handleClearSectionDoc("Classify")}
                      onDocumentRenamed={(newName) => handleSectionDocumentRenamed("Classify", newName)}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">Stratum (S01 - S08)</label>
                        <select
                          value={classifyStratum}
                          onChange={(e) => setClassifyStratum(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-900"
                        >
                          <option value="S01">S01: Inherent Identity (Weight: 1.0)</option>
                          <option value="S02">S02: Constitutional (Weight: 0.95)</option>
                          <option value="S03">S03: Statutory (Weight: 0.85)</option>
                          <option value="S04">S04: Administrative (Weight: 0.65)</option>
                          <option value="S05">S05: Certificatory (Weight: 0.75)</option>
                          <option value="S06">S06: Provenance Ledger (Weight: 0.90)</option>
                          <option value="S07">S07: Hereditary / Majorat (Weight: 0.88)</option>
                          <option value="S08">S08: Procedural Legal (Weight: 0.50)</option>
                        </select>
                      </div>

                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">Operational Level (L1 - L5)</label>
                        <select
                          value={classifyLevel}
                          onChange={(e) => setClassifyLevel(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-900"
                        >
                          <option value="L1">L1: Ground Axioms & Inputs (Will & Way)</option>
                          <option value="L2">L2: Philosophy & Ideology (Ego)</option>
                          <option value="L3">L3: Policy, Law & Governance (Can)</option>
                          <option value="L4">L4: Methodology & Systems (Able)</option>
                          <option value="L5">L5: Concrete Execution (Must & Does)</option>
                        </select>
                      </div>

                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">Target Core Vault</label>
                        <select
                          value={classifyVault}
                          onChange={(e) => setClassifyVault(e.target.value as CoreVaultType)}
                          className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-900"
                        >
                          <option value="Charter Repository">Charter Repository</option>
                          <option value="Treaty Vault">Treaty Vault</option>
                          <option value="Ethos & Local Color">Ethos & Local Color</option>
                          <option value="Truth & Media Log">Truth & Media Log</option>
                          <option value="Lineage Index">Lineage Index</option>
                          <option value="Seal & Attestation Archive">Seal & Attestation Archive</option>
                        </select>
                      </div>
                    </div>

                    <div className="p-3 bg-slate-50 rounded border border-slate-200 flex items-center justify-between text-[11px]">
                      <span className="text-slate-600">Calculated Authority Power Score:</span>
                      <span className="font-mono font-bold text-slate-900 text-xs">
                        {Math.round((STRATA_WEIGHTS[classifyStratum]?.weight ?? 0.75) * (LEVEL_FACTORS[classifyLevel]?.factor ?? 0.8) * 100)} / 100
                      </span>
                    </div>

                    <button
                      id="execute-classify-btn"
                      onClick={handleExecuteAction}
                      className={`w-full py-2.5 rounded text-xs font-semibold flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-sm ${
                        executingVerb === "Classify"
                          ? "bg-emerald-800 text-white ring-2 ring-emerald-400"
                          : "bg-slate-900 hover:bg-slate-800 text-white"
                      }`}
                    >
                      {executingVerb === "Classify" ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400 animate-bounce" />
                          <span className="text-emerald-300">Classify Executed & Anchored!</span>
                        </>
                      ) : (
                        <>
                          <Layers className="w-4 h-4" />
                          <span>Execute Classify</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* 2. CATEGORIZE PANEL */}
                {activeVerb === "Categorize" && (
                  <div className="space-y-4 text-xs">
                    <div className="border-b border-slate-100 pb-2">
                      <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center space-x-2">
                        <SlidersHorizontal className="w-4 h-4 text-slate-700" />
                        <span>Categorize: Branches, Domains & Types</span>
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Group into institutional jurisdictional branches, operational domains, and category types.
                      </p>
                    </div>

                    {/* Document Ingestion for Categorize */}
                    <SectionDocUploader
                      sectionVerb="Categorize"
                      activeDoc={sectionDocs["Categorize"]}
                      onDocumentLoaded={(doc) => handleSectionDocumentLoaded("Categorize", doc)}
                      onClearDoc={() => handleClearSectionDoc("Categorize")}
                      onDocumentRenamed={(newName) => handleSectionDocumentRenamed("Categorize", newName)}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">Jurisdictional Branch</label>
                        <select
                          value={categorizeBranch}
                          onChange={(e) => setCategorizeBranch(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-900"
                        >
                          <option value="Deep Authority Chain">Deep Authority Chain</option>
                          <option value="Federal Government">Federal Government</option>
                          <option value="Federal Reserve">Federal Reserve</option>
                          <option value="State & County">State & County</option>
                          <option value="Universities">Universities</option>
                          <option value="International Sovereign Bodies">International Sovereign Bodies</option>
                        </select>
                      </div>

                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">Operational Domain</label>
                        <select
                          value={categorizeDomain}
                          onChange={(e) => setCategorizeDomain(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-900"
                        >
                          <option value="Governance & Majorat Covenants">Governance & Majorat Covenants</option>
                          <option value="Identity & Sovereign Standing">Identity & Sovereign Standing</option>
                          <option value="Legal & Administrative Procedure">Legal & Administrative Procedure</option>
                          <option value="Certificatory & Diplomatic">Certificatory & Diplomatic</option>
                          <option value="Monetary & Fiduciary Custody">Monetary & Fiduciary Custody</option>
                        </select>
                      </div>

                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">Category / Target Type</label>
                        <select
                          value={categorizeTargetType}
                          onChange={(e) => setCategorizeTargetType(e.target.value as AuthorityTargetType)}
                          className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-900"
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
                    </div>

                    <button
                      id="execute-categorize-btn"
                      onClick={handleExecuteAction}
                      className={`w-full py-2.5 rounded text-xs font-semibold flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-sm ${
                        executingVerb === "Categorize"
                          ? "bg-emerald-800 text-white ring-2 ring-emerald-400"
                          : "bg-slate-900 hover:bg-slate-800 text-white"
                      }`}
                    >
                      {executingVerb === "Categorize" ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400 animate-bounce" />
                          <span className="text-emerald-300">Categorize Executed & Anchored!</span>
                        </>
                      ) : (
                        <>
                          <SlidersHorizontal className="w-4 h-4" />
                          <span>Execute Categorize</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* 3. APPOINT / DETERMINE PANEL */}
                {activeVerb === "Appoint / Determine" && (
                  <div className="space-y-4 text-xs">
                    <div className="border-b border-slate-100 pb-2">
                      <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center space-x-2">
                        <UserCheck className="w-4 h-4 text-slate-700" />
                        <span>Appoint / Determine: Office & Sovereign Standing</span>
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Designate authorized fiduciary, titular office, and legal authority standing.
                      </p>
                    </div>

                    {/* Document Ingestion for Appoint / Determine */}
                    <SectionDocUploader
                      sectionVerb="Appoint / Determine"
                      activeDoc={sectionDocs["Appoint / Determine"]}
                      onDocumentLoaded={(doc) => handleSectionDocumentLoaded("Appoint / Determine", doc)}
                      onClearDoc={() => handleClearSectionDoc("Appoint / Determine")}
                      onDocumentRenamed={(newName) => handleSectionDocumentRenamed("Appoint / Determine", newName)}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">Holder / Authorized Subject</label>
                        <input
                          type="text"
                          value={appointHolder}
                          onChange={(e) => setAppointHolder(e.target.value)}
                          placeholder="e.g. Shane Jonathan Lozenich"
                          className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-900"
                        />
                      </div>

                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">Office / Mandate Title</label>
                        <input
                          type="text"
                          value={appointTitle}
                          onChange={(e) => setAppointTitle(e.target.value)}
                          placeholder="e.g. Sovereign Majorat Custodian of Record"
                          className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-900"
                        />
                      </div>

                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">Designated Fiduciary Role</label>
                        <select
                          value={appointRole}
                          onChange={(e) => setAppointRole(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-900"
                        >
                          <option value="Sole Fiduciary Custodian">Sole Fiduciary Custodian</option>
                          <option value="High Trustee of Record">High Trustee of Record</option>
                          <option value="Authorized Diplomatic Envoy">Authorized Diplomatic Envoy</option>
                          <option value="Supervisory Board Member">Supervisory Board Member</option>
                          <option value="Executive Officer">Executive Officer</option>
                        </select>
                      </div>

                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">Authority Standing Classification</label>
                        <select
                          value={appointStanding}
                          onChange={(e) => setAppointStanding(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-900"
                        >
                          <option value="Inherent Sovereign Standing (S01/S02)">Inherent Sovereign Standing (S01/S02)</option>
                          <option value="Delegated Fiduciary Capacity (S03/S04)">Delegated Fiduciary Capacity (S03/S04)</option>
                          <option value="Diplomatic Extraterritorial Standing (S05)">Diplomatic Extraterritorial Standing (S05)</option>
                          <option value="Conditional Academic Accreditation (S04/S08)">Conditional Academic Accreditation (S04/S08)</option>
                        </select>
                      </div>
                    </div>

                    <button
                      id="execute-appoint-determine-btn"
                      onClick={handleExecuteAction}
                      className={`w-full py-2.5 rounded text-xs font-semibold flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-sm ${
                        executingVerb === "Appoint / Determine"
                          ? "bg-emerald-800 text-white ring-2 ring-emerald-400"
                          : "bg-slate-900 hover:bg-slate-800 text-white"
                      }`}
                    >
                      {executingVerb === "Appoint / Determine" ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400 animate-bounce" />
                          <span className="text-emerald-300">Appoint / Determine Executed & Anchored!</span>
                        </>
                      ) : (
                        <>
                          <UserCheck className="w-4 h-4" />
                          <span>Execute Appoint / Determine</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* 4. APPROVE / DENY PANEL */}
                {activeVerb === "Approve / Deny" && (
                  <div className="space-y-4 text-xs">
                    <div className="border-b border-slate-100 pb-2">
                      <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center space-x-2">
                        <Shield className="w-4 h-4 text-slate-700" />
                        <span>Approve / Deny: Statutory Determination</span>
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Conduct de novo ultra vires compliance review and render binding determination.
                      </p>
                    </div>

                    {/* Document Ingestion for Approve / Deny */}
                    <SectionDocUploader
                      sectionVerb="Approve / Deny"
                      activeDoc={sectionDocs["Approve / Deny"]}
                      onDocumentLoaded={(doc) => handleSectionDocumentLoaded("Approve / Deny", doc)}
                      onClearDoc={() => handleClearSectionDoc("Approve / Deny")}
                      onDocumentRenamed={(newName) => handleSectionDocumentRenamed("Approve / Deny", newName)}
                    />

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => setApproveDecision("APPROVED")}
                        className={`p-3 rounded border text-center font-bold cursor-pointer transition-all ${
                          approveDecision === "APPROVED"
                            ? "bg-emerald-900 text-white border-emerald-900 shadow-sm ring-1 ring-emerald-900"
                            : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <CheckCircle className="w-4 h-4 mx-auto mb-1 text-emerald-400" />
                        <span>Approve Mandate</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setApproveDecision("DENIED")}
                        className={`p-3 rounded border text-center font-bold cursor-pointer transition-all ${
                          approveDecision === "DENIED"
                            ? "bg-red-900 text-white border-red-900 shadow-sm ring-1 ring-red-900"
                            : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <XCircle className="w-4 h-4 mx-auto mb-1 text-red-400" />
                        <span>Deny (Ultra Vires)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setApproveDecision("AUDIT")}
                        className={`p-3 rounded border text-center font-bold cursor-pointer transition-all ${
                          approveDecision === "AUDIT"
                            ? "bg-slate-900 text-white border-slate-900 shadow-sm ring-1 ring-slate-900"
                            : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        <Scale className="w-4 h-4 mx-auto mb-1 text-slate-300" />
                        <span>De Novo Audit</span>
                      </button>
                    </div>

                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">
                        Statutory Rationale / Determination Notes
                      </label>
                      <input
                        type="text"
                        value={approveReason}
                        onChange={(e) => setApproveReason(e.target.value)}
                        placeholder="e.g. Valid parent statute verified under Article IV"
                        className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-900"
                      />
                    </div>

                    <button
                      id="execute-approve-deny-btn"
                      onClick={handleExecuteAction}
                      className={`w-full py-2.5 rounded text-xs font-semibold flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-sm ${
                        executingVerb === "Approve / Deny"
                          ? "bg-emerald-800 text-white ring-2 ring-emerald-400"
                          : "bg-slate-900 hover:bg-slate-800 text-white"
                      }`}
                    >
                      {executingVerb === "Approve / Deny" ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400 animate-bounce" />
                          <span className="text-emerald-300">Determination Executed & Anchored!</span>
                        </>
                      ) : (
                        <>
                          <Shield className="w-4 h-4" />
                          <span>Execute Approve / Deny</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* 5. BALANCE PANEL */}
                {activeVerb === "Balance" && (
                  <div className="space-y-4 text-xs">
                    <div className="border-b border-slate-100 pb-2">
                      <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center space-x-2">
                        <Scale className="w-4 h-4 text-slate-700" />
                        <span>Balance: Authority Hierarchy Harmonization</span>
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Harmonize authority standing against Constitutional constraints and zero-sum hierarchy rules.
                      </p>
                    </div>

                    {/* Document Ingestion for Balance */}
                    <SectionDocUploader
                      sectionVerb="Balance"
                      activeDoc={sectionDocs["Balance"]}
                      onDocumentLoaded={(doc) => handleSectionDocumentLoaded("Balance", doc)}
                      onClearDoc={() => handleClearSectionDoc("Balance")}
                      onDocumentRenamed={(newName) => handleSectionDocumentRenamed("Balance", newName)}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">Balancing Covenant</label>
                        <select
                          value={balanceCovenant}
                          onChange={(e) => setBalanceCovenant(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-900"
                        >
                          <option value="Constitutional Precedence Invariant (S01/S02 Bedrock)">
                            Constitutional Precedence Invariant (S01/S02 Bedrock)
                          </option>
                          <option value="Separation of Powers Equilibrium">
                            Separation of Powers Equilibrium
                          </option>
                          <option value="Zero-Sum Sovereign Authority Equilibrium">
                            Zero-Sum Sovereign Authority Equilibrium
                          </option>
                        </select>
                      </div>

                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">Equilibrium Standard</label>
                        <select
                          value={balanceStandard}
                          onChange={(e) => setBalanceStandard(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-900"
                        >
                          <option value="Harmonized Dynamic (88/100)">Harmonized Dynamic (88/100)</option>
                          <option value="Strict Separation Audit (82/100)">Strict Separation Audit (82/100)</option>
                          <option value="Maximum Equilibrium (95/100)">Maximum Equilibrium (95/100)</option>
                        </select>
                      </div>
                    </div>

                    <button
                      id="execute-balance-btn"
                      onClick={handleExecuteAction}
                      className={`w-full py-2.5 rounded text-xs font-semibold flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-sm ${
                        executingVerb === "Balance"
                          ? "bg-emerald-800 text-white ring-2 ring-emerald-400"
                          : "bg-slate-900 hover:bg-slate-800 text-white"
                      }`}
                    >
                      {executingVerb === "Balance" ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400 animate-bounce" />
                          <span className="text-emerald-300">Balance Executed & Anchored!</span>
                        </>
                      ) : (
                        <>
                          <Scale className="w-4 h-4" />
                          <span>Execute Balance</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* 6. ISSUE PANEL */}
                {activeVerb === "Issue" && (
                  <div className="space-y-4 text-xs">
                    <div className="border-b border-slate-100 pb-2">
                      <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center space-x-2">
                        <Award className="w-4 h-4 text-slate-700" />
                        <span>Issue: Formal Mandates, Charters & Seals</span>
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Grant institutional capacity with cryptographic verification and multi-sig keyholder sign-off.
                      </p>
                    </div>

                    {/* Document Ingestion for Issue */}
                    <SectionDocUploader
                      sectionVerb="Issue"
                      activeDoc={sectionDocs["Issue"]}
                      onDocumentLoaded={(doc) => handleSectionDocumentLoaded("Issue", doc)}
                      onClearDoc={() => handleClearSectionDoc("Issue")}
                      onDocumentRenamed={(newName) => handleSectionDocumentRenamed("Issue", newName)}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">Instrument Type</label>
                        <select
                          value={issueInstrument}
                          onChange={(e) => setIssueInstrument(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-900"
                        >
                          <option value="Sovereign Charter Grant">Sovereign Charter Grant</option>
                          <option value="Letters Patent & Enrolled Covenants">Letters Patent & Enrolled Covenants</option>
                          <option value="Executive Administrative Mandate">Executive Administrative Mandate</option>
                          <option value="Safe Conduct Diplomatic Mandate">Safe Conduct Diplomatic Mandate</option>
                          <option value="Certificatory Seal of Attestation">Certificatory Seal of Attestation</option>
                        </select>
                      </div>

                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">Signing Authority / Policy</label>
                        <select
                          value={issueSigners}
                          onChange={(e) => setIssueSigners(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-900"
                        >
                          <option value="3-of-5 Hardware Keyholders (Multi-Sig)">
                            3-of-5 Hardware Keyholders (Multi-Sig)
                          </option>
                          <option value="Sole Sovereign Attestation">Sole Sovereign Attestation</option>
                          <option value="Board of Trustees Quorum">Board of Trustees Quorum</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="issueAnchorCheck"
                        checked={issueLedgerAnchor}
                        onChange={(e) => setIssueLedgerAnchor(e.target.checked)}
                        className="rounded border-slate-300"
                      />
                      <label htmlFor="issueAnchorCheck" className="text-slate-700 text-xs cursor-pointer font-medium">
                        Immediately anchor cryptographic SHA-256 seal into S06 Immutable Ledger
                      </label>
                    </div>

                    <button
                      id="execute-issue-btn"
                      onClick={handleExecuteAction}
                      className={`w-full py-2.5 rounded text-xs font-semibold flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-sm ${
                        executingVerb === "Issue"
                          ? "bg-emerald-800 text-white ring-2 ring-emerald-400"
                          : "bg-slate-900 hover:bg-slate-800 text-white"
                      }`}
                    >
                      {executingVerb === "Issue" ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400 animate-bounce" />
                          <span className="text-emerald-300">Mandate Formally Issued & Anchored!</span>
                        </>
                      ) : (
                        <>
                          <Award className="w-4 h-4" />
                          <span>Execute Issue</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* 7. REVOKE PANEL */}
                {activeVerb === "Revoke" && (
                  <div className="space-y-4 text-xs">
                    <div className="border-b border-slate-100 pb-2">
                      <h4 className="text-xs font-bold text-red-700 uppercase tracking-wide flex items-center space-x-2">
                        <XCircle className="w-4 h-4 text-red-600" />
                        <span>Revoke: Nullification & Voiding ab Initio</span>
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Nullify ultra vires decrees, expired accreditations, or unauthorized delegated privileges.
                      </p>
                    </div>

                    {/* Document Ingestion for Revoke */}
                    <SectionDocUploader
                      sectionVerb="Revoke"
                      activeDoc={sectionDocs["Revoke"]}
                      onDocumentLoaded={(doc) => handleSectionDocumentLoaded("Revoke", doc)}
                      onClearDoc={() => handleClearSectionDoc("Revoke")}
                      onDocumentRenamed={(newName) => handleSectionDocumentRenamed("Revoke", newName)}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">Revocation Cause</label>
                        <select
                          value={revokeReason}
                          onChange={(e) => setRevokeReason(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-900"
                        >
                          <option value="Ultra Vires (Lack of Statutory Parent Grant under Loper Bright)">
                            Ultra Vires (Lack of Statutory Parent Grant)
                          </option>
                          <option value="Expired Accreditation / Procedural Non-Compliance">
                            Expired Accreditation / Procedural Non-Compliance
                          </option>
                          <option value="Breach of Majorat Succession Covenants">
                            Breach of Majorat Succession Covenants
                          </option>
                          <option value="Executive Nullification ab Initio">
                            Executive Nullification ab Initio
                          </option>
                        </select>
                      </div>

                      <div>
                        <label className="font-semibold text-slate-700 block mb-1">Enforcement Scope</label>
                        <select
                          value={revokeScope}
                          onChange={(e) => setRevokeScope(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-900"
                        >
                          <option value="Immediate Void Ab Initio (Record Excision)">
                            Immediate Void Ab Initio (Record Excision)
                          </option>
                          <option value="Surrender of Seal & Diplomatic Credentials">
                            Surrender of Seal & Diplomatic Credentials
                          </option>
                          <option value="Suspension Pending Administrative Audit">
                            Suspension Pending Administrative Audit
                          </option>
                        </select>
                      </div>
                    </div>

                    <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded text-[11px]">
                      <strong>Warning:</strong> Revocation permanently sets the authority status to REVOKED, zeros out the Power Metric, and logs a formal cancellation docket entry.
                    </div>

                    <button
                      id="execute-revoke-btn"
                      onClick={handleExecuteAction}
                      className={`w-full py-2.5 rounded text-xs font-semibold flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-sm ${
                        executingVerb === "Revoke"
                          ? "bg-red-950 text-white ring-2 ring-red-400"
                          : "bg-red-800 hover:bg-red-700 text-white"
                      }`}
                    >
                      {executingVerb === "Revoke" ? (
                        <>
                          <Check className="w-4 h-4 text-red-300 animate-bounce" />
                          <span className="text-red-200">Revocation Executed & Logged!</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4" />
                          <span>Execute Revoke</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* 8. REORGANIZE PANEL */}
                {activeVerb === "Reorganize" && (
                  <div className="space-y-4 text-xs">
                    <div className="border-b border-slate-100 pb-2">
                      <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide flex items-center space-x-2">
                        <RefreshCw className="w-4 h-4 text-slate-700" />
                        <span>Reorganize: Succession & Governance Architecture</span>
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Restructure succession trees, fiduciary trustees, and multi-sig signers under majorat covenants.
                      </p>
                    </div>

                    {/* Document Ingestion for Reorganize */}
                    <SectionDocUploader
                      sectionVerb="Reorganize"
                      activeDoc={sectionDocs["Reorganize"]}
                      onDocumentLoaded={(doc) => handleSectionDocumentLoaded("Reorganize", doc)}
                      onClearDoc={() => handleClearSectionDoc("Reorganize")}
                      onDocumentRenamed={(newName) => handleSectionDocumentRenamed("Reorganize", newName)}
                    />

                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Succession / Governance Model</label>
                      <select
                        value={reorganizeModel}
                        onChange={(e) => setReorganizeModel(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-900"
                      >
                        <option value="Direct Primogeniture Succession (Majorat)">
                          Direct Primogeniture Succession (Majorat)
                        </option>
                        <option value="Collegiate Board of Trustees Structure">
                          Collegiate Board of Trustees Structure
                        </option>
                        <option value="Dual-Fiduciary Custodial Architecture">
                          Dual-Fiduciary Custodial Architecture
                        </option>
                        <option value="Heir Protection Protocol (Security Level 8)">
                          Heir Protection Protocol (Security Level 8)
                        </option>
                      </select>
                    </div>

                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Reorganization Directives</label>
                      <textarea
                        rows={2}
                        value={reorganizeDirectives}
                        onChange={(e) => setReorganizeDirectives(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-2 text-slate-900"
                      />
                    </div>

                    <button
                      id="execute-reorganize-btn"
                      onClick={handleExecuteAction}
                      className={`w-full py-2.5 rounded text-xs font-semibold flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-sm ${
                        executingVerb === "Reorganize"
                          ? "bg-emerald-800 text-white ring-2 ring-emerald-400"
                          : "bg-slate-900 hover:bg-slate-800 text-white"
                      }`}
                    >
                      {executingVerb === "Reorganize" ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400 animate-bounce" />
                          <span className="text-emerald-300">Reorganization Executed & Anchored!</span>
                        </>
                      ) : (
                        <>
                          <RefreshCw className="w-4 h-4" />
                          <span>Execute Reorganize</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* INTERACTIVE CLASSIFICATION BREAKDOWN & NEXT-STEPS EXECUTION */}
              <ClassificationBreakdown
                entity={latestEvaluatedEntity && latestEvaluatedEntity.id === selectedEntity.id ? latestEvaluatedEntity : selectedEntity}
                lastExecutedVerb={lastExecutedVerb || activeVerb}
                onExecuteNextStep={(nextVerb) => {
                  setActiveVerb(nextVerb);
                  const ent = latestEvaluatedEntity && latestEvaluatedEntity.id === selectedEntity.id ? latestEvaluatedEntity : selectedEntity;
                  if (nextVerb === "Categorize") {
                    setCategorizeBranch(ent.branch);
                    setCategorizeTargetType(ent.targetType);
                  } else if (nextVerb === "Appoint / Determine") {
                    setAppointHolder(ent.holder);
                    setAppointTitle(ent.title);
                  } else if (nextVerb === "Approve / Deny") {
                    setApproveReason(`Verification for ${ent.title} under ${ent.parentGrant}`);
                  } else if (nextVerb === "Issue") {
                    setIssueInstrument("Sovereign Charter Grant");
                  } else if (nextVerb === "Classify") {
                    setClassifyStratum(ent.stratum);
                    setClassifyLevel(ent.level);
                    setClassifyVault(ent.vault);
                  }
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                onOpenCaseFile={() => {
                  setActiveCaseFileEntity(selectedEntity);
                  setIsCaseFileOpen(true);
                }}
              />

              {/* Entity Relationships & Details */}
              <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Institutional Relationships & Lineage Records
                </div>
                <div className="space-y-2 text-xs">
                  <div className="p-3 bg-slate-50 rounded border border-slate-200">
                    <strong className="text-slate-700 block text-[11px] mb-0.5">Holder / Authorized Subject:</strong>
                    <span className="text-slate-900 font-medium">{selectedEntity.holder}</span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded border border-slate-200">
                    <strong className="text-slate-700 block text-[11px] mb-0.5">Issuing Body / Parent Grant:</strong>
                    <span className="text-slate-900 font-medium">
                      {selectedEntity.issuingBody} — <em>{selectedEntity.parentGrant}</em>
                    </span>
                  </div>
                  <div className="p-3 bg-slate-50 rounded border border-slate-200">
                    <strong className="text-slate-700 block text-[11px] mb-0.5">Mathematical Formula Applied:</strong>
                    <span className="text-slate-800 font-mono text-[11px]">{selectedEntity.formulaCalculation}</span>
                  </div>
                </div>

                {/* Audit History Log */}
                <div className="pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] uppercase font-bold text-slate-400">
                      Lifecycle Audit History ({selectedEntity.historyLog.length} events)
                    </span>
                    <button
                      onClick={() => {
                        setActiveCaseFileEntity(selectedEntity);
                        setIsCaseFileOpen(true);
                      }}
                      className="text-[11px] text-emerald-700 hover:text-emerald-800 font-medium flex items-center space-x-1 cursor-pointer"
                    >
                      <FileText className="w-3 h-3" />
                      <span>Manage in Case File Dossier</span>
                    </button>
                  </div>
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {selectedEntity.historyLog.map((log, idx) => (
                      <div key={idx} className="text-[11px] font-mono text-slate-600 pl-2 border-l-2 border-slate-300">
                        {log}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* CASE FILE DOSSIER MODAL OVERLAY */}
      {isCaseFileOpen && activeCaseFileEntity && (
        <CaseFileDossier
          entity={activeCaseFileEntity}
          activeDelegateRole={activeDelegateRole}
          onUpdateEntity={(updated) => {
            updateEntityInList(updated);
            setActiveCaseFileEntity(updated);
          }}
          onCommitLedgerEntry={onCommitLedgerEntry}
          onClose={() => setIsCaseFileOpen(false)}
        />
      )}
    </div>
  );
};
