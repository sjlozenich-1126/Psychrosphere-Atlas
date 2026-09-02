import React, { useState, useRef, useEffect } from "react";
import { SystemActionVerb } from "../../types";
import { processLoadedFile, ExtractedDocumentData } from "../../utils/documentReader";
import {
  Upload,
  FileText,
  CheckCircle,
  AlertTriangle,
  X,
  FileCheck2,
  Copy,
  Check,
  Eye,
  Hash,
  Clock,
  ShieldCheck,
  Edit3,
} from "lucide-react";

interface SectionDocUploaderProps {
  sectionVerb: SystemActionVerb;
  label?: string;
  description?: string;
  onDocumentLoaded: (extracted: ExtractedDocumentData) => void;
  onDocumentRenamed?: (newName: string) => void;
  activeDoc?: ExtractedDocumentData | null;
  onClearDoc?: () => void;
  compact?: boolean;
}

export const SectionDocUploader: React.FC<SectionDocUploaderProps> = ({
  sectionVerb,
  label,
  description,
  onDocumentLoaded,
  onDocumentRenamed,
  activeDoc,
  onClearDoc,
  compact = false,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [readError, setReadError] = useState<string | null>(null);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [copiedHash, setCopiedHash] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync editedName whenever activeDoc changes and user is not actively editing
  useEffect(() => {
    if (activeDoc && !isEditingName) {
      setEditedName(activeDoc.extractedMetadata.title || activeDoc.fileName);
    }
  }, [activeDoc, isEditingName]);

  const defaultLabels: Record<SystemActionVerb, { title: string; desc: string }> = {
    Classify: {
      title: "Upload Document to Classify Stratum, Level & Vault",
      desc: "Upload charter, decree, statute or treaty to calculate mathematical placement, strata weights, and core vault destination.",
    },
    Categorize: {
      title: "Upload Document to Categorize Branch & Domain",
      desc: "Upload legal instrument or agency record to detect institutional branch, operational domain, and target category.",
    },
    "Appoint / Determine": {
      title: "Upload Commission / Appointment Document",
      desc: "Upload letters patent, commission, deed of appointment, or charter to extract authorized appointee, title, and fiduciary standing.",
    },
    "Approve / Deny": {
      title: "Upload Document for Statutory Audit & Determination",
      desc: "Upload statutory grant, executive regulation, or decree to audit parent statutory authority under Loper Bright and render determination.",
    },
    Balance: {
      title: "Upload Document for Constitutional Balancing",
      desc: "Upload covenant, treaty, or decree to balance against constitutional constraints (S01/S02 bedrock) and zero-sum hierarchy rules.",
    },
    Issue: {
      title: "Upload Instrument Draft for Issuance",
      desc: "Upload charter grant, letters patent, or mandate draft to verify multi-sig keyholder sign-off and anchor cryptographic SHA-256 seal.",
    },
    Revoke: {
      title: "Upload Challenged Decree / Audit Report to Revoke",
      desc: "Upload ultra vires rule, expired credential, or contested act to review and execute immediate voiding ab initio.",
    },
    Reorganize: {
      title: "Upload Succession Charter / Trust Indenture",
      desc: "Upload succession plan, trust indenture, or governance amendment to restructure authority trees and heir protection protocols.",
    },
    Create: {
      title: "Upload Document to Auto-Populate Entity Form",
      desc: "Upload any authority document (.pdf, .docx, .txt, .json, image) to automatically extract metadata and fill all creation fields.",
    },
  };

  const headerTitle = label || defaultLabels[sectionVerb]?.title || `Upload Document for ${sectionVerb}`;
  const headerDesc = description || defaultLabels[sectionVerb]?.desc || `Upload document to extract and apply data for ${sectionVerb}.`;

  const handleProcessFile = async (file: File) => {
    setIsReading(true);
    setReadError(null);
    try {
      const extracted = await processLoadedFile(file);
      onDocumentLoaded(extracted);
    } catch (err: any) {
      console.error("Section document parsing error:", err);
      setReadError(err.message || "Failed to parse document. Please check the file format.");
    } finally {
      setIsReading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleProcessFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleProcessFile(file);
  };

  const handleCopyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  const handleSaveCustomName = () => {
    if (!activeDoc) return;
    const trimmed = editedName.trim() || activeDoc.fileName;
    const updatedDoc: ExtractedDocumentData = {
      ...activeDoc,
      fileName: trimmed,
      extractedMetadata: {
        ...activeDoc.extractedMetadata,
        title: trimmed,
      },
    };
    onDocumentLoaded(updatedDoc);
    onDocumentRenamed?.(trimmed);
    setIsEditingName(false);
  };

  const handleApplyNamePreset = (presetName: string) => {
    setEditedName(presetName);
  };

  return (
    <div className="space-y-2">
      {/* Hidden File Input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept=".pdf,.docx,.txt,.md,.json,.csv,.xml,.rtf,.png,.jpg,.jpeg"
      />

      {/* Upload Box / Drag & Drop Area */}
      {!activeDoc ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-lg p-3 sm:p-4 text-center cursor-pointer transition-all ${
            isDragging
              ? "border-slate-900 bg-slate-100 scale-[1.005]"
              : "border-slate-200 hover:border-slate-400 bg-slate-50/70 hover:bg-slate-50"
          }`}
        >
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white shadow-xs border border-slate-200 flex items-center justify-center text-slate-700 shrink-0">
              {isReading ? (
                <div className="w-4 h-4 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
              ) : (
                <Upload className="w-4 h-4 text-slate-700" />
              )}
            </div>

            <div className="text-left flex-1 min-w-0">
              <div className="flex items-center space-x-2">
                <span className="text-xs font-bold text-slate-900 truncate">{headerTitle}</span>
                <span className="text-[10px] bg-slate-200 text-slate-700 font-semibold px-1.5 py-0.5 rounded shrink-0">
                  Drag & Drop or Click
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-snug line-clamp-2">
                {headerDesc}
              </p>
              <span className="text-[10px] text-slate-400 font-mono mt-1 block">
                Supports PDF, DOCX, TXT, MD, JSON, CSV, XML, RTF, Scanned Images (SHA-256 Verified)
              </span>
            </div>
          </div>
        </div>
      ) : (
        /* Active Document Display Card with Naming Control */
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-2.5 shadow-xs">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start space-x-2.5 min-w-0 flex-1">
              <div className="w-8 h-8 rounded bg-slate-900 text-white flex items-center justify-center shrink-0 mt-0.5">
                <FileCheck2 className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="min-w-0 flex-1">
                {/* Editable Document Name Area */}
                {isEditingName ? (
                  <div className="space-y-1.5 bg-white p-2 rounded border border-slate-300">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      Name / Title Ingested Document:
                    </label>
                    <div className="flex items-center space-x-1.5">
                      <input
                        type="text"
                        autoFocus
                        value={editedName}
                        onChange={(e) => setEditedName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleSaveCustomName();
                          if (e.key === "Escape") setIsEditingName(false);
                        }}
                        placeholder="e.g. Sovereign Indenture or Letters Patent"
                        className="flex-1 bg-slate-50 border border-slate-300 rounded px-2.5 py-1 text-xs text-slate-900 font-semibold focus:outline-hidden focus:border-slate-800"
                      />
                      <button
                        type="button"
                        onClick={handleSaveCustomName}
                        className="px-2.5 py-1 bg-slate-900 text-white rounded text-xs font-semibold hover:bg-slate-800 cursor-pointer flex items-center space-x-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Save</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsEditingName(false)}
                        className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer rounded"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {/* Quick Preset Names */}
                    <div className="flex items-center flex-wrap gap-1 pt-1">
                      <span className="text-[9px] text-slate-400">Quick Presets:</span>
                      {["Sovereign Charter", "Letters Patent", "Trust Indenture", "Statutory Injunction", "Deed of Commission"].map(
                        (preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => handleApplyNamePreset(preset)}
                            className="text-[10px] px-1.5 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded border border-slate-200 cursor-pointer transition-colors"
                          >
                            {preset}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center space-x-2 flex-wrap">
                      <span className="text-xs font-bold text-slate-900 truncate max-w-sm">
                        {activeDoc.extractedMetadata.title || activeDoc.fileName}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setEditedName(activeDoc.extractedMetadata.title || activeDoc.fileName);
                          setIsEditingName(true);
                        }}
                        title="Click to rename document"
                        className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded bg-white hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200 text-[10px] font-semibold cursor-pointer transition-colors"
                      >
                        <Edit3 className="w-3 h-3 text-slate-500" />
                        <span>Rename Document</span>
                      </button>
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 font-semibold px-1.5 py-0.2 rounded shrink-0">
                        Extracted & Analyzed
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-0.5">
                      <span>{(activeDoc.fileSize / 1024).toFixed(1)} KB</span>
                      {activeDoc.pageCount && <span>{activeDoc.pageCount} page(s)</span>}
                      {activeDoc.extractedMetadata.documentType && (
                        <span className="text-slate-700 font-medium truncate">
                          Type: {activeDoc.extractedMetadata.documentType}
                        </span>
                      )}
                      {activeDoc.extractedMetadata.subjectIdentity && (
                        <span className="text-slate-700 font-medium truncate">
                          Subject: {activeDoc.extractedMetadata.subjectIdentity}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center space-x-1 shrink-0">
              <button
                type="button"
                onClick={() => setShowPreviewModal(true)}
                title="View Extracted Text"
                className="p-1.5 bg-white hover:bg-slate-100 text-slate-700 rounded border border-slate-200 cursor-pointer text-[11px] flex items-center space-x-1"
              >
                <Eye className="w-3.5 h-3.5 text-slate-500" />
                <span className="hidden sm:inline">Inspect</span>
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Replace Document"
                className="p-1.5 bg-white hover:bg-slate-100 text-slate-700 rounded border border-slate-200 cursor-pointer text-[11px] flex items-center space-x-1"
              >
                <Upload className="w-3.5 h-3.5 text-slate-500" />
                <span className="hidden sm:inline">Replace</span>
              </button>
              {onClearDoc && (
                <button
                  type="button"
                  onClick={onClearDoc}
                  title="Clear Document"
                  className="p-1.5 bg-white hover:bg-red-50 text-slate-400 hover:text-red-600 rounded border border-slate-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* SHA-256 Digest Strip */}
          <div className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded border border-slate-200 text-[10px] font-mono text-slate-600">
            <div className="flex items-center space-x-1.5 truncate">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="font-semibold text-slate-700">SHA-256:</span>
              <span className="truncate">{activeDoc.sha256Hash}</span>
            </div>
            <button
              type="button"
              onClick={() => handleCopyHash(activeDoc.sha256Hash)}
              className="ml-2 text-slate-500 hover:text-slate-900 cursor-pointer flex items-center space-x-1 shrink-0"
            >
              {copiedHash ? (
                <>
                  <Check className="w-3 h-3 text-emerald-600" />
                  <span className="text-emerald-600">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Read Error Message */}
      {readError && (
        <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-red-500 shrink-0" />
            <span>{readError}</span>
          </div>
          <button onClick={() => setReadError(null)} className="text-red-500 hover:text-red-700">
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Document Text Preview Modal */}
      {showPreviewModal && activeDoc && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden border border-slate-200">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center space-x-2">
                <FileText className="w-4 h-4 text-slate-700" />
                <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Extracted Document Text & Metadata
                </h3>
              </div>
              <button
                onClick={() => setShowPreviewModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-3 text-xs flex-1">
              <div>
                <span className="font-bold text-slate-700 block mb-1">File Information</span>
                <div className="bg-slate-50 p-2.5 rounded border border-slate-200 space-y-1 font-mono text-[11px]">
                  <div><strong>Name:</strong> {activeDoc.fileName}</div>
                  <div><strong>Size:</strong> {activeDoc.fileSize} bytes</div>
                  <div><strong>SHA-256:</strong> {activeDoc.sha256Hash}</div>
                </div>
              </div>

              {Object.keys(activeDoc.extractedMetadata).length > 0 && (
                <div>
                  <span className="font-bold text-slate-700 block mb-1">Detected Structured Metadata</span>
                  <div className="bg-slate-50 p-2.5 rounded border border-slate-200 space-y-1 text-[11px]">
                    {activeDoc.extractedMetadata.title && (
                      <div><strong>Detected Title:</strong> {activeDoc.extractedMetadata.title}</div>
                    )}
                    {activeDoc.extractedMetadata.documentType && (
                      <div><strong>Type:</strong> {activeDoc.extractedMetadata.documentType}</div>
                    )}
                    {activeDoc.extractedMetadata.subjectIdentity && (
                      <div><strong>Subject Identity:</strong> {activeDoc.extractedMetadata.subjectIdentity}</div>
                    )}
                    {activeDoc.extractedMetadata.issuingAuthority && (
                      <div><strong>Issuing Authority:</strong> {activeDoc.extractedMetadata.issuingAuthority}</div>
                    )}
                    {activeDoc.extractedMetadata.citedStatuteOrCharter && (
                      <div><strong>Cited Statute / Charter:</strong> {activeDoc.extractedMetadata.citedStatuteOrCharter}</div>
                    )}
                    {activeDoc.extractedMetadata.datesFound && activeDoc.extractedMetadata.datesFound.length > 0 && (
                      <div><strong>Dates Found:</strong> {activeDoc.extractedMetadata.datesFound.join(", ")}</div>
                    )}
                  </div>
                </div>
              )}

              <div>
                <span className="font-bold text-slate-700 block mb-1">Raw Extracted Text ({activeDoc.rawText.length} chars)</span>
                <pre className="bg-slate-900 text-slate-100 p-3 rounded text-[11px] font-mono whitespace-pre-wrap max-h-72 overflow-y-auto border border-slate-800 leading-relaxed">
                  {activeDoc.rawText || "No raw text extracted."}
                </pre>
              </div>
            </div>

            <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setShowPreviewModal(false)}
                className="px-4 py-1.5 bg-slate-900 text-white rounded text-xs font-semibold cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
