import {
  ProvenanceLedgerEntry,
  CreditApplication,
  SuccessionFigure,
  AuthorityAuditQuery,
} from "../types";

export const INITIAL_LEDGER_ENTRIES: ProvenanceLedgerEntry[] = [];

export const HISTORICAL_AUDIT_PRESETS: AuthorityAuditQuery[] = [];

export const SAMPLE_AUDIT_QUERIES: AuthorityAuditQuery[] = [];

export const UNDERWRITING_TEMPLATES: CreditApplication[] = [];

export const SAMPLE_CREDIT_APPLICATIONS: CreditApplication[] = [];

export const SUCCESSION_MODEL_TEMPLATES: SuccessionFigure[] = [];

export const SAMPLE_SUCCESSION_FIGURES: SuccessionFigure[] = [];

export const HISTORICAL_DISAMBIGUATION_CASES = [
  {
    title: "Sayn-Wittgenstein-Hohenstein vs. Thun und Hohenstein",
    originEra: "1647–1806 Imperial Diet / Holy Roman Empire Jurisprudence",
    legalPrinciple: "Shared Toponymic Epithet ≠ Shared Legal Lineage (Stemma Invariant)",
    rulingSummary: "The common geographic suffix 'Hohenstein' represents distinct territorial enfeoffments rather than common genealogical stemma. Under Imperial House Law, succession mandates and allodial assets remained strictly partitioned between independent dynastic houses.",
    stratum: "S07 Hereditary / Majorat Authority",
    level: "L2 Philosophy & Ideology",
  },
  {
    title: "Allodial Title vs. Feudal Tenure (Statute of Quia Emptores 1290)",
    originEra: "1290 English Common Law Precedent",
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
];
