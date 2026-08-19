import {
  ProvenanceLedgerEntry,
  CreditApplication,
  SuccessionFigure,
  AuthorityAuditQuery,
} from "../types";

export const INITIAL_LEDGER_ENTRIES: ProvenanceLedgerEntry[] = [];

export const HISTORICAL_AUDIT_PRESETS: AuthorityAuditQuery[] = [
  {
    id: "AUD-HIST-001",
    actTitle: "Administrative Account Freeze via Informal Portal Bulletin",
    actor: "State Administrative Collection Agency",
    claimedInstrument: "Internal Administrative Bulletin 2026-04",
    claimedStratum: "S04",
    parentStatute: "State Revenue Code § 402(b) (General Collection Powers)",
    parentStratum: "S03",
    constitutionalCeiling: "14th Amendment Due Process & Inherent Property Rights (S01/S02)",
    factPattern: "An administrative bureau initiated an automated asset freeze against a private account without prior notice, administrative summons, or judicial hearing, claiming executive expediency.",
  },
  {
    id: "AUD-HIST-002",
    actTitle: "Emergency Standing Repo Facility Expansion & Private Asset Purchasing",
    actor: "Federal Open Market Committee (FOMC) / Federal Reserve",
    claimedInstrument: "FOMC Policy Directive on Overnight & Term Repurchase Operations",
    claimedStratum: "S04",
    parentStatute: "Federal Reserve Act § 14 (12 U.S.C. § 355)",
    parentStratum: "S03",
    constitutionalCeiling: "U.S. Const. Art. I § 8 cl. 5 (Coin Money & Regulate Value)",
    factPattern: "The monetary authority expanded liquidity operations to include corporate debt and unconventional collateral instruments during market liquidity stress under generalized financial stability mandates.",
  },
  {
    id: "AUD-HIST-003",
    actTitle: "University Academic Program & Degree Certification Revocation",
    actor: "Regional Higher Education Accreditation Board",
    claimedInstrument: "Administrative Accreditation Resolution #88",
    claimedStratum: "S04",
    parentStatute: "Higher Education Act (Title IV Delegated Authorities)",
    parentStratum: "S03",
    constitutionalCeiling: "Contract Clause Art. I § 10 cl. 1 & Corporate Charter Precedents (S02)",
    factPattern: "An accrediting association retroactively invalidated institutional degree certifications without providing notice, hearing, or evidentiary review mandated by the foundational charter.",
  },
];

export const SAMPLE_AUDIT_QUERIES = HISTORICAL_AUDIT_PRESETS;

export const UNDERWRITING_TEMPLATES: CreditApplication[] = [
  {
    id: "TEMPLATE-SOVEREIGN-TRUST",
    applicantName: "Sovereign Fiduciary Trust (Reference Model)",
    applicantType: "Family Office / Trust",
    requestedAmount: 25000000,
    currency: "USD",
    purpose: "Institutional liquidity line secured by unencumbered physical reserves and master charter assets.",
    liquidAssets: 48000000,
    totalDebt: 3200000,
    annualRevenue: 9500000,
    collateralValue: 60000000,
    collateralType: "First-Lien Unencumbered Real Property + Allocated Precious Metals Custody",
    creditScoreOrRating: "AAA Institutional Equivalent",
    cyberExposureTier: "Ultra-High Target Surface",
    keyCustodyModel: "Hardware Multi-Sig (3-of-5)",
    threatSurfaceScore: 45,
    simProtectionAndOpsec: true,
    dedicatedSecurityTeam: true,
    priorSecurityIncidents: "No breaches; high public visibility mitigated by isolated signing quorum.",
    inherentIdentityVerified: true,
    statutoryCapacityVerified: true,
    provenanceChainClear: true,
    jurisdictionCountry: "United States (Delaware Statutory Trust)",
    successionPlanFiled: true,
    heirProtectionLevel: "Level 8 (Active Majorat/Trust)",
    keyPersonEmergencyProtocol: true,
  },
  {
    id: "TEMPLATE-CORPORATE-INFRA",
    applicantName: "Autonomous Infrastructure Entity (Reference Model)",
    applicantType: "Corporate Entity",
    requestedAmount: 10000000,
    currency: "USD",
    purpose: "Capital expenditure facility for computational infrastructure and network interconnect deposits.",
    liquidAssets: 8500000,
    totalDebt: 6100000,
    annualRevenue: 18200000,
    collateralValue: 16000000,
    collateralType: "Enterprise Hardware Equipment + Long-Term Contract Receivables",
    creditScoreOrRating: "A- Investment Grade",
    cyberExposureTier: "Moderate",
    keyCustodyModel: "Hardware Multi-Sig (3-of-5)",
    threatSurfaceScore: 28,
    simProtectionAndOpsec: true,
    dedicatedSecurityTeam: true,
    priorSecurityIncidents: "None in past 24 months. Certified SOC2 Type II controls.",
    inherentIdentityVerified: true,
    statutoryCapacityVerified: true,
    provenanceChainClear: true,
    jurisdictionCountry: "United States (Wyoming)",
    successionPlanFiled: false,
    heirProtectionLevel: "Level 5 (Will & Estate)",
    keyPersonEmergencyProtocol: false,
  },
];

export const SAMPLE_CREDIT_APPLICATIONS = UNDERWRITING_TEMPLATES;

export const SUCCESSION_MODEL_TEMPLATES: SuccessionFigure[] = [
  {
    id: "FIG-SOV-01",
    name: "Sovereign Fiduciary Trustee",
    title: "Master Custodian of Organic Charter",
    organization: "Fiducia Centrale / Sovereign Trust Core",
    branch: "Federal / Sovereign",
    currentTier: "Primary Inherent Signer (Stratum 01 / 02)",
    heirProtectionLevel: 8,
    emergencyPowersCovenant: "Charter of Primary Succession & Allodial Heir Trust, Art. IV: Incapacity triggers multi-sig succession quorum (3-of-5).",
    successorCandidates: [
      {
        name: "First Line Designated Successor",
        priorityOrder: 1,
        standingEvidence: "Biological / Lineal Successor (Verified Stemma Record)",
        verifiedS01: true,
        stemmaStatus: "Proven Documentary Stemma",
      },
      {
        name: "Institutional Fiduciary Successor Board",
        priorityOrder: 2,
        standingEvidence: "Independent Board of Protectors (4-of-7 Quorum)",
        verifiedS01: true,
        stemmaStatus: "Adjudicated",
      },
    ],
  },
];

export const SAMPLE_SUCCESSION_FIGURES = SUCCESSION_MODEL_TEMPLATES;

export const HISTORICAL_DISAMBIGUATION_CASES = [
  {
    title: "Sayn-Wittgenstein-Hohenstein vs. Thun und Hohenstein",
    originEra: "1647–1806 Imperial Diet / Holy Roman Empire",
    legalPrinciple: "Shared Toponymic Epithet ≠ Shared Legal Lineage (Stemma Invariant)",
    rulingSummary: "The common geographic suffix 'Hohenstein' represents distinct territorial enfeoffments rather than common genealogical stemma. Under Imperial House Law, succession mandates and allodial assets remained strictly partitioned between independent dynastic houses.",
    stratum: "S07 Hereditary / Majorat Authority",
    level: "L2 Philosophy & Ideology",
  },
  {
    title: "Allodial Title vs. Feudal Tenure (Statute of Quia Emptores 1290)",
    originEra: "1290 English Common Law",
    legalPrinciple: "Subinfeudation Prohibition & Inherent Estate Preservation",
    rulingSummary: "Established that freeholders could alienate lands without lord's consent, anchoring direct tenure and creating the historical foundation for unencumbered allodial standing (S01/S02) distinct from delegated administrative tenures (S04).",
    stratum: "S02 Constitutional Authority",
    level: "L3 Policy, Law & Governance",
  },
];

export const SCHEMA_TABLES = [
  {
    name: "subjects",
    description: "Inherent biological and legal identities anchoring all authority (Stratum 01)",
    columns: [
      { name: "id", type: "UUID PRIMARY KEY", desc: "Unique subject identifier" },
      { name: "full_name", type: "VARCHAR(255)", desc: "Full legal/historical name" },
      { name: "biometric_hash", type: "VARCHAR(64)", desc: "SHA-256 hash of certified biological profile" },
      { name: "blood_type", type: "VARCHAR(10)", desc: "Biological marker (e.g. O-Negative)" },
      { name: "maternal_haplogroup", type: "VARCHAR(20)", desc: "e.g. U5b (Horizon 1)" },
      { name: "paternal_haplogroup", type: "VARCHAR(50)", desc: "e.g. R1b-DF96 / J2b-L283" },
      { name: "y_rec_status", type: "VARCHAR(30)", desc: "RESOLVED | PENDING_SITE_DEPTH" },
      { name: "standing_level", type: "INT", desc: "Security Standing Level (1-8)" },
      { name: "created_at", type: "TIMESTAMPTZ", desc: "Creation timestamp" },
    ],
  },
  {
    name: "ledger_entries",
    description: "Append-only provenance ledger preserving chain of custody across 6 core vaults (Stratum 06)",
    columns: [
      { name: "id", type: "VARCHAR(64) PRIMARY KEY", desc: "Block ID (e.g. S06-BLK-00101)" },
      { name: "parent_entry_id", type: "VARCHAR(64) FK -> ledger_entries(id)", desc: "Chain pointer to parent block" },
      { name: "subject_id", type: "UUID FK -> subjects(id)", desc: "Linked sovereign subject" },
      { name: "stratum", type: "VARCHAR(10)", desc: "S01 through S08 classification" },
      { name: "operational_level", type: "VARCHAR(10)", desc: "L1 through L5 level" },
      { name: "vault", type: "VARCHAR(50)", desc: "Core Vault assignment (1 of 6)" },
      { name: "domain", type: "VARCHAR(30)", desc: "Legal | Finance | Crypto | Archive" },
      { name: "sha256_hash", type: "VARCHAR(64)", desc: "Immutable content hash" },
      { name: "custodian", type: "VARCHAR(255)", desc: "Responsible archivist or entity" },
      { name: "source_uri", type: "VARCHAR(500)", desc: "URI to binary or document" },
      { name: "verified", type: "BOOLEAN", desc: "Cryptographic validation flag" },
      { name: "created_at", type: "TIMESTAMPTZ", desc: "Append timestamp" },
    ],
  },
  {
    name: "instruments",
    description: "Constitutional charters, statutes, rules, and credit instruments (Strata 02–04)",
    columns: [
      { name: "id", type: "UUID PRIMARY KEY", desc: "Instrument ID" },
      { name: "title", type: "VARCHAR(255)", desc: "Full title of instrument" },
      { name: "stratum", type: "VARCHAR(10)", desc: "S02 Constitutional | S03 Statute | S04 Admin" },
      { name: "legal_parent_id", type: "UUID FK -> instruments(id)", desc: "Mandatory parent grant" },
      { name: "branch_id", type: "VARCHAR(50)", desc: "Fed | Federal | State | University | Deep" },
      { name: "effective_date", type: "DATE", desc: "Date enacted or executed" },
      { name: "is_design_lane", type: "BOOLEAN", desc: "True if in L4 Design Lab (not yet live)" },
    ],
  },
  {
    name: "credit_risk_assessments",
    description: "Fiducia Centrale multi-factor risk evaluations and underwriting decisions",
    columns: [
      { name: "id", type: "UUID PRIMARY KEY", desc: "Assessment ID" },
      { name: "applicant_id", type: "VARCHAR(100)", desc: "Applicant identifier" },
      { name: "financial_risk_score", type: "INT", desc: "0-100 (Liquidity & cash flow)" },
      { name: "cyber_security_risk_score", type: "INT", desc: "0-100 (Exposure, key custody, SIM attack)" },
      { name: "sovereign_standing_score", type: "INT", desc: "0-100 (S01-S06 provenance weight)" },
      { name: "succession_risk_score", type: "INT", desc: "0-100 (Heir protection & governance)" },
      { name: "verdict", type: "VARCHAR(50)", desc: "Approved | Conditional | Escrow | Denied" },
      { name: "approved_limit", type: "NUMERIC(18,2)", desc: "Credit limit allocated" },
      { name: "ledger_entry_id", type: "VARCHAR(64) FK -> ledger_entries(id)", desc: "Append-only audit block" },
    ],
  },
  {
    name: "succession_covenants",
    description: "Majorat, heir protection, and emergency key delegation covenants (Strata 02/07)",
    columns: [
      { name: "id", type: "UUID PRIMARY KEY", desc: "Covenant ID" },
      { name: "subject_id", type: "UUID FK -> subjects(id)", desc: "Principal authority figure" },
      { name: "heir_protection_tier", type: "INT", desc: "Level 1 to 8 (8 = Full Majorat)" },
      { name: "stemma_document_hash", type: "VARCHAR(64)", desc: "Certified genealogical stemma" },
      { name: "emergency_trigger_condition", type: "TEXT", desc: "Incapacity / freeze protocol" },
      { name: "multisig_threshold", type: "VARCHAR(20)", desc: "e.g. 3-of-5 hardware keyholders" },
    ],
  },
];
