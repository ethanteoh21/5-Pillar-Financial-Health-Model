import React, { useRef, useState } from "react";
import { UploadCloud, ChevronRight, AlertTriangle } from "lucide-react";

interface UploadPanelProps {
  onFileSelect: (files: FileList) => void;
  isExtractingPDF: boolean;
  uploadProgressMsg: string | null;
  pdfUploadError: string | null;
  uploadedFilesList: string[];
}

export function UploadPanel({
  onFileSelect,
  isExtractingPDF,
  uploadProgressMsg,
  pdfUploadError,
  uploadedFilesList
}: UploadPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragActive, setIsDragActive] = useState(false);

  const handleClick = () => {
    if (!isExtractingPDF) {
      fileInputRef.current?.click();
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    if (!isExtractingPDF) {
      setIsDragActive(true);
    }
  };

  const handleDragLeave = () => {
    setIsDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragActive(false);
    if (!isExtractingPDF && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFileSelect(e.dataTransfer.files);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files);
    }
  };

  return (
    <div id="upload-panel-container" className="bg-surface-card border border-border-subtle rounded-xl shadow-sm p-8 transition-all hover:shadow-md">
      {/* Top section: Two-column layout (60/40 split) */}
      <div className="grid grid-cols-1 md:grid-cols-10 gap-6 items-start mb-6">
        
        {/* Left side: H1 and descriptive text (60%) */}
        <div className="md:col-span-6">
          <h1 className="text-ink-heading font-bold text-2xl tracking-tight">
            Upload Financial Statement
          </h1>
          <p className="text-ink-muted text-sm leading-relaxed mt-2 max-w-lg">
            Upload an audited MPSAS-compliant PDF (annual report). The FCAM
            engine will extract 14 financial variables and compute 10 ratios across 5 assessment pillars.
          </p>
        </div>

        {/* Right side: 3-column micro-grid stats badge panel (40%) */}
        <div className="md:col-span-4 bg-surface-base p-4 rounded-xl border border-border-subtle">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="flex flex-col">
              <span className="text-ink-muted text-[10px] uppercase font-semibold tracking-wider leading-none">
                Variables
              </span>
              <span className="text-navy font-bold text-lg font-mono-data mt-1.5">
                14
              </span>
              <span className="text-ink-muted text-[8px] uppercase mt-0.5 tracking-tighter">
                Extracted
              </span>
            </div>
            
            <div className="border-x border-border-subtle flex flex-col px-1">
              <span className="text-ink-muted text-[10px] uppercase font-semibold tracking-wider leading-none">
                Ratios
              </span>
              <span className="text-navy font-bold text-lg font-mono-data mt-1.5">
                10
              </span>
              <span className="text-ink-muted text-[8px] uppercase mt-0.5 tracking-tighter">
                Computed
              </span>
            </div>
            
            <div className="flex flex-col">
              <span className="text-ink-muted text-[10px] uppercase font-semibold tracking-wider leading-none">
                Pillars
              </span>
              <span className="text-navy font-bold text-lg font-mono-data mt-1.5">
                5
              </span>
              <span className="text-ink-muted text-[8px] uppercase mt-0.5 tracking-tighter">
                Assessed
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Hidden file input */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleInputChange}
        accept="application/pdf"
        multiple
        className="hidden"
      />

      {/* Drop zone */}
      <div
        id="pdf-drop-zone"
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
        className={`w-full border-2 border-dashed rounded-lg min-h-[160px] flex flex-col items-center justify-center p-6 text-center cursor-pointer select-none transition-all duration-200 ${
          isDragActive
            ? "border-cobalt bg-cobalt-muted shadow-inner scale-[0.99]"
            : isExtractingPDF
              ? "border-border-subtle bg-surface-base cursor-not-allowed opacity-75"
              : "border-border-strong bg-surface-raised hover:border-cobalt hover:bg-cobalt-muted hover:scale-[1.005]"
        }`}
      >
        <UploadCloud
          className={`w-10 h-10 transition-colors duration-200 ${
            isDragActive ? "text-cobalt" : "text-ink-muted"
          }`}
          strokeWidth={1.5}
        />
        
        <p className="text-ink-body font-medium text-sm mt-3.5">
          {isDragActive
            ? "Drop your PDF files here now..."
            : "Drop your PDF here, or click to browse"}
        </p>
        
        <p className="text-ink-muted text-xs mt-1.5 max-w-md">
          Supports MPSAS-compliant Malaysian local authority annual reports
        </p>
      </div>

      {/* Analyse Button / Scanning progress */}
      <div className="mt-5">
        <button
          onClick={handleClick}
          disabled={isExtractingPDF}
          className={`w-full relative flex items-center justify-center text-white font-semibold text-sm rounded-lg h-11 px-6 transition-all duration-200 select-none shadow-sm ${
            isExtractingPDF
              ? "bg-navy-light cursor-not-allowed cursor-wait"
              : "bg-navy hover:bg-navy-light cursor-pointer active:scale-[0.99]"
          }`}
        >
          {isExtractingPDF ? (
            <div className="flex items-center gap-3">
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Extracting variables...</span>
            </div>
          ) : (
            <>
              <span>Initiate Document Extraction & Assessment</span>
              <ChevronRight className="w-4 h-4 text-white absolute right-5" />
            </>
          )}
        </button>
      </div>

      {/* Progress Message */}
      {uploadProgressMsg && (
        <div className="mt-4 p-3 bg-cobalt-muted border border-cobalt/20 rounded-lg flex items-center gap-2.5">
          <div className="animate-pulse flex space-x-1 items-center">
            <span className="w-2 h-2 bg-cobalt rounded-full"></span>
          </div>
          <span className="text-xs text-cobalt font-medium animate-pulse">{uploadProgressMsg}</span>
        </div>
      )}

      {/* Uploaded files queue tracker */}
      {uploadedFilesList && uploadedFilesList.length > 0 && !isExtractingPDF && !pdfUploadError && (
        <div className="mt-4 p-4.5 bg-surface-base rounded-lg border border-border-subtle space-y-2 font-mono-data">
          <div className="flex justify-between items-center pb-1.5 border-b border-border-subtle">
            <span className="text-[9px] font-bold text-ink-muted uppercase tracking-wider">
              Scanned Queue Archive ({uploadedFilesList.length})
            </span>
            <span className="text-[8px] bg-teal-muted text-teal border border-teal/20 px-1.5 py-0.2 rounded font-bold uppercase">
              Audit Buffer
            </span>
          </div>
          <div className="max-h-24 overflow-y-auto space-y-1.5 pr-1 font-sans text-xs">
            {uploadedFilesList.map((fileName, idx) => (
              <div key={idx} className="flex justify-between items-center text-ink-body bg-surface-card p-2 rounded border border-border-subtle">
                <span className="truncate max-w-[400px] text-[11px] font-medium text-ink-heading">{fileName}</span>
                <span className="text-[8px] text-teal border border-teal/20 px-1.5 py-0.5 rounded uppercase font-bold tracking-tight">Active</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error Message */}
      {pdfUploadError && (
        <div className="mt-4 p-4 bg-status-red-bg border border-status-red-border text-status-red-text rounded-lg flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <div className="text-xs">
            <span className="font-bold uppercase tracking-wider block mb-0.5">Extraction Failure</span>
            <span>{pdfUploadError}</span>
          </div>
        </div>
      )}
    </div>
  );
}
