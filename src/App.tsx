/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { SidebarNav, HeaderBar, ActiveTab } from "./components/NavigationHeader";
import { SystemLifecycleEngine } from "./components/Lifecycle/SystemLifecycleEngine";
import { DocumentIngestionEngine } from "./components/Ingestion/DocumentIngestionEngine";
import { SpatialAtlas } from "./components/Atlas/SpatialAtlas";
import { FiduciaRiskEngine } from "./components/Credit/FiduciaRiskEngine";
import { AuthorityAuditor } from "./components/AuthorityAudit/AuthorityAuditor";
import { ArchiveProvenanceLedger } from "./components/Archive/ArchiveProvenanceLedger";
import { SuccessionPlanner } from "./components/Succession/SuccessionPlanner";
import { CryptoMintWorkflow } from "./components/Minting/CryptoMintWorkflow";
import { SchemaVisualizer } from "./components/Schema/SchemaVisualizer";
import { PrecedentsLibrary } from "./components/Precedents/PrecedentsLibrary";
import { INITIAL_LEDGER_ENTRIES, INITIAL_ARCHIVAL_DELEGATES } from "./data/initialLedgerData";
import { INITIAL_SYSTEM_ENTITIES } from "./utils/authorityFormula";
import { ProvenanceLedgerEntry, SystemLifecycleEntity, ArchivalDelegate } from "./types";

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("lifecycle");
  const [ledgerEntries, setLedgerEntries] = useState<ProvenanceLedgerEntry[]>(INITIAL_LEDGER_ENTRIES);
  const [entities, setEntities] = useState<SystemLifecycleEntity[]>(INITIAL_SYSTEM_ENTITIES);
  const [delegates, setDelegates] = useState<ArchivalDelegate[]>(INITIAL_ARCHIVAL_DELEGATES);
  const [activeDelegateRole, setActiveDelegateRole] = useState<string>("Archivist in Chief");
  const [hasAiKey, setHasAiKey] = useState<boolean>(false);
  const [isOpenMobile, setIsOpenMobile] = useState<boolean>(false);

  // Check health endpoint for backend & Gemini availability
  useEffect(() => {
    fetch("/api/health")
      .then((res) => res.json())
      .then((data) => {
        if (data.hasGeminiKey) {
          setHasAiKey(true);
        }
      })
      .catch(() => {
        // Dev client mode
      });
  }, []);

  const handleAddLedgerEntry = (newEntry: ProvenanceLedgerEntry) => {
    setLedgerEntries((prev) => [newEntry, ...prev]);
  };

  const handleUpdateLedgerEntry = (updated: ProvenanceLedgerEntry) => {
    setLedgerEntries((prev) => prev.map((entry) => (entry.id === updated.id ? updated : entry)));
  };

  const handleUpdateEntity = (updated: SystemLifecycleEntity) => {
    setEntities((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
  };

  const handleAddEntity = (newEntity: SystemLifecycleEntity) => {
    setEntities((prev) => [newEntity, ...prev]);
  };

  const handleAddDelegate = (newDelegate: ArchivalDelegate) => {
    setDelegates((prev) => [...prev, newDelegate]);
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans text-slate-900 overflow-hidden select-none">
      {/* Conservative Professional Sidebar */}
      <SidebarNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        ledgerCount={ledgerEntries.length}
        hasAiKey={hasAiKey}
        isOpenMobile={isOpenMobile}
        setIsOpenMobile={setIsOpenMobile}
      />

      {/* Main Execution Workspace */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <HeaderBar activeTab={activeTab} onOpenMobile={() => setIsOpenMobile(true)} />

        {/* Scrollable Workstation Canvas */}
        <main className="flex-1 overflow-y-auto bg-slate-50/70 p-4 sm:p-6 lg:p-8">
          {activeTab === "lifecycle" && (
            <SystemLifecycleEngine
              entities={entities}
              onUpdateEntity={handleUpdateEntity}
              onAddEntity={handleAddEntity}
              activeDelegateRole={activeDelegateRole}
              onCommitLedgerEntry={handleAddLedgerEntry}
              onNavigateTab={(tab) => setActiveTab(tab as ActiveTab)}
            />
          )}
          {activeTab === "ingest" && (
            <DocumentIngestionEngine onCommitLedgerEntry={handleAddLedgerEntry} />
          )}
          {activeTab === "atlas" && <SpatialAtlas />}
          {activeTab === "credit" && <FiduciaRiskEngine onCommitToLedger={handleAddLedgerEntry} />}
          {activeTab === "ledger" && (
            <ArchiveProvenanceLedger
              entries={ledgerEntries}
              onAddEntry={handleAddLedgerEntry}
              onUpdateEntry={handleUpdateLedgerEntry}
              entities={entities}
              onUpdateEntity={handleUpdateEntity}
              onAddEntity={handleAddEntity}
              activeDelegateRole={activeDelegateRole}
              onSelectDelegateRole={setActiveDelegateRole}
              delegates={delegates}
              onAddDelegate={handleAddDelegate}
            />
          )}
          {activeTab === "audit" && <AuthorityAuditor />}
          {activeTab === "succession" && <SuccessionPlanner />}
          {activeTab === "mint" && <CryptoMintWorkflow />}
          {activeTab === "precedents" && <PrecedentsLibrary />}
          {activeTab === "schema" && <SchemaVisualizer />}
        </main>
      </div>
    </div>
  );
}
