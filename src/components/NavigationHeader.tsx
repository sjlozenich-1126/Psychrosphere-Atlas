import React from "react";
import {
  SlidersHorizontal,
  UploadCloud,
  Layers,
  ShieldCheck,
  FileText,
  GitBranch,
  Database,
  Coins,
  Scale,
  BookOpen,
  Menu,
  X,
  Lock,
} from "lucide-react";

export type ActiveTab =
  | "lifecycle"
  | "ingest"
  | "atlas"
  | "credit"
  | "ledger"
  | "audit"
  | "succession"
  | "mint"
  | "precedents"
  | "schema";

interface SidebarNavProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  ledgerCount: number;
  hasAiKey: boolean;
  isOpenMobile: boolean;
  setIsOpenMobile: (open: boolean) => void;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  activeTab,
  setActiveTab,
  ledgerCount,
  hasAiKey,
  isOpenMobile,
  setIsOpenMobile,
}) => {
  const operationsNav: { id: ActiveTab; label: string; icon: React.ReactNode; badge?: string }[] = [
    {
      id: "lifecycle",
      label: "System Lifecycle Engine",
      icon: <SlidersHorizontal className="w-4 h-4 text-slate-400" />,
    },
    {
      id: "ingest",
      label: "Doc Ingest & Valuation",
      icon: <UploadCloud className="w-4 h-4 text-slate-400" />,
    },
    {
      id: "atlas",
      label: "Spatial Authority Atlas",
      icon: <Layers className="w-4 h-4 text-slate-400" />,
    },
    {
      id: "ledger",
      label: "Archive & 6 Vaults Ledger",
      icon: <FileText className="w-4 h-4 text-slate-400" />,
      badge: `${ledgerCount}`,
    },
  ];

  const intelligenceNav: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    {
      id: "credit",
      label: "Fiducia Credit & Risk",
      icon: <ShieldCheck className="w-4 h-4 text-slate-400" />,
    },
    {
      id: "audit",
      label: "Authority & Ultra Vires",
      icon: <Scale className="w-4 h-4 text-slate-400" />,
    },
    {
      id: "succession",
      label: "Succession & Heir Standing",
      icon: <GitBranch className="w-4 h-4 text-slate-400" />,
    },
    {
      id: "mint",
      label: "Issuance & Mint Pipeline",
      icon: <Coins className="w-4 h-4 text-slate-400" />,
    },
    {
      id: "precedents",
      label: "Precedents & History",
      icon: <BookOpen className="w-4 h-4 text-slate-400" />,
    },
    {
      id: "schema",
      label: "Unified Relational Schema",
      icon: <Database className="w-4 h-4 text-slate-400" />,
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setIsOpenMobile(false)}
        />
      )}

      <aside
        className={`w-64 bg-slate-900 flex flex-col border-r border-slate-800 flex-shrink-0 z-50 fixed inset-y-0 left-0 transform transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${
          isOpenMobile ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Top Brand Logo */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-7 h-7 bg-slate-100 rounded-sm flex items-center justify-center font-bold text-slate-900 shadow-sm text-xs font-mono tracking-tight">
              FC
            </div>
            <div>
              <span className="text-white font-semibold tracking-tight uppercase text-xs block">
                Fiducia Centrale
              </span>
              <span className="text-[10px] text-slate-400 font-mono">Psychrosphere Engine</span>
            </div>
          </div>
          <button
            onClick={() => setIsOpenMobile(false)}
            className="lg:hidden text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav className="flex-1 py-4 overflow-y-auto space-y-5">
          {/* Operations & Ingestion Group */}
          <div>
            <div className="px-5 mb-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              Operations & Ingestion
            </div>
            <div className="space-y-0.5">
              {operationsNav.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setIsOpenMobile(false);
                    }}
                    className={`w-full flex items-center justify-between px-5 py-2 text-xs transition-all cursor-pointer ${
                      isActive
                        ? "bg-slate-800 text-white border-l-2 border-slate-300 font-semibold"
                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border-l-2 border-transparent"
                    }`}
                  >
                    <div className="flex items-center space-x-2.5 truncate">
                      <span className="flex-shrink-0">{item.icon}</span>
                      <span className="truncate">{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="text-[9px] px-1.5 py-0.2 bg-slate-800 text-slate-300 border border-slate-700 rounded font-mono">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Intelligence & Governance Group */}
          <div>
            <div className="px-5 mb-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              Governance & Risk
            </div>
            <div className="space-y-0.5">
              {intelligenceNav.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setIsOpenMobile(false);
                    }}
                    className={`w-full flex items-center px-5 py-2 text-xs transition-all cursor-pointer ${
                      isActive
                        ? "bg-slate-800 text-white border-l-2 border-slate-300 font-semibold"
                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border-l-2 border-transparent"
                    }`}
                  >
                    <div className="flex items-center space-x-2.5 truncate">
                      <span className="flex-shrink-0">{item.icon}</span>
                      <span className="truncate">{item.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Verification Status Footer */}
        <div className="p-4 bg-slate-950/60 border-t border-slate-800 space-y-1.5">
          <div className="text-[10px] text-slate-400 uppercase tracking-tight font-semibold flex items-center justify-between">
            <span>Standing Checkpoint</span>
            <span className="text-[9px] px-1.5 py-0.5 bg-slate-800 text-slate-300 border border-slate-700 rounded font-mono">
              Level 8 Active
            </span>
          </div>
          <div className="flex items-center text-slate-300 text-xs font-mono">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mr-2"></span>
            Node: FC-Alpha Valid
          </div>
          <div className="text-[10px] text-slate-500 font-mono">
            {hasAiKey ? "Coprocessor Online" : "Rule Engine Standalone"}
          </div>
        </div>
      </aside>
    </>
  );
};

interface HeaderBarProps {
  activeTab: ActiveTab;
  onOpenMobile: () => void;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({ activeTab, onOpenMobile }) => {
  const titles: Record<ActiveTab, { main: string; node: string }> = {
    lifecycle: { main: "System Authority Lifecycle Engine", node: "Actions & State Decision" },
    ingest: { main: "Document Ingestion & Value Engine", node: "Stratum Placement" },
    atlas: { main: "Authority & Provenance Spatial Atlas", node: "Multi-Axis Matrix" },
    credit: { main: "Multi-Factor Credit & Risk Engine", node: "Underwriting Matrix" },
    audit: { main: "Authority & Ultra Vires Audit", node: "Loper Bright De Novo" },
    ledger: { main: "Append-Only Provenance Ledger", node: "6 Core Vaults" },
    succession: { main: "Succession Logic & Stemma Disambiguation", node: "Heir Protection L8" },
    mint: { main: "Crypto Minting & Issuance Pipeline", node: "Design Lane" },
    schema: { main: "Unified Relational Data Schema", node: "PostgreSQL DDL" },
    precedents: { main: "Historical Precedents & Legal Weight Database", node: "4000+ Year Archive" },
  };

  const current = titles[activeTab] || { main: "Fiducia Centrale Engine", node: "Node 882-Alpha" };

  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 z-30 sticky top-0">
      <div className="flex items-center space-x-3">
        <button
          onClick={onOpenMobile}
          className="lg:hidden p-1.5 text-slate-600 hover:text-slate-900 rounded-md hover:bg-slate-100 cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-sm sm:text-base font-bold text-slate-800">
            {current.main}
            <span className="font-normal text-slate-500 ml-2 text-xs">
              / {current.node}
            </span>
          </h1>
        </div>
      </div>

      <div className="flex items-center space-x-3 text-xs font-mono">
        <div className="hidden sm:block px-2.5 py-1 bg-slate-100 rounded text-slate-600 border border-slate-200">
          NODE: FC-882
        </div>
        <div className="px-2.5 py-1 bg-slate-900 text-white rounded font-medium">
          VERIFIED
        </div>
      </div>
    </header>
  );
};
