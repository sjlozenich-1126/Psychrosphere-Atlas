import React, { useState, useRef, useEffect } from "react";
import {
  LEVELS,
  SYSTEMS,
  HISTORY_EVENTS,
  BRANCHES,
  STRATA,
  GENOMIC_HORIZONS,
  ARCH_ALIGNMENTS,
  Y_REC_METADATA,
} from "../../data/authorityData";
import {
  Layers,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Info,
  X,
  ChevronRight,
  Shield,
  FileCheck2,
  GitBranch,
  Dna,
  Scale,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  Workflow,
} from "lucide-react";

export const SpatialAtlas: React.FC = () => {
  const [viewMode, setViewMode] = useState<"matrix" | "trace">("matrix");
  const [selectedTracePath, setSelectedTracePath] = useState<number>(0);

  const [layers, setLayers] = useState({
    levels: true,
    systems: true,
    history: true,
    branches: true,
    strata: true,
    genomic: true,
  });

  const [activeBranches, setActiveBranches] = useState<Record<string, boolean>>({
    fed: true,
    federal: true,
    state: true,
    univ: true,
    deep: true,
  });

  const [selectedItem, setSelectedItem] = useState<{
    type: "level" | "system" | "history" | "branch" | "stratum" | "genomic" | "arch" | "relation" | "workbench" | "yrec" | "auditpath";
    data?: any;
    title?: string;
  } | null>(null);

  const [transform, setTransform] = useState({ x: 0, y: 0, k: 1 });
  const [dimensions, setDimensions] = useState({ width: 1000, height: 700 });
  const containerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  // Update canvas dimensions on mount and resize
  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth || 1000,
          height: containerRef.current.clientHeight || 700,
        });
      }
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, [viewMode]);

  const PAD = { l: 90, r: 60, t: 60, b: 80 };
  const px = (nx: number) => PAD.l + nx * (dimensions.width - PAD.l - PAD.r);
  const py = (ny: number) => PAD.t + ny * (dimensions.height - PAD.t - PAD.b);
  const levelY = (id: number) => {
    const L = LEVELS.find((l) => l.id === id);
    return py(L ? L.y : 0.5);
  };

  // Pan & Zoom handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    isDraggingRef.current = true;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      tx: transform.x,
      ty: transform.y,
    };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setTransform((prev) => ({
      ...prev,
      x: dragStartRef.current.tx + dx,
      y: dragStartRef.current.ty + dy,
    }));
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.15 : 0.88;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    setTransform((prev) => {
      const newK = Math.min(3.5, Math.max(0.4, prev.k * factor));
      return {
        x: mx - (mx - prev.x) * (newK / prev.k),
        y: my - (my - prev.y) * (newK / prev.k),
        k: newK,
      };
    });
  };

  const zoomIn = () => setTransform((prev) => ({ ...prev, k: Math.min(3.5, prev.k * 1.2) }));
  const zoomOut = () => setTransform((prev) => ({ ...prev, k: Math.max(0.4, prev.k * 0.8) }));
  const resetView = () => setTransform({ x: 0, y: 0, k: 1 });

  const tracePresets = [
    {
      name: "Fiducia Centrale Credit Issuance",
      constOrigin: "Art. IV, § 3, Clause 2 (Property / Standing)",
      statAuth: "Financial Stability Act (FSA) 2011 / Sovereign Trust Deed",
      agencyExec: "Fiducia Centrale Institutional Credit Facility (S06 Registered)",
      standing: "Legitimate · Verified",
      checks: [
        { label: "Confirm Seal & S01 Origin", checked: true },
        { label: "Verify Signatory Power (3-of-5 Multi-Sig)", checked: true },
        { label: "Validate Statutory Chain & Parent Grant", checked: true },
        { label: "Precedent Database Check (Loper Bright)", checked: true },
      ],
    },
    {
      name: "Federal Reserve Board Monetary Regulation",
      constOrigin: "Art. I, § 8, Clause 5 (Coin Money & Fix Standard)",
      statAuth: "Federal Reserve Act of 1913 (12 U.S.C. § 221 et seq.)",
      agencyExec: "Board of Governors Regulation D / Reserve Ratio Orders",
      standing: "Legitimate (Statutory Grant)",
      checks: [
        { label: "Confirm Congressional Enabling Enactment", checked: true },
        { label: "Check Non-Delegation Doctrine Ceiling", checked: true },
        { label: "Audit Toolkit Gap (1913 Charter vs. QE Tools)", checked: true },
        { label: "Verify Emergency Lending Section 13(3)", checked: true },
      ],
    },
    {
      name: "Arbitrary Administrative Portal Freeze (Defect Test)",
      constOrigin: "Due Process Clause (5th Amendment Violation)",
      statAuth: "No Enabling Parent Statute (APA § 706 Defect)",
      agencyExec: "Unilateral Administrative Dashboard Lockout",
      standing: "Ultra Vires · Void ab Initio",
      checks: [
        { label: "Confirm Specific Statutory Grant", checked: false },
        { label: "Verify Notice & Opportunity for Hearing", checked: false },
        { label: "Audit Arbitrary & Capricious Review Standard", checked: false },
        { label: "Test Sovereign Immunity vs Officer Ex Parte Young", checked: true },
      ],
    },
  ];

  const currentTrace = tracePresets[selectedTracePath];

  return (
    <div className="space-y-4">
      {/* Top View Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">
            Spatial Authority Atlas & Power Origin Engine
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Interactive multi-axis mapping linking ground axioms (L1) to concrete acts (L5) and 8 legal weight strata.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setViewMode("matrix")}
            className={`px-3 py-1.5 rounded text-xs font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer ${
              viewMode === "matrix"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Spatial Matrix Map</span>
          </button>
          <button
            onClick={() => setViewMode("trace")}
            className={`px-3 py-1.5 rounded text-xs font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer ${
              viewMode === "trace"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200"
            }`}
          >
            <Workflow className="w-3.5 h-3.5" />
            <span>Live Power Origin Trace</span>
          </button>
        </div>
      </div>

      {viewMode === "trace" ? (
        /* LIVE POWER ORIGIN TRACE (Matching Professional Polish Design HTML) */
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 lg:col-span-8 flex flex-col space-y-6">
            <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm flex flex-col">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">
                    Live Power Origin Trace
                  </h2>
                  <div className="text-sm font-bold text-slate-800 mt-1">{currentTrace.name}</div>
                </div>
                <span className="text-[10px] bg-amber-50 text-amber-700 px-2.5 py-1 border border-amber-200 rounded font-semibold">
                  Verification Active
                </span>
              </div>

              {/* Path Switcher */}
              <div className="flex space-x-2 mb-8 overflow-x-auto pb-1">
                {tracePresets.map((t, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedTracePath(idx)}
                    className={`px-3 py-1.5 rounded text-xs font-medium whitespace-nowrap transition-colors ${
                      selectedTracePath === idx
                        ? "bg-slate-900 text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {t.name.split(" ")[0]} {t.name.split(" ")[1]}
                  </button>
                ))}
              </div>

              {/* Vertical Trace Stack (From Professional Polish HTML) */}
              <div className="py-6 flex flex-col justify-center items-center">
                <div className="w-full max-w-lg relative">
                  <div className="absolute left-1/2 h-full w-px bg-slate-200 -translate-x-1/2 z-0"></div>
                  <div className="space-y-8 relative z-10">
                    {/* Level 1: Constitutional Origin */}
                    <div className="flex items-center justify-center">
                      <div className="bg-slate-900 text-white p-4 rounded border-2 border-slate-800 text-center w-72 shadow-lg">
                        <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
                          Constitutional Origin (Stratum S02)
                        </div>
                        <div className="text-sm font-serif italic mt-1">{currentTrace.constOrigin}</div>
                      </div>
                    </div>

                    {/* Level 2: Statutory Authority */}
                    <div className="flex items-center justify-center">
                      <div className="bg-white text-slate-900 p-4 rounded border border-slate-300 text-center w-72 shadow-md">
                        <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                          Statutory Authority (Stratum S03)
                        </div>
                        <div className="text-sm font-semibold mt-1">{currentTrace.statAuth}</div>
                      </div>
                    </div>

                    {/* Level 3: Agency Execution */}
                    <div className="flex items-center justify-center">
                      <div className="bg-amber-50 text-slate-900 p-4 rounded border border-amber-300 text-center w-72 shadow-md ring-2 ring-amber-500/20">
                        <div className="text-[10px] text-amber-600 uppercase font-bold tracking-wider">
                          Agency Execution (Stratum S04)
                        </div>
                        <div className="text-sm font-bold mt-1">{currentTrace.agencyExec}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Verification Checklist */}
          <div className="col-span-12 lg:col-span-4 flex flex-col space-y-6">
            <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="text-xs font-bold uppercase tracking-widest text-slate-500">
                  Verification Checklist
                </h2>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                    currentTrace.standing.includes("Ultra Vires")
                      ? "bg-rose-50 text-rose-700 border border-rose-200"
                      : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                  }`}
                >
                  {currentTrace.standing}
                </span>
              </div>

              <div className="space-y-3">
                {currentTrace.checks.map((chk, idx) => (
                  <label key={idx} className="flex items-start text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      defaultChecked={chk.checked}
                      className="mt-0.5 mr-2.5 rounded text-amber-500"
                    />
                    <span className={chk.checked ? "text-slate-800 font-medium" : "text-slate-500 line-through"}>
                      {chk.label}
                    </span>
                  </label>
                ))}
              </div>

              <div className="p-3 bg-slate-50 rounded border border-slate-200 text-[11px] text-slate-600 leading-relaxed">
                <strong>Legal Doctrine:</strong> Under <em>Loper Bright</em> (2024), administrative acts (S04)
                must independently demonstrate constitutional and statutory parentage. Lack of express delegation
                renders the execution <em>void ab initio</em>.
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* FULL SPATIAL ATLAS MATRIX (Deep Interactive Engine) */
        <div className="flex flex-col lg:flex-row h-[700px] bg-slate-900 rounded-lg border border-slate-800 text-slate-100 overflow-hidden relative shadow-lg">
          {/* Sidebar Controls */}
          <aside className="w-full lg:w-72 bg-slate-900 border-r border-slate-800 flex flex-col h-auto lg:h-full z-20 overflow-y-auto">
            <div className="p-4 border-b border-slate-800 bg-slate-900/90 sticky top-0 backdrop-blur z-10">
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">
                Matrix Layers (Stackable)
              </h2>
            </div>

            <div className="p-3 space-y-1.5">
              {[
                { id: "levels", label: "1 · Operational Levels (L1-L5)", desc: "Ground axioms to concrete acts" },
                { id: "systems", label: "2 · Systems of Power", desc: "Scientific, legal, financial, labor grids" },
                { id: "history", label: "3 · Historical Lineage", desc: "Ur-Nammu to Loper Bright 2024" },
                { id: "branches", label: "4 · Authority Branches", desc: "Fed, Federal, State, Univ, Deep Chain" },
                { id: "strata", label: "5 · Eight-Strata Framework", desc: "S01 Inherent Identity to S08 Procedure" },
                { id: "genomic", label: "6 · Genomic & Archaeological", desc: "U5b, J2b/R1b, House of Green alignments" },
              ].map((l) => (
                <button
                  key={l.id}
                  onClick={() => setLayers((prev) => ({ ...prev, [l.id]: !prev[l.id as keyof typeof layers] }))}
                  className={`w-full text-left p-2.5 rounded border text-xs transition-all ${
                    layers[l.id as keyof typeof layers]
                      ? "bg-slate-800 border-amber-500/70 text-amber-200"
                      : "bg-slate-900/60 border-slate-800 text-slate-400 hover:bg-slate-800/40"
                  }`}
                >
                  <div className="font-semibold flex items-center justify-between">
                    <span>{l.label}</span>
                    <span
                      className={`w-2 h-2 rounded-full ${
                        layers[l.id as keyof typeof layers] ? "bg-amber-400" : "bg-slate-600"
                      }`}
                    />
                  </div>
                </button>
              ))}

              <div className="pt-3 border-t border-slate-800">
                <button
                  onClick={() => setSelectedItem({ type: "yrec", title: "Y-Chromosome Reconciliation (Y-REC)" })}
                  className="w-full p-2.5 bg-amber-950/40 hover:bg-amber-900/50 border border-amber-800/60 rounded text-left text-xs font-semibold text-amber-300 flex items-center justify-between"
                >
                  <span>Y-REC Discrepancy Status</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </aside>

          {/* Main SVG Canvas */}
          <div
            ref={containerRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onWheel={handleWheel}
            className="flex-1 relative bg-slate-950 overflow-hidden cursor-grab active:cursor-grabbing select-none"
          >
            <svg className="w-full h-full block">
              <g transform={`translate(${transform.x}, ${transform.y}) scale(${transform.k})`}>
                <defs>
                  <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" strokeWidth="0.5" opacity="0.4" />
                  </pattern>
                </defs>
                <rect x="0" y="0" width={dimensions.width * 2} height={dimensions.height * 2} fill="url(#grid)" />

                {/* Axes */}
                <line x1={PAD.l} y1={PAD.t - 20} x2={PAD.l} y2={dimensions.height - PAD.b + 10} stroke="#334155" strokeWidth="2" />
                <line x1={PAD.l - 10} y1={dimensions.height - PAD.b} x2={dimensions.width - PAD.r + 10} y2={dimensions.height - PAD.b} stroke="#334155" strokeWidth="2" />

                {/* LAYER 1: Five Operational Levels */}
                {layers.levels &&
                  LEVELS.map((L) => {
                    const y = py(L.y);
                    const nx = px(0.04);
                    return (
                      <g key={L.id} className="cursor-pointer" onClick={() => setSelectedItem({ type: "level", data: L })}>
                        <line x1={PAD.l} y1={y} x2={dimensions.width - PAD.r} y2={y} stroke={L.color} strokeWidth="1" opacity="0.2" strokeDasharray="4 4" />
                        <rect x={nx - 10} y={y - 22} width={180} height={44} rx={6} fill="#0f172a" stroke={L.color} strokeWidth="1.5" className="hover:stroke-white transition-all shadow" />
                        <text x={nx + 6} y={y - 2} fill={L.color} fontSize="12" fontWeight="bold">
                          {L.short} · {L.op}
                        </text>
                        <text x={nx + 6} y={y + 14} fill="#94a3b8" fontSize="9">
                          {L.name}
                        </text>
                      </g>
                    );
                  })}

                {/* LAYER 2: Systems of Power Nodes */}
                {layers.systems &&
                  SYSTEMS.map((s) => {
                    const L = LEVELS.find((l) => l.id === s.level)!;
                    const x = px(s.x);
                    const y = levelY(s.level);
                    return (
                      <g key={s.id} className="cursor-pointer group" onClick={() => setSelectedItem({ type: "system", data: s, title: s.name })}>
                        <rect x={x - 55} y={y - 14} width={110} height={28} rx={4} fill="#1e293b" stroke={L.color} strokeWidth="1.2" className="group-hover:fill-slate-800 group-hover:stroke-white transition-all" />
                        <text x={x} y={y + 4} textAnchor="middle" fill="#e2e8f0" fontSize="9" fontWeight="500">
                          {s.name.length > 15 ? s.name.slice(0, 14) + "…" : s.name}
                        </text>
                      </g>
                    );
                  })}

                {/* LAYER 5: Eight-Strata Right Rail */}
                {layers.strata && (
                  <g>
                    <line x1={px(0.77)} y1={py(0.04)} x2={px(0.77)} y2={py(0.94)} stroke="#c084fc" strokeWidth="1.2" opacity="0.3" strokeDasharray="3 4" />
                    <text x={px(0.77) + 8} y={py(0.03)} fill="#c084fc" fontSize="9" fontWeight="bold">
                      EIGHT-STRATA JURISDICTIONAL RAIL
                    </text>
                    {STRATA.map((s) => {
                      const x = px(s.x);
                      const y = py(s.y);
                      return (
                        <g key={s.id} className="cursor-pointer group" onClick={() => setSelectedItem({ type: "stratum", data: s, title: `Stratum ${s.n}: ${s.name}` })}>
                          <rect x={x - 75} y={y - 16} width={150} height={32} rx={4} fill="#0b0714" stroke={s.color} strokeWidth="1.5" className="group-hover:stroke-white transition-all shadow" />
                          <text x={x - 68} y={y - 1} fill={s.color} fontSize="10" fontWeight="bold">
                            S{s.n}
                          </text>
                          <text x={x - 44} y={y - 1} fill="#e2e8f0" fontSize="9" fontWeight="500">
                            {s.name.length > 18 ? s.name.slice(0, 16) + "…" : s.name}
                          </text>
                          <text x={x - 68} y={y + 11} fill="#94a3b8" fontSize="7.5">
                            {s.weight}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                )}
              </g>
            </svg>

            {/* Floating Zoom Buttons */}
            <div className="absolute bottom-3 right-3 flex items-center space-x-1 bg-slate-900/90 p-1.5 rounded border border-slate-800 shadow-md">
              <button onClick={zoomIn} className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200">
                <ZoomIn className="w-4 h-4" />
              </button>
              <button onClick={zoomOut} className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200">
                <ZoomOut className="w-4 h-4" />
              </button>
              <button onClick={resetView} className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200">
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Slide-out Inspector */}
          {selectedItem && (
            <aside className="w-80 bg-slate-900 border-l border-slate-800 p-4 overflow-y-auto flex flex-col z-30 shadow-2xl absolute right-0 top-0 bottom-0">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <h3 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                  <Info className="w-3.5 h-3.5 text-amber-400" />
                  {selectedItem.title || "Inspector"}
                </h3>
                <button onClick={() => setSelectedItem(null)} className="text-slate-400 hover:text-white text-xs">
                  ✕
                </button>
              </div>

              <div className="mt-3 text-xs text-slate-300 space-y-3">
                {selectedItem.type === "yrec" && (
                  <div className="p-3 bg-amber-950/60 border border-amber-800 rounded">
                    <span className="font-bold text-amber-300 block mb-1">Y-REC Protocol</span>
                    <p className="text-amber-100 text-xs">{Y_REC_METADATA.criticalRule}</p>
                  </div>
                )}
                {selectedItem.type === "level" && (
                  <div className="p-3 bg-slate-800 rounded border border-slate-700">
                    <span className="font-bold text-amber-400 block mb-1">{selectedItem.data.name}</span>
                    <p className="text-slate-300">{selectedItem.data.func}</p>
                  </div>
                )}
                {selectedItem.type === "stratum" && (
                  <div className="p-3 bg-slate-800 rounded border border-slate-700">
                    <span className="font-bold text-purple-400 block mb-1">Stratum {selectedItem.data.n}</span>
                    <p className="text-slate-300">{selectedItem.data.def}</p>
                  </div>
                )}
              </div>
            </aside>
          )}
        </div>
      )}
    </div>
  );
};
