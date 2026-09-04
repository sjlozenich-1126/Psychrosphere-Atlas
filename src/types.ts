/**
 * Core TypeScript definitions for Psychrosphere Authority Atlas & Fiducia Centrale
 */

export interface OperationalLevel {
  id: number;
  name: string;
  short: string;
  science: string;
  domain: string;
  words: string;
  prefix: string;
  suffix?: string;
  op: string;
  func: string;
  trans: string;
  color: string;
  y: number;
}

export interface SystemOfPower {
  id: string;
  name: string;
  level: number;
  core: string;
  origin: string;
  present: string;
  x: number;
}

export interface HistoryEvent {
  id: string;
  year: string;
  title: string;
  desc: string;
  x: number;
  levels: number[];
  stratum?: string;
  precedentSignificance?: string;
}

export interface OrgNode {
  name: string;
  detail?: string;
  children?: OrgNode[];
}

export interface AuthorityBranch {
  id: string;
  name: string;
  color: string;
  anchor: { x: number; level: number };
  chain: string[];
  org: OrgNode;
  legalParent?: string;
  toolkitGap?: string;
}

export interface Stratum {
  id: string;
  n: string;
  name: string;
  weight: string;
  arch: string;
  y: number;
  x: number;
  color: string;
  def: string;
  detail: string;
}

export interface GenomicHorizon {
  id: string;
  name: string;
  marker: string;
  era: string;
  authority: string;
  desc: string;
  x: number;
  y: number;
  color: string;
}

export interface ArchAlignment {
  name: string;
  delta: string;
  note: string;
  x: number;
  y: number;
}

export type CoreVaultType =
  | "Charter Repository"
  | "Treaty Vault"
  | "Ethos & Local Color"
  | "Truth & Media Log"
  | "Lineage Index"
  | "Seal & Attestation Archive";

export interface ArchivalDelegate {
  id: string;
  name: string;
  role: string;
  office: string;
  authorizedBy: string; // e.g. "Archivist in Chief"
  authorizedAt: string;
  clearanceLevel: "Archivist in Chief" | "Principal Archival Delegate" | "General Archival Officer";
  allowedFonds: string[]; // ["All"] or specific fond ids
  signatureHash?: string;
}

export interface ProvenanceLedgerEntry {
  id: string;
  timestamp: string;
  title: string;
  stratum: string; // S01 - S08
  level: string;   // L1 - L5
  branch?: string;
  vault?: CoreVaultType;
  domain: 'Legal' | 'Finance' | 'Crypto' | 'Archive' | 'Identity' | 'Succession';
  sha256Hash: string;
  parentEntryId?: string;
  custodian: string;
  sourceUri?: string;
  verified: boolean;
  legalParentRef?: string;
  appointedValue?: number;
  powerDelta?: string;
  actionStatus?: 'Active' | 'Revoked' | 'Balanced' | 'Pending Verification' | 'Archived' | 'Pending Approval' | 'Reopened';
  notes: string;

  // Cross-collection dossier linkage & re-opening
  associatedEntityId?: string;
  caseFileNumber?: string;
  fond?: string;
  collection?: string;
  attachments?: CaseFileAttachment[];
  reopenedAt?: string;
  reopenedBy?: string;
  reopenReason?: string;
  isProvisional?: boolean;
}

export interface CreditApplication {
  id: string;
  applicantName: string;
  applicantType: 'Individual Sovereign' | 'Family Office / Trust' | 'Corporate Entity' | 'Financial Institution' | 'Crypto Asset Treasury';
  requestedAmount: number;
  currency: string;
  purpose: string;
  
  // Financial Risk Factors
  liquidAssets: number;
  totalDebt: number;
  annualRevenue: number;
  collateralValue: number;
  collateralType: string;
  creditScoreOrRating: string;
  
  // Cyber Security & Threat Vectors
  cyberExposureTier: 'Low Public Exposure' | 'Moderate' | 'High Public Wealth Profile' | 'Ultra-High Target Surface';
  keyCustodyModel: 'Hardware Multi-Sig (3-of-5)' | 'Cold Storage Custodian' | 'Software Multi-Sig' | 'Single Private Key / Exchange' | 'None';
  threatSurfaceScore: number; // 0-100
  simProtectionAndOpsec: boolean;
  dedicatedSecurityTeam: boolean;
  priorSecurityIncidents: string;
  
  // Jurisdictional & Sovereign Standing
  inherentIdentityVerified: boolean; // S01
  statutoryCapacityVerified: boolean; // S02 / S03
  provenanceChainClear: boolean;     // S06
  jurisdictionCountry: string;
  
  // Succession & Governance
  successionPlanFiled: boolean;
  heirProtectionLevel: 'Level 8 (Active Majorat/Trust)' | 'Level 5 (Will & Estate)' | 'Level 2 (Informal)' | 'None';
  keyPersonEmergencyProtocol: boolean;
}

export interface RiskAssessmentResult {
  applicationId: string;
  applicantName: string;
  assessedAt: string;
  financialRiskScore: number;      // 0-100 (higher = riskier)
  cyberSecurityRiskScore: number;  // 0-100 (higher = riskier)
  sovereignStandingScore: number;  // 0-100 (higher = stronger standing)
  successionRiskScore: number;     // 0-100 (higher = riskier)
  compositeRiskScore: number;      // 0-100 (lower is safer)
  overallVerdict: 'Approved' | 'Conditional Approval' | 'High Risk Escrow Required' | 'Denied';
  approvedCreditLimit: number;
  interestRateSpread: number;
  requiredCovenants: string[];
  executiveBrief: string;
  ledgerEntryId?: string;
}

export interface AuthorityAuditQuery {
  id: string;
  actTitle: string;
  actor: string;
  claimedInstrument: string;
  claimedStratum: string;
  parentStatute: string;
  parentStratum: string;
  constitutionalCeiling: string;
  factPattern: string;
}

export interface AuthorityAuditResult {
  queryId: string;
  verdict: 'Intra Vires (Legitimate)' | 'Ultra Vires (Void ab Initio)' | 'Voidable (Procedurally Defective)' | 'Statutory Gap Exceeded';
  ultraViresScore: number; // 0-100
  precedenceChain: {
    stratum: string;
    description: string;
    status: 'Valid' | 'Missing Parent' | 'Conflict' | 'Subordinate';
  }[];
  statutoryGapNotes: string;
  judicialStandard: string;
  remedyRecommendation: string;
}

export interface SuccessionFigure {
  id: string;
  name: string;
  title: string;
  organization: string;
  branch: string;
  currentTier: string;
  successorCandidates: {
    name: string;
    priorityOrder: number;
    standingEvidence: string;
    verifiedS01: boolean;
    stemmaStatus: 'Proven Documentary Stemma' | 'Genomic Affinity Only (Incomplete)' | 'Adjudicated';
  }[];
  emergencyPowersCovenant: string;
  heirProtectionLevel: number; // 1 to 8
}

// --------------------------------------------------------------------------
// System Power & Lifecycle Operation Types (PDF Page 42 & Lifecycle Engine)
// --------------------------------------------------------------------------

export type SystemActionVerb =
  | "Classify"
  | "Categorize"
  | "Appoint / Determine"
  | "Approve / Deny"
  | "Balance"
  | "Issue"
  | "Revoke"
  | "Reorganize"
  | "Create";

export type AuthorityTargetType =
  | "Power / Office"
  | "Accreditation"
  | "Title / Dignity"
  | "Currency / Credit"
  | "Birth Certificate / Identity"
  | "Social Security / Tax ID"
  | "Passport / Travel Mandate"
  | "Royal Charter / Sovereign Seal"
  | "Institutional Structure / Agency";

export interface CaseFileAttachment {
  id: string;
  name: string;
  fileSize: number;
  sha256Hash: string;
  uploadedAt: string;
  category: "Primary Instrument" | "Supporting Exhibit" | "Identity Affidavit" | "Statutory Authority" | "Notarial Seal" | "Other";
  rawTextPreview?: string;
  notes?: string;
}

export interface CaseFileMetadataItem {
  key: string;
  value: string;
}

export type EntityStatus =
  | "APPROVED"
  | "DENIED"
  | "ACCEPTED"
  | "DECLINED"
  | "REVOKED"
  | "BALANCED"
  | "CONDITIONALLY_APPOINTED"
  | "PENDING_APPROVAL"
  | "UNDER_REVIEW"
  | "PROVISIONAL_DRAFT"
  | "REOPENED";

export interface SystemLifecycleEntity {
  id: string;
  title: string;
  targetType: AuthorityTargetType;
  holder: string;
  issuingBody: string;
  stratum: string; // S01-S08
  level: string;   // L1-L5
  branch?: string;
  vault: CoreVaultType;
  status: EntityStatus;
  appointedValue: number; // Quantitative authority standing (Power Units / Metric)
  powerMetric: number;   // 0 - 100 power score
  parentGrant: string;
  effectiveDate: string;
  nextStep: string;
  formulaCalculation: string;
  historyLog: string[];

  // Case File / Dossier Fields
  caseFileNumber?: string;
  fond?: string; // e.g. "Fond I: Constitutional & Organic Bedrock"
  collection?: string; // e.g. "Primary Sovereign Acts"
  isArchived?: boolean;
  archivedAt?: string;
  isLedgerAnchored?: boolean;
  ledgerBlockId?: string;
  ledgerAnchoredAt?: string;
  ledgerBlockHash?: string;
  ledgerBlockTimestamp?: string;
  additionalNotes?: string[];
  customMetadata?: CaseFileMetadataItem[];
  attachments?: CaseFileAttachment[];
  signatories?: string[];
  sha256Seal?: string;

  // Provisional & Reopening state
  isProvisional?: boolean;
  provisionalSavedAt?: string;
  provisionalReviewNotes?: string;
  provisionalRequiredSigners?: string;
  archiveFond?: string;
  archiveCollection?: string;
  reopenedAt?: string;
  reopenedBy?: string;
  reopenReason?: string;
}

export interface DocumentIngestionPayload {
  documentTitle: string;
  documentType: string;
  rawText: string;
  sourceUri?: string;
  issuingAuthority?: string;
  claimedPowers?: string;
  citedStatuteOrCharter?: string;
  subjectIdentity?: string;
  existingEntityId?: string;
}

export interface DocumentEvaluationResult {
  classifiedStratum: string;
  stratumName: string;
  classifiedLevel: string;
  levelName: string;
  targetVault: CoreVaultType;
  branch: string;
  decision: "APPROVED" | "DENIED" | "ACCEPTED" | "DECLINED" | "CONDITIONALLY_APPOINTED" | "REVOKED" | "BALANCED";
  determinationSummary: string;
  appointedCreditValue: number;
  powerDelta: string;
  powerScore: number;
  nextPrescribedAction: string;
  requiredSubsequentFilings: string[];
  mathematicalFormulaBreakdown: {
    formulaName: string;
    variables: Record<string, string | number>;
    calculationSteps: string[];
    resultScore: number;
  };
  integrityVerification: {
    s01IdentityValid: boolean;
    s02ConstitutionalHarmony: boolean;
    s03ParentStatuteVerified: boolean;
    s05SealOrNotarizationDetected: boolean;
    s06HashAnchored: boolean;
  };
  autoGeneratedLedgerEntry?: ProvenanceLedgerEntry;
}
