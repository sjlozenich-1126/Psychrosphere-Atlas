import React, { useState } from "react";
import { SCHEMA_TABLES } from "../../data/initialLedgerData";
import { Database, Table, Key, Copy, Check, Code } from "lucide-react";

export const SchemaVisualizer: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [selectedTable, setSelectedTable] = useState<string>(SCHEMA_TABLES[0].name);

  const generateSQL = () => {
    return SCHEMA_TABLES.map((t) => {
      const cols = t.columns.map((c) => `  ${c.name.padEnd(24)} ${c.type}`).join(",\n");
      return `-- Table: ${t.name} (${t.description})\nCREATE TABLE ${t.name} (\n${cols}\n);`;
    }).join("\n\n");
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generateSQL());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">
            Unified Relational Data Schema & ER Inspector
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Relational PostgreSQL & Supabase schema models for Psychrosphere Authority Atlas and Fiducia Centrale.
          </p>
        </div>

        <button
          onClick={handleCopy}
          className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold flex items-center space-x-1.5 shadow-sm transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? "Copied SQL DDL" : "Copy SQL DDL"}</span>
        </button>
      </div>

      {/* Tables Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {SCHEMA_TABLES.map((table) => {
          const isSelected = selectedTable === table.name;
          return (
            <div
              key={table.name}
              onClick={() => setSelectedTable(table.name)}
              className={`bg-white border rounded-lg p-5 transition-all cursor-pointer ${
                isSelected
                  ? "border-amber-500 ring-2 ring-amber-500/20 shadow-md"
                  : "border-slate-200 hover:border-slate-300 shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-3">
                <div className="flex items-center space-x-2">
                  <Table className="w-4 h-4 text-slate-700" />
                  <span className="font-mono font-bold text-xs text-slate-900">{table.name}</span>
                </div>
                <span className="text-[10px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded font-mono">
                  {table.columns.length} cols
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mb-3">{table.description}</p>

              <div className="space-y-1.5 text-xs font-mono">
                {table.columns.map((col, idx) => (
                  <div key={idx} className="flex items-center justify-between p-1.5 bg-slate-50 border border-slate-100 rounded text-[11px]">
                    <span className="text-slate-800 font-semibold">{col.name}</span>
                    <span className="text-slate-500 text-[10px]">{col.type.split(" ")[0]}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
