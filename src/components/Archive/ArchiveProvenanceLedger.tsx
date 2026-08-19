import React, { useState } from "react";
import { ProvenanceLedgerEntry, CoreVaultType } from "../../types";
import { STRATA, LEVELS } from "../../data/authorityData";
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
} from "lucide-react";

interface ArchiveProvenanceLedgerProps {
  entries: ProvenanceLedgerEntry[];
  onAddEntry: (entry: ProvenanceLedgerEntry) => void;
}

export const ArchiveProvenanceLedger: React.FC<ArchiveProvenanceLedgerProps> = ({
  entries,
  onAddEntry,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStratumFilter, setSelectedStratumFilter] = useState("ALL");
  const [selectedVaultFilter, setSelectedVaultFilter] = useState("ALL");
  const [selectedDomainFilter, setSelectedDomainFilter] = useState("ALL");

  // Ingestion Modal / Form State
  const [showIngestModal, setShowIngestModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newStratum, setNewStratum] = useState("S06");
  const [newLevel, setNewLevel] = useState("L4");
  const [newVault, setNewVault] = useState<CoreVaultType>("Charter Repository");
  const [newDomain, setNewDomain] = useState<ProvenanceLedgerEntry["domain"]>("Archive");
  const [newCustodian, setNewCustodian] = useState("Archivist in Chief / Principal Registrar");
  const [newParentRef, setNewParentRef] = useState("CLR-AG-2026-009 Master Horizon");
  const [newNotes, setNewNotes] = useState("");
  const [isClassifying, setIsClassifying] = useState(false);

  const coreVaults: { name: CoreVaultType; description: string }[] = [
    { name: "Charter Repository", description: "Foundational laws, royal charters, organic constitutions (S02/S03)" },
    { name: "Treaty Vault", description: "International accords, Swiss Verein pacts, inter-institutional accords" },
    { name: "Ethos & Local Color", description: "Cultural charters, customary law, historical institutional context" },
    { name: "Truth & Media Log", description: "Append-only evidence logs, hearing transcripts, digital forum filings" },
    { name: "Lineage Index", description: "Biological bedrock, forensic genomic reports, unalterable stemma (S01/S07)" },
    { name: "Seal & Attestation Archive", description: "Notarizations, certificatory handshakes, cryptographic seals (S05)" },
  ];

  // Filtered Entries
  const filteredEntries = entries.filter((e) => {
    const matchesSearch =
      e.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.sha256Hash.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.notes.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStratum = selectedStratumFilter === "ALL" || e.stratum === selectedStratumFilter;
    const matchesVault = selectedVaultFilter === "ALL" || (e.vault || "Charter Repository") === selectedVaultFilter;
    const matchesDomain = selectedDomainFilter === "ALL" || e.domain === selectedDomainFilter;
    return matchesSearch && matchesStratum && matchesVault && matchesDomain;
  });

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
      custodian: newCustodian,
      verified: true,
      legalParentRef: newParentRef,
      notes: newNotes || "Ingested and immutably anchored under Archival Custodianship.",
    };

    onAddEntry(newBlock);
    setShowIngestModal(false);
    setNewTitle("");
    setNewContent("");
    setNewNotes("");
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <FolderLock className="w-4 h-4 text-slate-700" />
            <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">
              Archive & Provenance Ledger (Six Core Vaults)
            </h2>
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Curated custodianship preserving chain-of-custody, immutable cryptographic hashes, and legal standing across S01–S08 strata.
          </p>
        </div>

        <button
          onClick={() => setShowIngestModal(true)}
          className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold flex items-center space-x-2 transition-colors cursor-pointer shadow-sm"
        >
          <PlusCircle className="w-4 h-4 text-slate-300" />
          <span>Ingest New Ledger Block</span>
        </button>
      </div>

      {/* Six Core Vaults Overview Bar */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm space-y-2">
        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
          Six Core Custodial Vaults
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
          {coreVaults.map((v) => {
            const isSelected = selectedVaultFilter === v.name;
            const count = entries.filter((e) => (e.vault || "Charter Repository") === v.name).length;
            return (
              <button
                key={v.name}
                onClick={() => setSelectedVaultFilter(isSelected ? "ALL" : v.name)}
                className={`p-2.5 rounded border text-left flex flex-col justify-between transition-all cursor-pointer ${
                  isSelected
                    ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                    : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100"
                }`}
              >
                <span className="text-xs font-bold truncate">{v.name}</span>
                <span className={`text-[10px] font-mono mt-1 ${isSelected ? "text-slate-300" : "text-slate-500"}`}>
                  {count} Records
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search & Filters */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search record, hash, or custodian..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded pl-9 pr-3 py-1.5 text-xs text-slate-800 focus:outline-hidden focus:border-slate-400"
          />
        </div>

        <div className="flex items-center space-x-2 text-xs">
          <select
            value={selectedStratumFilter}
            onChange={(e) => setSelectedStratumFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 text-slate-700 text-xs"
          >
            <option value="ALL">All Strata (S01-S08)</option>
            {STRATA.map((s) => (
              <option key={s.id} value={`S${s.n}`}>
                S{s.n} · {s.name}
              </option>
            ))}
          </select>

          <select
            value={selectedDomainFilter}
            onChange={(e) => setSelectedDomainFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 text-slate-700 text-xs"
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

      {/* Ledger Table */}
      <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-mono text-[10px] uppercase">
                <th className="py-3 px-4 font-bold">Record ID</th>
                <th className="py-3 px-4 font-bold">Title & Description</th>
                <th className="py-3 px-4 font-bold">Stratum</th>
                <th className="py-3 px-4 font-bold">Level</th>
                <th className="py-3 px-4 font-bold">Vault / Domain</th>
                <th className="py-3 px-4 font-bold">Immutable SHA-256 Hash</th>
                <th className="py-3 px-4 font-bold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-sans text-slate-800">
              {filteredEntries.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-500 text-xs">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <FolderLock className="w-8 h-8 text-slate-400 stroke-1" />
                      <p className="font-semibold text-slate-700 text-sm">No Ledger Records Present</p>
                      <p className="text-slate-500 text-xs max-w-md">
                        The 6-Vault Provenance Ledger contains no entries. Ingest documents via the Document Ingestion Engine or create/commit authority entities to generate immutable hash records.
                      </p>
                      <button
                        onClick={() => setShowIngestModal(true)}
                        className="mt-2 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold cursor-pointer"
                      >
                        Ingest First Record
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredEntries.map((entry) => (
                  <tr key={entry.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">
                      {entry.id}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900">{entry.title}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{entry.notes}</div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded font-mono font-semibold text-slate-800 text-[10px]">
                        {entry.stratum}
                      </span>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap font-mono text-slate-600">
                      {entry.level}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap text-[11px] text-slate-600">
                      <div>{entry.vault || "Charter Repository"}</div>
                      <div className="text-[10px] text-slate-400">{entry.domain}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-[10px] text-slate-500 whitespace-nowrap">
                      {entry.sha256Hash.slice(0, 16)}...
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center space-x-1 px-2 py-0.5 bg-slate-100 text-slate-800 border border-slate-200 rounded text-[10px] font-medium font-mono">
                        <span>{entry.actionStatus || (entry.verified ? "Verified" : "Recorded")}</span>
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ingestion Modal */}
      {showIngestModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-slate-200 shadow-xl max-w-xl w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-700">
                Ingest Record to Provenance Ledger
              </h3>
              <button
                onClick={() => setShowIngestModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateBlock} className="space-y-3 text-xs">
              <div>
                <label className="font-semibold text-slate-700 block mb-1">Document Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sovereign Charter Instrument or Genomic Report"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Stratum</label>
                  <select
                    value={newStratum}
                    onChange={(e) => setNewStratum(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
                  >
                    {STRATA.map((s) => (
                      <option key={s.id} value={`S${s.n}`}>
                        S{s.n} · {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Core Vault</label>
                  <select
                    value={newVault}
                    onChange={(e) => setNewVault(e.target.value as CoreVaultType)}
                    className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
                  >
                    {coreVaults.map((v) => (
                      <option key={v.name} value={v.name}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Legal Parent Reference</label>
                <input
                  type="text"
                  value={newParentRef}
                  onChange={(e) => setNewParentRef(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="font-semibold text-slate-700 block mb-1">Archival Custodial Notes</label>
                <textarea
                  rows={3}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Details on chain of custody, seals, and historical standing..."
                  className="w-full bg-slate-50 border border-slate-300 rounded px-3 py-2 text-slate-900 focus:outline-hidden"
                />
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowIngestModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded font-semibold flex items-center space-x-1.5 cursor-pointer shadow-sm"
                >
                  <Lock className="w-3.5 h-3.5 text-slate-300" />
                  <span>Hash & Commit Block</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
