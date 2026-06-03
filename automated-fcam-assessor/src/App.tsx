/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  UploadCloud,
  FileText,
  ShieldCheck,
  TrendingUp,
  Settings2,
  Sparkles,
  Plus,
  Trash2,
  RotateCcw,
  BookOpen,
  Info,
  ChevronRight,
  Calculator,
  Briefcase,
  Users,
  Download,
  AlertTriangle
} from "lucide-react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

import { AuditRecord, FCAMVariables, FCAMRatios } from "./types";
import { CircularGauge } from "./components/CircularGauge";
import { RevenueStructureDonut } from "./components/RevenueStructureDonut";
import { TrendsChart } from "./components/TrendsChart";
import { AutopsyPanel } from "./components/AutopsyPanel";
import { VariableEditor } from "./components/VariableEditor";
import { RatiosTable } from "./components/RatiosTable";
import { AnomalyAlertsPanel } from "./components/AnomalyAlertsPanel";
import { FCAMFrameworkModal } from "./components/FCAMFrameworkModal";

import { calculateFCAMRatios, runAutopsyRules } from "./utils/fcamMath";
import { preloadedRecords, PRELOADED_COUNCILS } from "./data/historicalData";

export default function App() {
  // Master state containing all historical audit logs plus user uploaded records
  const [records, setRecords] = useState<AuditRecord[]>(() => {
    return preloadedRecords;
  });

  // Framework modal visible state
  const [isFrameworkModalOpen, setIsFrameworkModalOpen] = useState<boolean>(false);

  // Current active selections
  const [selectedCouncil, setSelectedCouncil] = useState<string>("Majlis Perbandaran Hulu Selangor (MPHS)");
  const [selectedYear, setSelectedYear] = useState<number>(2023);

  // Active variable edits (can be fine-tuned in the Blueprint editor)
  const [activeVars, setActiveVars] = useState<FCAMVariables | null>(null);
  const [isModified, setIsModified] = useState<boolean>(false);

  // File uploading/extracting local states
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedFilesList, setUploadedFilesList] = useState<string[]>([]);
  const [isExtractingPDF, setIsExtractingPDF] = useState<boolean>(false);
  const [uploadProgressMsg, setUploadProgressMsg] = useState<string | null>(null);
  const [pdfUploadError, setPdfUploadError] = useState<string | null>(null);

  // AI autopsy prompting states
  const [isGeneratingAutopsy, setIsGeneratingAutopsy] = useState<boolean>(false);

  // Feature States: Peer Comparison, What-If simulation slides, PDF export indicator
  const [showPeerComparison, setShowPeerComparison] = useState<boolean>(false);
  const [isDownloadingPDF, setIsDownloadingPDF] = useState<boolean>(false);
  const [simTaxIncreasePct, setSimTaxIncreasePct] = useState<number>(0);
  const [simExpDecreasePct, setSimExpDecreasePct] = useState<number>(0);

  // Find record matching selected council and year
  const activeRecord = records.find(
    (r) => r.councilName === selectedCouncil && r.year === selectedYear
  );

  // Calculate industry peer group averages based on the whole dataset
  const peerAverages = useMemo(() => {
    if (records.length === 0) return null;
    const count = records.length;
    return {
      m1: records.reduce((s, r) => s + r.ratios.m1, 0) / count,
      m2: records.reduce((s, r) => s + r.ratios.m2, 0) / count,
      m3: records.reduce((s, r) => s + r.ratios.m3, 0) / count,
      m4: records.reduce((s, r) => s + r.ratios.m4, 0) / count,
      m5: records.reduce((s, r) => s + r.ratios.m5, 0) / count,
      m6: records.reduce((s, r) => s + r.ratios.m6, 0) / count,
      m7: records.reduce((s, r) => s + r.ratios.m7, 0) / count,
      m8: records.reduce((s, r) => s + r.ratios.m8, 0) / count,
      m9: records.reduce((s, r) => s + r.ratios.m9, 0) / count,
      m10: records.reduce((s, r) => s + r.ratios.m10, 0) / count,
    };
  }, [records]);

  // Derive simulated base variables using What-If percentage sliders
  const simulatedVars = useMemo(() => {
    const baseVars = activeVars || activeRecord?.variables;
    if (!baseVars) return null;

    const baseV5 = baseVars.v5;
    const simV5 = Math.round(baseV5 * (1 + simTaxIncreasePct / 100));
    const diffV5 = simV5 - baseV5;

    // Total actual revenue (v4) scales up with the additional assessment tax collections
    const simV4 = Math.round(baseVars.v4 + diffV5);

    // v7 (Total Expenditure) decrease
    const baseV7 = baseVars.v7;
    const simV7 = Math.round(baseV7 * (1 - simExpDecreasePct / 100));

    // Operating surplus (v15/v9) is recalculated as simV4 - simV7
    const simV9 = simV4 - simV7;

    return {
      ...baseVars,
      v5: simV5,
      v4: simV4,
      v7: simV7,
      v9: simV9
    };
  }, [activeVars, activeRecord, simTaxIncreasePct, simExpDecreasePct]);

  // Synchronize parameter editor with selected record
  useEffect(() => {
    if (activeRecord) {
      setActiveVars(activeRecord.variables);
      setIsModified(false);
      setSimTaxIncreasePct(0);
      setSimExpDecreasePct(0);
    }
  }, [selectedCouncil, selectedYear, records]);

  // Compute live ratios & live assessment indicators based on edited & simulated variables
  let liveRatios: FCAMRatios = activeRecord ? activeRecord.ratios : calculateFCAMRatios({});
  let liveFlags: any = activeRecord ? activeRecord.assessment : {};

  if (simulatedVars) {
    liveRatios = calculateFCAMRatios(simulatedVars);
    liveFlags = runAutopsyRules(simulatedVars, liveRatios);
  }

  // Handle parameter mutations in the editor
  const handleVariableChange = (newVars: FCAMVariables) => {
    setActiveVars(newVars);
    setIsModified(true);
  };

  // Revert parameters back to the loaded record's default values
  const handleResetVariables = () => {
    if (activeRecord) {
      setActiveVars(activeRecord.variables);
      setIsModified(false);
    }
  };

  // 1. PDF variable scanner trigger (Hits Express /api/extract) - Sequentially processes multiple PDFs
  const handlePDFUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setPdfUploadError(null);
    setUploadProgressMsg(`Found ${files.length} report(s). Initializing secure scanner queue...`);
    setIsExtractingPDF(true);
    setUploadedFile(files[0]); // fallback representation

    const nameList: string[] = [];
    for (let j = 0; j < files.length; j++) {
      nameList.push(files[j].name);
    }
    setUploadedFilesList(nameList);

    try {
      const recordsToAppend: AuditRecord[] = [];
      let lastUploadedCouncil = selectedCouncil;
      let lastUploadedYear = selectedYear;

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setUploadProgressMsg(`Scanning PDF ${i + 1} of ${files.length}: ${file.name}`);

        const base64Str = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const base = reader.result?.toString().split(",")[1];
            if (base) resolve(base);
            else reject(new Error(`Could not process binary data for ${file.name}`));
          };
          reader.onerror = () => reject(new Error(`FileReader failed for ${file.name}`));
          reader.readAsDataURL(file);
        });

        const response = await fetch("/api/extract", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            pdfBase64: base64Str,
            fileName: file.name
          })
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || `Failed to extract variables from ${file.name}`);
        }

        const uniqueId = `user-upload-${Date.now()}-${i}`;
        const parsedVars: FCAMVariables = {
          v1: data.v1 || 0,
          v2: data.v2 || 0,
          v3: data.v3 || 0,
          v4: data.v4 || 0,
          v5: data.v5 || 0,
          v6: data.v6 || 0,
          v7: data.v7 || 0,
          v8: data.v8 || 0,
          v9: (data.v4 || 0) - (data.v7 || 0),
          v10: data.v10 || 0,
          v11: data.v11 || 0,
          v12: data.v12 || 0,
          v13: data.v13 || 0,
          v14: data.v14 || 0
        };

        const calculated = calculateFCAMRatios(parsedVars);
        const assessmentFlags = runAutopsyRules(parsedVars, calculated);

        const newRecord: AuditRecord = {
          id: uniqueId,
          councilName: data.councilName || "Custom Account Scan",
          year: data.year || (new Date().getFullYear() - i),
          variables: parsedVars,
          ratios: calculated,
          assessment: {
            ...assessmentFlags,
            explanation: "AI multi-year variable scan complete. Click 'Trigger AI Diagnostic' below to generate your executive 3-paragraph autopsy appraisal."
          },
          isUploaded: true,
          confidenceScore: typeof data.confidenceScore === 'number' ? data.confidenceScore : 90,
          confidenceExplanation: data.confidenceExplanation || "Successful variable scanning. Minor check on non-standard variables recommended."
        };

        recordsToAppend.push(newRecord);
        lastUploadedCouncil = newRecord.councilName;
        lastUploadedYear = newRecord.year;
      }

      // Merge and auto-overwrite records matching the exact council name and year
      setRecords((prev) => {
        const filteredPrev = prev.filter(
          (p) => !recordsToAppend.some((a) => a.councilName === p.councilName && a.year === p.year)
        );
        return [...recordsToAppend, ...filteredPrev];
      });

      setSelectedCouncil(lastUploadedCouncil);
      setSelectedYear(lastUploadedYear);
      setUploadProgressMsg(null);
    } catch (innerErr: any) {
      console.error(innerErr);
      setPdfUploadError(innerErr.message || "Auditor Error: Failed to batch-scan PDFs.");
    } finally {
      setIsExtractingPDF(false);
    }
  };

  // 2. AI Forensic Autopsy trigger (Hits Express /api/autopsy)
  const handleTriggerAutopsy = async () => {
    if (!activeVars) return;

    setIsGeneratingAutopsy(true);
    try {
      const response = await fetch("/api/autopsy", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          councilName: selectedCouncil,
          year: selectedYear,
          variables: activeVars,
          ratios: liveRatios,
          assessmentFlags: liveFlags
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to generate report.");
      }

      // Update active record narrative
      setRecords((prev) =>
        prev.map((rec) => {
          if (rec.councilName === selectedCouncil && rec.year === selectedYear) {
            return {
              ...rec,
              assessment: {
                ...rec.assessment,
                explanation: data.autopsyText || "Analysis generated."
              }
            };
          }
          return rec;
        })
      );
    } catch (err: any) {
      console.error(err);
      alert(`AI Autopsy Error: ${err.message || "Failed to connect to backend server."}`);
    } finally {
      setIsGeneratingAutopsy(false);
    }
  };

  // 3. Download Model Report PDF (Uses html2canvas + jspdf)
  const handleDownloadPDF = async () => {
    const element = document.getElementById("dashboard-capture");
    if (!element) return;

    setIsDownloadingPDF(true);
    try {
      const originalStyle = element.style.background;
      element.style.background = "#020617"; // set slate dark background explicitly for capturing

      const canvas = await html2canvas(element, {
        scale: 1.5, // optimal scaling for crisp layout without crash
        useCORS: true,
        backgroundColor: "#020617",
        logging: false,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const imgWidth = 210; // A4 standard width in mm
      const pageHeight = 297; // A4 standard height
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      // First page
      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      // Additional pages if needed
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      element.style.background = originalStyle;

      const sanitisedCouncil = selectedCouncil.replace(/[^a-zA-Z0-9]/g, "_");
      pdf.save(`FCAM_Report_${sanitisedCouncil}_${selectedYear}.pdf`);
    } catch (err) {
      console.error("PDF Export failed:", err);
      alert("Error: Failed to build PDF summary document.");
    } finally {
      setIsDownloadingPDF(false);
    }
  };

  // Helper to retrieve list of unique years for the selected council
  const availableYears = Array.from(
    new Set(records.filter((r) => r.councilName === selectedCouncil).map((r) => r.year))
  ).sort((a, b) => Number(b) - Number(a));

  // Helper to retrieve unique list of all council names in history
  const uniqueCouncils = Array.from(new Set(records.map((r) => r.councilName)));

  // If parameters are modified, update active memory on demand
  const handleApplyModifications = () => {
    if (!activeRecord || !activeVars) return;

    setRecords((prev) =>
      prev.map((rec) => {
        if (rec.councilName === selectedCouncil && rec.year === selectedYear) {
          const freshlyCalculated = calculateFCAMRatios(activeVars);
          const derivedFlags = runAutopsyRules(activeVars, freshlyCalculated);

          return {
            ...rec,
            variables: activeVars,
            ratios: freshlyCalculated,
            assessment: {
              ...rec.assessment,
              ...derivedFlags,
              // Keep original explanation, but warn it is outdated
              explanation: "Note: Numerical parameters have been overridden in active memory. Click 'Trigger AI Diagnostic' to align the qualitative autopsy with these new figures.\n\n" + rec.assessment.explanation
            }
          };
        }
        return rec;
      })
    );
    setIsModified(false);
  };

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-slate-100 flex flex-col selection:bg-blue-600/30 selection:text-white">
      {/* Header and Brand Bar */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur sticky top-0 z-50 px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="w-3 h-3 rounded-full bg-blue-500"></div>
          <div>
            <h1 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
              FCAM Engine
              <span className="text-[10px] bg-blue-500/10 border border-blue-500/20 text-blue-400 px-2 py-0.5 rounded font-mono font-bold tracking-widest uppercase">
                Malaysia PBT
              </span>
            </h1>
            <p className="text-lg font-semibold text-white">
              Municipal Forensic Sustainability Assessor
            </p>
          </div>
        </div>

        {/* Global actions and stats summary bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4.5">
          <button
            onClick={() => setIsFrameworkModalOpen(true)}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all uppercase tracking-wider cursor-pointer shadow-md shadow-blue-900/20 active:scale-[0.98] border border-blue-500/20 select-none"
          >
            <BookOpen className="w-4 h-4 text-white" />
            5-Pillar Guidelines
          </button>

          <div className="flex items-center space-x-6 text-xs text-slate-400 font-mono bg-slate-900/30 p-2.5 rounded border border-slate-800">
            <div className="flex flex-col">
              <span className="text-[9px] text-slate-500 uppercase tracking-tighter">Assessment Framework</span>
              <span className="text-blue-400 font-bold">5-Pillar FCAM Balance</span>
            </div>
            <div className="w-px h-6 bg-slate-800" />
            <div className="flex flex-col">
              <span className="text-[9px] text-slate-500 uppercase tracking-tighter">Active Audit</span>
              <span className="text-white font-bold truncate max-w-[200px]" title={selectedCouncil}>{selectedCouncil.split(" ")[0]} ({selectedYear})</span>
            </div>
            <div className="w-px h-6 bg-slate-800" />
            <div className="flex flex-col">
              <span className="text-[9px] text-slate-500 uppercase tracking-tighter">Database Logs</span>
              <span className="text-emerald-400 font-bold">{records.length} Records</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 flex max-w-[1600px] w-full mx-auto p-4 md:p-6 gap-6 flex-col lg:flex-row">
        
        {/* Left Sidebar: Controls, upload and selector */}
        <div className="w-full lg:w-96 flex-shrink-0 space-y-6">
          
          {/* Section: Upload annual report */}
          <div className="bg-slate-900/30 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400">Scanner Engine</h3>
                <p className="text-[11px] text-slate-400 leading-snug">Extract 14 exact variables from audited Penyata Kewangan</p>
              </div>
              <UploadCloud className="w-5 h-5 text-blue-400" />
            </div>

            {/* Drag & Drop simulated area */}
            <label className="border-2 border-dashed border-slate-805 hover:border-slate-700 bg-slate-950/50 hover:bg-slate-950/80 rounded-xl p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-all gap-2 relative group min-h-[140px]">
              <input
                type="file"
                accept="application/pdf"
                multiple={true}
                onChange={handlePDFUpload}
                disabled={isExtractingPDF}
                className="hidden"
              />
              {isExtractingPDF ? (
                <div className="space-y-2 flex flex-col items-center justify-center">
                  <div className="w-9 h-9 border-2 border-blue-500/20 border-t-blue-400 rounded-full animate-spin" />
                  <p className="text-xs text-slate-300 font-mono">Scanning Multi-Year PDFs...</p>
                  <p className="text-[10px] text-blue-400 font-mono font-bold animate-pulse">{uploadProgressMsg || "Processing file indexes..."}</p>
                </div>
              ) : (
                <>
                  <UploadCloud className="w-8 h-8 text-slate-500 group-hover:text-blue-400 transition-colors" />
                  <div>
                    <p className="text-xs font-semibold text-slate-300">Upload PDF Report(s) (*Penyata Kewangan*)</p>
                    <p className="text-[10px] text-slate-500 mt-1">Supports multi-year batch uploads (e.g., 5 consecutive years)</p>
                  </div>
                </>
              )}
            </label>

            {pdfUploadError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-[10px] text-rose-400 leading-snug">
                {pdfUploadError}
              </div>
            )}

            {uploadedFilesList.length > 0 && !isExtractingPDF && !pdfUploadError && (
              <div className="space-y-2">
                <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest block">
                  Batch Queue Assets ({uploadedFilesList.length})
                </span>
                <div className="max-h-24 overflow-y-auto space-y-1.5 pr-1">
                  {uploadedFilesList.map((fileName, fIdx) => (
                    <div key={fIdx} className="p-2.5 bg-blue-500/5 rounded border border-blue-500/15 flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-2 truncate">
                        <FileText className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />
                        <span className="text-[10px] text-slate-300 truncate font-mono">{fileName}</span>
                      </div>
                      <span className="text-[8.5px] text-emerald-400 font-mono border border-emerald-500/20 px-1 py-0.5 rounded bg-emerald-500/5 flex-shrink-0 uppercase font-bold">
                        Indexed
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Section: Select loaded records (Historical Database Selector) */}
          <div className="bg-slate-900/30 border border-slate-800 rounded-xl p-5 shadow-lg space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800/60">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400">Historical Archives</h3>
                <p className="text-[11px] text-slate-400">Longitudinal Selangor records (2019 - 2023)</p>
              </div>
              <Briefcase className="w-4 h-4 text-blue-400" />
            </div>

            {/* Select PBT Council */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest">
                Pihak Berkuasa Tempatan (PBT)
              </label>
              <select
                value={selectedCouncil}
                onChange={(e) => {
                  setSelectedCouncil(e.target.value);
                  // Default to highest available year for this council
                  const y = records.filter(r => r.councilName === e.target.value).map(r => r.year);
                  if (y.length > 0) setSelectedYear(Math.max(...y));
                }}
                className="w-full bg-slate-950 border border-slate-800 rounded text-xs text-white px-3 py-2.5 focus:outline-none focus:border-blue-500 transition-colors hover:border-slate-705 font-sans"
              >
                {uniqueCouncils.map((c, idx) => (
                  <option key={idx} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Years selector pill lists */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest block">
                Financial Year Selection
              </label>
              {availableYears.length === 0 ? (
                <p className="text-[10px] text-slate-500 font-mono py-1">No data logs available</p>
              ) : (
                <div className="flex flex-wrap gap-2 pt-1">
                  {availableYears.map((yr) => {
                    const active = selectedYear === yr;
                    return (
                      <button
                        key={yr}
                        onClick={() => setSelectedYear(yr)}
                        className={`px-3 py-1.5 rounded font-mono text-xs border transition-all ${
                          active
                            ? "bg-blue-600 text-white border-blue-500 shadow-md font-bold"
                            : "bg-slate-950 text-slate-400 border-slate-850 hover:border-slate-700 hover:text-slate-200"
                        }`}
                      >
                        {yr}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Selected Meta facts */}
            {activeRecord && (
              <div className="p-3.5 bg-slate-950/60 rounded-xl border border-slate-850 space-y-2">
                <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-wider block">
                  Statement Context Highlights
                </span>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {selectedCouncil.includes("Kuala Selangor") ? (
                    "MPKS is navigating suburban transition, dealing with low tax base of lower-yield residential properties and heavy capital projects. Highly volatile cash patterns."
                  ) : (
                    "MPHS oversees extensive industrial centers (automotive Serendah) and spacious geography. High grant integration keeps its liquidity pool sturdier."
                  )}
                </p>
                {activeRecord.isUploaded && (
                  <span className="inline-block text-[9px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded-full mt-1">
                    Uploaded Client dataset
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Section: Peer Comparison Toggle */}
          <div className="bg-slate-900/30 border border-slate-800 rounded-xl p-5 shadow-lg space-y-3.5">
            <div className="flex justify-between items-center pb-2 border-b border-slate-800/60">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400">Peer Comparison</h3>
                <p className="text-[11px] text-slate-400 font-sans">Overlay Selangor municipal industry averages</p>
              </div>
              <Users className="w-4 h-4 text-blue-400" />
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-950/40 rounded-lg border border-slate-850">
              <span className="text-[11px] text-slate-300 font-medium font-sans">Render Industry Averages</span>
              <button
                onClick={() => setShowPeerComparison(!showPeerComparison)}
                className={`relative inline-flex h-5 w-10 items-center rounded-full transition-colors focus:outline-none ${
                  showPeerComparison ? "bg-blue-500" : "bg-slate-800"
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                    showPeerComparison ? "translate-x-5.5" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Quick instructions / guidelines card */}
          <div className="bg-slate-900/30 border border-slate-800 rounded-xl p-5 shadow-lg text-xs space-y-3">
            <h4 className="font-bold text-slate-300 uppercase tracking-widest flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-blue-400" />
              FCAM Architectural Rules
            </h4>
            <ul className="space-y-2 text-slate-400 text-[11px] leading-relaxed list-disc list-inside">
              <li>
                <span className="text-slate-300 font-semibold">Sustainability:</span> strict balance of Solvency (M1 &gt; 1.0) and Asset Fairness (M7 &gt; 1.0).
              </li>
              <li>
                <span className="text-slate-300 font-semibold">Phantom Wealth:</span> Receivables (M2) exceeding 15% traps liquidity on ledger in unpaid asset accounts.
              </li>
              <li>
                <span className="text-slate-300 font-semibold">Budget Illusion:</span> hoarding core cash while starving assets (M7 &lt; 1.0) shifts debt onto future generations.
              </li>
              <li>
                <span className="text-slate-300 font-semibold">MPSAS 23 Revenue:</span> state transferred roads falsely inflate surpluses (M6) without actual cash generation in bank accounts.
              </li>
            </ul>
          </div>

        </div>

        {/* Right Dashboard Area: Renders visual metrics, gauge charts, and autopsy essays */}
        <div className="flex-1 space-y-6">
          
          {/* Main Visual Header of selected statement */}
          <div className="p-6 bg-slate-900/30 border border-slate-800 rounded-xl shadow-lg relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
            <div className="space-y-1">
              <span className="text-[10px] font-mono font-bold text-blue-400 tracking-widest uppercase block">
                AUDIT METRIC ENGINE
              </span>
              <h2 className="text-xl font-bold uppercase tracking-tight text-white font-sans">
                {selectedCouncil}
              </h2>
              <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400 pt-1">
                <span>FY Ending: <span className="text-white font-bold">{selectedYear}</span></span>
                <span className="w-1.5 h-1.5 rounded-full bg-slate-700" />
                <span>Auditor Ledger Status: <span className="text-emerald-400 font-bold uppercase tracking-wider">UNRESTRICTED</span></span>
              </div>

              {activeRecord && activeRecord.confidenceScore !== undefined && (
                <div className={`mt-3.5 p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center gap-2.5 text-xs font-mono select-none ${
                  activeRecord.confidenceScore >= 85
                    ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-400"
                    : activeRecord.confidenceScore >= 65
                      ? "bg-amber-500/5 border-amber-500/20 text-amber-400"
                      : "bg-rose-500/5 border-rose-500/20 text-rose-400"
                }`}>
                  <span className="font-bold flex items-center gap-1.5 flex-shrink-0">
                    {activeRecord.confidenceScore >= 85 ? (
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <AlertTriangle className="w-4 h-4" />
                    )}
                    LLM SCAN CONFIDENCE: {activeRecord.confidenceScore}%
                  </span>

                  {activeRecord.confidenceScore < 85 && (
                    <span className="text-[9px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20 px-1.5 py-0.5 rounded uppercase tracking-tighter animate-pulse flex-shrink-0">
                      Verify Manually
                    </span>
                  )}

                  <span className="text-slate-600 hidden sm:inline">|</span>
                  <span className="text-[10.5px] text-slate-300 normal-case font-sans italic truncate max-w-[280px] sm:max-w-[340px] md:max-w-[450px] lg:max-w-[550px]" title={activeRecord.confidenceExplanation}>
                    {activeRecord.confidenceExplanation || (
                      activeRecord.confidenceScore < 85
                        ? "Manual verification of variables is recommended for safety."
                        : "Variables scanned with high accuracy."
                    )}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* PDF Download trigger */}
              <button
                onClick={handleDownloadPDF}
                disabled={isDownloadingPDF}
                className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 hover:border-blue-500 border border-transparent text-white rounded-lg text-xs font-sans font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-md select-none"
              >
                {isDownloadingPDF ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    Generating PDF...
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    Download PDF Report
                  </>
                )}
              </button>

              {/* Quick action: Override indicator */}
              {isModified && (
                <div className="p-2 py-1.5 bg-amber-500/10 border border-amber-500/20 rounded flex items-center justify-between gap-3 text-xs">
                  <span className="text-amber-305 font-mono font-bold uppercase text-[10px] tracking-tight">Override active!</span>
                  <button
                    onClick={handleApplyModifications}
                    className="px-2.5 py-1 bg-amber-505 hover:bg-amber-600 text-slate-950 font-bold font-sans rounded text-[11px] transition-all cursor-pointer"
                  >
                    Commit Alterations
                  </button>
                </div>
              )}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              id="dashboard-capture"
              key={`${selectedCouncil}-${selectedYear}`}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35 }}
              className="space-y-6"
            >
              {/* Pillar Core Indicators: 1x SVG circular gauge for solvency, 1x for asset renewal, 1x source donut */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                
                {/* Gauge: Solvency - M1 */}
                <CircularGauge
                  label="Pillar 1 Solvency"
                  title="Strict Cash Ratio (M1)"
                  subtitle="Cash Coverage against immediate bills"
                  value={liveRatios.m1}
                  targetValue={1.0}
                  maxRange={3.0}
                  peerValue={showPeerComparison && peerAverages ? peerAverages.m1 : undefined}
                  tooltipFormula="Cash & Equivalents / Current Liabilities"
                  tooltipExplanation="Immediate solvency indicator. Measures if the council has enough hard cash on hand to pay its current creditors immediately, discarding sluggish assessment tax arrears paper wealth."
                />

                {/* Gauge: Asset Replenishment - M7 */}
                <CircularGauge
                  label="Pillar 4 Intergenerational Equity"
                  title="Asset Replenishment (M7)"
                  subtitle="Re-investment relative to depreciation"
                  value={liveRatios.m7}
                  targetValue={1.0}
                  maxRange={4.0}
                  peerValue={showPeerComparison && peerAverages ? peerAverages.m7 : undefined}
                  tooltipFormula="CAPEX / Depreciation Expense"
                  tooltipExplanation="Intergenerational equity test. Scores above 1.0 indicate the PBT is replacing its decaying infrastructure assets faster than they wear out. Scores below 1.0 warn that the council is shifting infrastructure decay debt onto future citizens."
                />

                {/* Donut: Revenue Autonomy Source Breakdown */}
                <RevenueStructureDonut
                  assessmentTax={simulatedVars ? simulatedVars.v5 : (activeVars ? activeVars.v5 : 0)}
                  grants={simulatedVars ? simulatedVars.v6 : (activeVars ? activeVars.v6 : 0)}
                  totalRevenue={simulatedVars ? simulatedVars.v4 : (activeVars ? activeVars.v4 : 0)}
                />

              </div>

              {/* Forensic qualitative Autopsy Panel */}
              {activeRecord && (
                <AutopsyPanel
                  record={{
                    ...activeRecord,
                    ratios: liveRatios,
                    assessment: {
                      ...liveFlags,
                      explanation: activeRecord.assessment.explanation
                    }
                  }}
                  onRegenerate={handleTriggerAutopsy}
                  isLoading={isGeneratingAutopsy}
                />
              )}

              {/* Advanced Statistical Outliers Anomaly Alerts Panel */}
              {activeRecord && (
                <AnomalyAlertsPanel
                  activeRecord={{
                    ...activeRecord,
                    ratios: liveRatios,
                    variables: simulatedVars || activeVars || activeRecord.variables
                  }}
                  allRecords={records}
                />
              )}

              {/* Ratios Table / scorecard */}
              <RatiosTable 
                ratios={liveRatios}
                peerAverages={peerAverages}
                showPeerComparison={showPeerComparison}
              />

              {/* Longitudinal Trends Area Graph (Only relevant if longitudinal records exist for the council) */}
              <TrendsChart historicalRecords={records} councilName={selectedCouncil} />

              {/* Visual variable modifier Blueprint */}
              {activeVars && (
                <VariableEditor
                  variables={activeVars}
                  onChange={handleVariableChange}
                  onReset={handleResetVariables}
                  simTaxIncreasePct={simTaxIncreasePct}
                  simExpDecreasePct={simExpDecreasePct}
                  onSimTaxChange={setSimTaxIncreasePct}
                  onSimExpChange={setSimExpDecreasePct}
                />
              )}

            </motion.div>
          </AnimatePresence>
        </div>

      </div>

      {/* Footer bar */}
      <footer className="border-t border-slate-900 bg-slate-950/70 p-6 text-center text-slate-500 font-mono text-[10px] mt-auto">
        <p>© 2026 Malaysia Municipal Financial Sustainability Model. Generated under Akta 171 & MPSAS accruals regulations.</p>
        <p className="mt-1">Powered by Google GenAI (Gemini 3.5 Flash / tsx Node server)</p>
      </footer>

      <FCAMFrameworkModal
        isOpen={isFrameworkModalOpen}
        onClose={() => setIsFrameworkModalOpen(false)}
      />
    </div>
  );
}
