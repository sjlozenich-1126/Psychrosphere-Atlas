import React, { useState } from "react";
import { HISTORY_EVENTS } from "../../data/authorityData";
import {
  BookOpen,
  Search,
  Scale,
  Gavel,
  History,
} from "lucide-react";

export const PrecedentsLibrary: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredEvents = HISTORY_EVENTS.filter((h) => {
    const matchesSearch =
      h.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      h.desc.toLowerCase().includes(searchTerm.toLowerCase()) ||
      h.year.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const glossaryTerms = [
    { term: "Psychrosphere", def: "The five-level operational chain mapping authority from ground axioms (L1) to concrete execution (L5)." },
    { term: "Stratum (S01–S08)", def: "The eight-tier legal weight and jurisdictional hierarchy where lower numbered strata hold absolute legal precedence over higher derivative procedural layers." },
    { term: "Ultra Vires", def: "An act performed by an administrative or corporate officer beyond the scope of power conferred by the parent charter or statute." },
    { term: "Void ab Initio", def: "Having no legal effect from the beginning; null from inception due to total absence of conferred constitutional or statutory power." },
    { term: "Loper Bright Standard", def: "De novo judicial review overruling Chevron deference; courts independently interpret statutory boundaries without deferring to administrative agencies." },
    { term: "Y-REC", def: "Y-Chromosome Reconciliation brief identifying methodological dual-call discrepancies in genetic profile data before formal registry proceedings." },
    { term: "Living Ledger", def: "Unit-of-account theory treating the sovereign individual as a Fiscal Vessel with DNA anchoring foundational standing under S01." },
    { term: "Majorat", def: "An unalienable estate or trust covenant transmitting hereditary root authority and heir protection (Security Level 8)." },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">
            Historical Precedents & Legal Weight Database
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Curated archive of legal milestones, constitutional ceilings, and foundational jurisprudential doctrines across 4,000+ years.
          </p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex items-center justify-between gap-3">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search precedents, statutes, or doctrines..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-300 rounded pl-9 pr-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-hidden focus:border-slate-500"
          />
        </div>
        <span className="text-xs text-slate-500 font-mono">
          {filteredEvents.length} Precedent Records
        </span>
      </div>

      {/* Precedents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredEvents.map((evt) => (
          <div
            key={evt.id}
            className="bg-white border border-slate-200 hover:border-slate-300 p-5 rounded-lg transition-all shadow-sm space-y-2 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono font-bold text-slate-800 px-2 py-0.5 bg-slate-100 border border-slate-200 rounded">
                  {evt.year}
                </span>
                {evt.stratum && (
                  <span className="text-[10px] font-mono font-bold text-amber-800 px-2 py-0.5 bg-amber-50 border border-amber-200 rounded">
                    {evt.stratum}
                  </span>
                )}
              </div>
              <h3 className="text-sm font-bold text-slate-900">{evt.title}</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{evt.desc}</p>
            </div>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-mono">
              <span>Operational Levels: {evt.levels.map((l) => `L${l}`).join(", ")}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Glossary & Key Terminology */}
      <div className="bg-white border border-slate-200 p-6 rounded-lg shadow-sm space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2 border-b border-slate-100 pb-3">
          <Gavel className="w-4 h-4 text-slate-700" />
          Jurisprudential & Framework Glossary
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {glossaryTerms.map((g, idx) => (
            <div key={idx} className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-1">
              <span className="font-bold text-slate-900 text-xs block">{g.term}</span>
              <p className="text-xs text-slate-600 leading-relaxed">{g.def}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
