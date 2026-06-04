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
  AlertTriangle,
  X,
  HelpCircle,
  Menu,
  LogOut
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
import { FCAMFrameworkView } from "./components/FCAMFrameworkView"; // Replaced modal with view

// New high-fidelity light theme enterprise pieces
import { UploadPanel } from "./components/UploadPanel";
import { MetricCard } from "./components/MetricCard";
import { VerdictPanel } from "./components/VerdictPanel";
import { ForensicFlagsPanel } from "./components/ForensicFlagsPanel";
import { TrendProjectionPanel } from "./components/TrendProjectionPanel";
import { PillarScorecardBar } from "./components/PillarScorecardBar";
import { exportPDFFCAMReport } from "./utils/exportReport";
import { AuthLandingPage } from "./components/AuthLandingPage";

import { calculateFCAMRatios, runAutopsyRules } from "./utils/fcamMath";
import { preloadedRecords, PRELOADED_COUNCILS } from "./data/historicalData";

export default function App() {
  // Authentication session state
  const [currentUser, setCurrentUser] = useState<{ email: string; name: string; agency: string } | null>(() => {
    const saved = localStorage.getItem("fcam_current_user");
    return saved ? JSON.parse(saved) : null;
  });

  // Master state containing all historical audit logs plus user uploaded records
  const [records, setRecords] = useState<AuditRecord[]>(() => {
    return preloadedRecords;
  });

  // Global features
  const [currentTab, setCurrentTab] = useState<"dashboard" | "guidelines">("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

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

  // Calculate historical ratios list for performance sparklines up to selectedYear
  const historicalRatiosList = useMemo(() => {
    const pastRecords = records
      .filter((r) => r.councilName === selectedCouncil && r.year <= selectedYear)
      .sort((a, b) => a.year - b.year)
      .slice(-3);
    const list = pastRecords.map((r) => r.ratios);
    if (list.length > 0) {
      list[list.length - 1] = liveRatios;
    }
    return list;
  }, [records, selectedCouncil, selectedYear, liveRatios]);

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
  const handlePDFUpload = async (files: FileList | null) => {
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

  // 3. Download Model Report PDF (Uses native vector jsPDF report generator)
  const handleDownloadPDF = async () => {
    if (!activeRecord) return;
    setIsDownloadingPDF(true);
    try {
      exportPDFFCAMReport(activeRecord, liveRatios);
    } catch (err) {
      console.error("PDF Export failed:", err);
      alert("Error: Failed to build native PDF summary document.");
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

  if (!currentUser) {
    return (
      <AuthLandingPage
        onLoginSuccess={(user) => {
          localStorage.setItem("fcam_current_user", JSON.stringify(user));
          setCurrentUser(user);
        }}
      />
    );
  }

  return (
    <div className="flex h-screen bg-[#f8f9fa] font-sans text-gray-900 overflow-hidden outline-none">
      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-40 lg:hidden" 
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* LEFT SIDEBAR - HIGH CONTRAST DARK */}
      <aside className={`fixed lg:static inset-y-0 left-0 transform ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0 lg:flex w-[240px] xl:w-[280px] bg-[#0d4732] text-white flex-col justify-between shrink-0 h-full border-r border-[#0d4732]/20 z-50 transition-transform duration-300 ease-in-out`}>
        <div className="p-6 flex-1 overflow-y-auto">
          <div className="flex items-center gap-3 mb-10 mt-2">
            <div className="w-9 h-9 rounded-full bg-[#d4f938] flex items-center justify-center shadow-lg shadow-[#d4f938]/20">
              <span className="text-[#0d4732] font-black text-lg tracking-tighter">F</span>
            </div>
            <span className="text-xl font-bold tracking-tight text-white">FCAM<span className="font-light opacity-80">Dashboard</span></span>
          </div>

          <nav className="space-y-1.5">
            <button onClick={() => { setCurrentTab("dashboard"); setIsMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all focus:outline-none ${currentTab === "dashboard" ? "bg-white/10 text-white border border-white/5 shadow-sm" : "text-white/50 hover:bg-white/5 hover:text-white"}`}>
              <UploadCloud className={`w-5 h-5 ${currentTab === "dashboard" ? "text-[#d4f938]" : ""}`} />
              Dashboard Overview
            </button>
            <button onClick={() => { setCurrentTab("guidelines"); setIsMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all focus:outline-none border border-transparent ${currentTab === "guidelines" ? "bg-white/10 text-white border-white/5 shadow-sm" : "text-white/50 hover:bg-white/5 hover:text-white"}`}>
              <BookOpen className={`w-5 h-5 ${currentTab === "guidelines" ? "text-[#d4f938]" : ""}`} />
              Guidelines & Framework
            </button>
            <button onClick={handleDownloadPDF} disabled={isDownloadingPDF} className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-white/50 hover:bg-white/5 hover:text-white font-medium text-sm transition-all disabled:opacity-50 focus:outline-none border border-transparent">
              {isDownloadingPDF ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <Download className="w-5 h-5" />}
              {isDownloadingPDF ? "Generating PDF..." : "Export Report"}
            </button>
          </nav>
        </div>

        <div className="p-6 space-y-4">
          <div className="bg-[#10563c] p-4 rounded-xl border border-white/5">
            <p className="text-[11px] text-white/50 font-medium mb-1">Help Center</p>
            <button onClick={() => { setIsHelpOpen(true); setIsMobileMenuOpen(false); }} className="w-full text-sm font-semibold text-white flex items-center justify-between hover:text-[#d4f938] transition-colors focus:outline-none">
              Need help? <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          
          <button
            onClick={() => {
              setCurrentTab("dashboard");
              setTimeout(() => {
                const uploadZone = document.getElementById("primary-upload-zone");
                if (uploadZone) {
                  uploadZone.scrollIntoView({ behavior: "smooth", block: "start" });
                  uploadZone.classList.add("ring-2", "ring-[#d4f938]", "ring-offset-2", "rounded-xl");
                  setTimeout(() => {
                    uploadZone.classList.remove("ring-2", "ring-[#d4f938]", "ring-offset-2", "rounded-xl");
                  }, 2000);
                }
              }, 100);
              setIsMobileMenuOpen(false);
            }}
            className="w-full flex items-center justify-center gap-2 bg-[#d4f938] hover:bg-[#cbf130] text-[#0d4732] py-4 rounded-xl font-extrabold text-sm transition-all shadow-[0_4px_14px_0_rgba(212,249,56,0.2)] active:scale-[0.97] focus:outline-none"
          >
            <Plus className="w-5 h-5" />
            Upload Scan
          </button>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden bg-[#f4f7f6] relative z-10">
        
        {/* TOP HEADER */}
         <header className="h-[88px] bg-white border-b border-gray-100 flex items-center justify-between px-4 md:px-8 shrink-0 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.02)] z-20">
          <div className="flex items-center gap-4 w-full md:w-auto">
             <button onClick={() => setIsMobileMenuOpen(true)} className="lg:hidden p-2 text-gray-500 hover:bg-gray-100 rounded-lg focus:outline-none cursor-pointer transition-colors shrink-0">
                <Menu className="w-6 h-6" />
             </button>
             <div className="relative w-full max-w-xs lg:max-w-sm xl:max-w-md">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                   <Settings2 className="w-5 h-5 text-gray-300" />
                </div>
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search parameters..." className="w-full bg-gray-50 border border-gray-100 rounded-full py-3.5 pl-12 pr-4 text-sm text-gray-800 placeholder:text-gray-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0d4732]/10 transition-all shadow-sm" />
             </div>
          </div>

          <div className="flex items-center gap-6 text-sm">
            <div className="hidden lg:flex items-center gap-6 px-6 py-3 bg-gray-50 rounded-xl md:rounded-2xl border border-gray-100 shadow-sm">
               <div className="flex flex-col">
                 <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest block mb-0.5">Database Logs</span>
                 <span className="font-extrabold text-gray-900">{records.length} Records</span>
               </div>
               <div className="w-px h-8 bg-gray-200" />
               <div className="flex flex-col">
                 <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest block mb-0.5">Framework Version</span>
                 <span className="font-extrabold text-[#0d4732]">5-Pillar FCAM</span>
               </div>
            </div>

            <div className="flex items-center gap-4 pl-3 border-l border-gray-200">
              <div className="text-right flex flex-col font-sans max-w-[180px]">
                <span className="font-extrabold text-gray-900 text-[13px] leading-tight mb-0.5 truncate animate-fade-in" title={currentUser?.name}>
                  {currentUser?.name || "Alex Johnson"}
                </span>
                <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wide truncate animate-fade-in" title={currentUser?.agency}>
                  {currentUser?.agency || "Auditor General"}
                </span>
              </div>
              <button
                onClick={() => {
                  localStorage.removeItem("fcam_current_user");
                  setCurrentUser(null);
                }}
                title="Log Out Forensic Session"
                className="w-10 h-10 rounded-full bg-gray-50 hover:bg-rose-50 border border-gray-100 hover:border-rose-100 text-gray-600 hover:text-rose-600 flex items-center justify-center cursor-pointer shadow-sm transition-all active:scale-95 shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* SCROLLABLE MAIN CONTENT */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 relative scroll-smooth">
          
          <AnimatePresence mode="popLayout">
            {currentTab === "dashboard" && (
            <motion.div
              id="dashboard-capture"
              key={`dash-${selectedCouncil}-${selectedYear}`}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="space-y-7"
            >
              {/* Dashboard Title & Actions Row */}
              <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
                 <div>
                   <h2 className="text-3xl lg:text-[32px] font-extrabold text-gray-900 tracking-tight mb-2 leading-none">Dashboard Overview</h2>
                   <p className="text-[13px] text-gray-500 font-semibold flex items-center gap-2 tracking-wide">
                     <span className="px-2.5 py-1 bg-white rounded-md border border-gray-100 shadow-sm">Last updated: {new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                   </p>
                 </div>
                 
                 {isModified && (
                    <div className="pl-5 border-l-4 border-amber-400 bg-amber-50 rounded-2xl p-4 flex items-center gap-5 shadow-sm border border-l-0 border-amber-100">
                      <div className="flex flex-col">
                        <span className="text-amber-800 font-bold text-xs tracking-wider uppercase">Overrides Active</span>
                        <span className="text-[11px] text-amber-600 font-medium">Mutated parameters in memory</span>
                      </div>
                      <button onClick={handleApplyModifications} className="bg-amber-400 hover:bg-amber-500 text-amber-950 font-bold text-xs px-5 py-2.5 rounded-xl transition-all shadow-sm active:scale-95 focus:outline-none">
                        Submit Changes
                      </button>
                    </div>
                 )}
              </div>

              <div id="primary-upload-zone" className="mb-8 scroll-mt-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-1 h-5 bg-[#0d4732] rounded-full" />
                  <span className="text-xs font-black uppercase tracking-widest text-gray-500">
                    Step 1 — Import Financial Statement
                  </span>
                </div>
                <UploadPanel
                  isExtractingPDF={isExtractingPDF}
                  uploadProgressMsg={uploadProgressMsg}
                  pdfUploadError={pdfUploadError}
                  uploadedFilesList={uploadedFilesList}
                  onFileSelect={handlePDFUpload}
                />
              </div>

              {/* Context Selector Row (Matches "Total Balance" and "Savings Goal" cards from Figma) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 mb-8">
                
                {/* Primary Target Selector Card (Span 8) */}
                <div className="lg:col-span-8 bg-white rounded-[24px] p-6 lg:p-8 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.06)] border border-gray-100/50 relative overflow-hidden group">
                   <div className="absolute -top-[150px] -right-[150px] w-[400px] h-[400px] bg-[#d4f938]/10 rounded-full blur-[80px] pointer-events-none transition-transform group-hover:scale-110 duration-1000" />
                   
                   <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-6">Primary Target Context</p>
                   
                   <div className="flex flex-col md:flex-row gap-6 items-center">
                     {/* Council Select */}
                     <div className="flex-1 w-full relative">
                       <select 
                          value={selectedCouncil}
                          onChange={(e) => {
                            setSelectedCouncil(e.target.value);
                            const y = records.filter(r => r.councilName === e.target.value).map(r => r.year);
                            if (y.length > 0) setSelectedYear(Math.max(...y));
                          }}
                          className="w-full bg-white border-2 border-gray-100 hover:border-gray-200 rounded-[20px] text-xl lg:text-2xl font-black text-gray-900 px-6 py-5 appearance-none focus:outline-none focus:border-[#0d4732]/30 focus:ring-4 focus:ring-[#0d4732]/5 transition-all cursor-pointer shadow-sm tracking-tight"
                       >
                         {uniqueCouncils.map((c, idx) => <option key={idx} value={c}>{c}</option>)}
                       </select>
                       <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none bg-gray-50 w-8 h-8 rounded-full flex items-center justify-center">
                         <ChevronRight className="w-4 h-4 text-gray-400 rotate-90" />
                       </div>
                     </div>

                     {/* Year Selectors */}
                     <div className="flex flex-wrap gap-2 items-center bg-gray-50 p-2.5 rounded-[20px] border border-gray-100 h-full w-full md:w-auto self-stretch">
                        {availableYears.length === 0 ? (
                           <span className="text-sm text-gray-400 px-5 font-medium">No Logs</span>
                        ) : (
                           availableYears.map(yr => (
                              <button
                                key={yr}
                                onClick={() => setSelectedYear(yr)}
                                className={`px-4 lg:px-6 py-3 lg:py-3.5 rounded-2xl font-black text-[15px] transition-all duration-300 focus:outline-none ${
                                  selectedYear === yr 
                                    ? "bg-[#0d4732] text-white shadow-xl shadow-[#0d4732]/20 scale-[1.02]"
                                    : "bg-white text-gray-500 border-2 border-transparent hover:border-gray-200 hover:text-gray-900 shadow-sm"
                                }`}
                              >
                                {yr}
                              </button>
                           ))
                        )}
                     </div>
                   </div>
                   
                   {/* Metadata context at bottom of card */}
                   <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between">
                      <div className="flex items-center gap-3 text-sm">
                        <span className="flex items-center justify-center w-8 h-8 rounded-full bg-[#0d4732]/10 text-[#0d4732]">
                            <TrendingUp className="w-4 h-4" />
                        </span>
                        <span className="text-gray-500 font-semibold tracking-wide">Ledger Status:</span>
                        <span className="font-extrabold text-[#0d4732]">Active Reporting</span>
                      </div>
                      {activeRecord?.isUploaded && (
                        <span className="text-[11px] font-black bg-[#d4f938] text-[#0d4732] px-4 py-2 rounded-full uppercase tracking-widest shadow-sm">
                          Uploaded Scan
                        </span>
                      )}
                   </div>
                </div>

                {/* AI Confidence / Scan Assessment Card (Span 4) */}
                <div className="lg:col-span-4 bg-[#0d4732] rounded-[24px] p-6 lg:p-8 relative overflow-hidden flex flex-col justify-between shadow-[0_8px_30px_rgb(13,71,50,0.2)] border border-[#0d4732]">
                   <div className="absolute -bottom-10 -right-10 w-[250px] h-[250px] bg-[#d4f938]/15 rounded-full blur-[60px] pointer-events-none" />
                   <div className="relative z-10 w-full h-full flex flex-col gap-4">
                     <div className="flex items-center justify-between">
                        <div className="w-12 h-12 rounded-[16px] bg-white/10 flex items-center justify-center backdrop-blur-md shadow-sm border border-white/10">
                          <ShieldCheck className="w-6 h-6 text-[#d4f938]" />
                        </div>
                        <span className="text-[10px] font-black text-[#d4f938] uppercase tracking-widest bg-black/20 px-4 py-2 rounded-full backdrop-blur-md border border-white/5">Integrity</span>
                     </div>
                     
                     <div className="mt-auto">
                       {activeRecord ? (
                         <>
                           <div className="flex items-baseline gap-2 mb-4">
                             <h3 className="text-5xl lg:text-6xl font-black tracking-tighter text-white drop-shadow-sm">
                                {activeRecord.confidenceScore !== undefined ? `${activeRecord.confidenceScore}%` : 'N/A'}
                             </h3>
                           </div>
                           <div className="bg-black/15 p-4 lg:p-5 rounded-[20px] backdrop-blur-md border border-white/10">
                             <p className="text-[12px] lg:text-[13px] text-white/90 leading-relaxed font-semibold">
                               {activeRecord.confidenceExplanation || "Variables scanned and cross-referenced with high baseline accuracy."}
                             </p>
                           </div>
                         </>
                       ) : (
                          <p className="text-sm text-white/50 font-medium pb-4">No framework record selected.</p>
                       )}
                     </div>
                   </div>
                </div>
                
              </div>
              {/* Gauges Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                 <div className="bg-white rounded-[24px] p-7 shadow-[0_2px_16px_-6px_rgba(0,0,0,0.05)] border border-gray-100/60 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-300">
                    <CircularGauge
                      label="Pillar 1 Solvency"
                      title="Strict Cash Ratio (M1)"
                      subtitle="Cash Coverage against immediate bills"
                      value={liveRatios.m1}
                      targetValue={1.0}
                      maxRange={3.0}
                      peerValue={showPeerComparison && peerAverages ? peerAverages.m1 : undefined}
                      tooltipFormula="Cash & Equivalents / Current Liabilities"
                      tooltipExplanation="Immediate solvency indicator."
                    />
                 </div>
                 <div className="bg-white rounded-[24px] p-7 shadow-[0_2px_16px_-6px_rgba(0,0,0,0.05)] border border-gray-100/60 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-300">
                    <CircularGauge
                      label="Pillar 4 Generational Equity"
                      title="Asset Replenishment (M7)"
                      subtitle="Re-investment relative to depreciation"
                      value={liveRatios.m7}
                      targetValue={1.0}
                      maxRange={4.0}
                      peerValue={showPeerComparison && peerAverages ? peerAverages.m7 : undefined}
                      tooltipFormula="CAPEX / Depreciation Expense"
                      tooltipExplanation="Intergenerational equity test."
                    />
                 </div>
                 <div className="bg-white rounded-[24px] p-7 shadow-[0_2px_16px_-6px_rgba(0,0,0,0.05)] border border-gray-100/60 hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-all duration-300 flex items-center justify-center">
                    <div className="w-full">
                      <RevenueStructureDonut
                        assessmentTax={simulatedVars ? simulatedVars.v5 : (activeVars ? activeVars.v5 : 0)}
                        grants={simulatedVars ? simulatedVars.v6 : (activeVars ? activeVars.v6 : 0)}
                        totalRevenue={simulatedVars ? simulatedVars.v4 : (activeVars ? activeVars.v4 : 0)}
                      />
                    </div>
                 </div>
              </div>

              {/* Main Content Grid below gauges */}
              <div className="grid grid-cols-1 lg:grid-cols-12 w-full gap-6">
                
                {/* Left Column */}
                <div className="lg:col-span-7 xl:col-span-8 space-y-6 w-full min-w-0">
                   {/* Peer Comparison Toggle styled as a soft banner */}
                   <div className="bg-white rounded-[20px] p-6 shadow-sm border border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-6 hover:border-gray-200 transition-colors">
                      <div className="flex items-center gap-5">
                         <div className="w-14 h-14 rounded-2xl bg-[#0d4732]/5 flex items-center justify-center text-[#0d4732]">
                            <Users className="w-7 h-7" />
                         </div>
                         <div>
                            <h4 className="text-[16px] font-extrabold text-gray-900 mb-1">Overlay Peer Diagnostics</h4>
                            <p className="text-sm text-gray-500 font-semibold">Render local municipal industry averages on the scorecards.</p>
                         </div>
                      </div>
                      <button
                        onClick={() => setShowPeerComparison(!showPeerComparison)}
                        className={`relative inline-flex h-10 w-[72px] items-center rounded-full transition-all duration-300 focus:outline-none cursor-pointer border-2 ${
                          showPeerComparison ? "bg-[#0d4732] border-[#0d4732]" : "bg-gray-100 border-gray-200 hover:bg-gray-200"
                        }`}
                      >
                        <span
                          className={`inline-block h-7 w-7 transform rounded-full bg-white transition-all shadow-md ${
                            showPeerComparison ? "translate-x-9 scale-105" : "translate-x-1"
                          }`}
                        />
                      </button>
                   </div>

                   {/* Autopsy Panel Wrapper */}
                   {activeRecord && (
                     <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden">
                       <div className="border-b border-gray-50 px-8 py-6 flex justify-between items-center bg-gray-50/30">
                         <h3 className="text-lg font-black text-gray-900 tracking-tight">Qualitative AI Autopsy</h3>
                         <div className="w-2 h-2 rounded-full bg-[#0d4732]"></div>
                       </div>
                       <div className="p-2 bg-white">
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
                           isLoading={isGeneratingAutopsy} showOnlyRules={true}
                         />
                       </div>
                     </div>
                   )}

                                       {/* Alerts (Forensic Statistical Scorecard) Wrapper - Moved here to wide column */}
                    {activeRecord && (
                      <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden mb-6 animate-fade-in">
                        <AnomalyAlertsPanel
                          activeRecord={{
                            ...activeRecord,
                            ratios: liveRatios,
                            variables: simulatedVars || activeVars || activeRecord.variables
                          }}
                          allRecords={records}
                        />
                      </div>
                    )}

                    {/* Ratios Table Wrapper */}
                   <div className="bg-white rounded-[24px] shadow-[0_2px_16px_-6px_rgba(0,0,0,0.05)] border border-gray-100 overflow-hidden">
                      <div className="px-8 py-7 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                         <h3 className="text-xl font-black text-gray-900 tracking-tight">Financial Scorecard</h3>
                         <span className="text-[10px] font-black tracking-widest uppercase text-gray-500 bg-white px-4 py-1.5 rounded-full border border-gray-200 shadow-sm">Dataset Engine</span>
                      </div>
                      <div className="px-3 pb-3">
                        <RatiosTable 
                          ratios={liveRatios}
                          peerAverages={peerAverages}
                          showPeerComparison={showPeerComparison}
                          searchQuery={searchQuery}
                          historicalRatiosList={historicalRatiosList}
                        />
                      </div>
                   </div>

                   {/* Trends Chart Wrapper */}
                   <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden">
                      <div className="px-8 py-6 border-b border-gray-50 flex justify-between items-center bg-gray-50/30">
                         <h3 className="text-lg font-black text-gray-900 tracking-tight">Longitudinal Trends</h3>
                      </div>
                      <div className="p-8">
                        <TrendsChart historicalRecords={records} councilName={selectedCouncil} />
                      </div>
                   </div>
                </div>

                {/* Right Column */}
                <div className="lg:col-span-5 xl:col-span-4 space-y-6 w-full min-w-0">
                   
                   {/* FCAM Directives Card */}
                   <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden">
                     <div className="p-8">
                       <h4 className="font-black text-gray-900 uppercase tracking-widest flex items-center gap-3 mb-6 text-xs">
                         <div className="w-8 h-8 rounded-xl bg-[#0d4732]/10 flex items-center justify-center">
                           <Info className="w-4 h-4 text-[#0d4732]" />
                         </div>
                         Ruleset Diagnostics
                       </h4>
                       <ul className="space-y-6">
                         <li className="flex items-start gap-4">
                           <div className="w-2 h-2 rounded-full bg-[#0d4732] mt-1.5 flex-shrink-0" />
                           <p className="text-[13px] text-gray-500 font-semibold leading-relaxed">
                             <span className="text-gray-900 font-black block mb-1 text-[14px]">Sustainability Check</span>
                             Balance Liquid Solvency (M1 &ge; 1.0) and Intergenerational Equity (M7 &ge; 1.0).
                           </p>
                         </li>
                         <li className="flex items-start gap-4">
                           <div className="w-2 h-2 rounded-full bg-[#0d4732] mt-1.5 flex-shrink-0" />
                           <p className="text-[13px] text-gray-500 font-semibold leading-relaxed">
                             <span className="text-gray-900 font-black block mb-1 text-[14px]">Phantom Wealth</span>
                             Receivables (M2) &gt; 15% locks paper surpluses in unpaid rate arrears rather than cash.
                           </p>
                         </li>
                         <li className="flex items-start gap-4">
                           <div className="w-2 h-2 rounded-full bg-[#0d4732] mt-1.5 flex-shrink-0" />
                           <p className="text-[13px] text-gray-500 font-semibold leading-relaxed">
                             <span className="text-gray-900 font-black block mb-1 text-[14px]">Budget Illusion</span>
                             Holding heavy reserve funds (M10) while starving asset replacement (M7 &lt; 1.0).
                           </p>
                         </li>
                       </ul>
                     </div>
                   </div>

                                       {/* Forensic Autopsy Results Wrapper - Moved here to narrow column */}
                    {activeRecord && (
                      <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden">
                        <div className="p-2 bg-white">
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
                            showOnlyResults={true}
                          />
                        </div>
                      </div>
                    )}

                    {/* Disabled narrow-column Alerts block */}
                    {false && activeRecord && (
                     <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden">
                       <AnomalyAlertsPanel
                         activeRecord={{
                           ...activeRecord,
                           ratios: liveRatios,
                           variables: simulatedVars || activeVars || activeRecord.variables
                         }}
                         allRecords={records}
                       />
                     </div>
                   )}

                   {/* Variables Editor Wrapper */}
                   {activeVars && (
                     <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden">
                       <VariableEditor
                         variables={activeVars}
                         onChange={handleVariableChange}
                         onReset={handleResetVariables}
                         simTaxIncreasePct={simTaxIncreasePct}
                         simExpDecreasePct={simExpDecreasePct}
                         onSimTaxChange={setSimTaxIncreasePct}
                         onSimExpChange={setSimExpDecreasePct}
                       />
                     </div>
                   )}
                </div>
              </div>
            </motion.div>
            )}
            
            {currentTab === "guidelines" && (
              <motion.div
                key="guidelines"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.3 }}
                className="w-full h-full bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
              >
                <FCAMFrameworkView />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Footer */}
          <footer className="mt-16 py-8 border-t border-gray-200 flex flex-col md:flex-row items-center justify-between gap-4 text-center text-gray-400 font-bold text-xs uppercase tracking-widest font-sans">
             <p>© 2026 Malaysia Municipal Financial Sustainability Model.</p>
             <p className="flex items-center gap-2">
               <span className="w-1.5 h-1.5 rounded-full bg-[#d4f938]"></span>
               Powered by Express Server Backend
             </p>
          </footer>
        </main>
      </div>

      {/* Help Panel Drawer */}
      <AnimatePresence>
        {isHelpOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsHelpOpen(false)}
              className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-[100]"
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.4 }}
              className="fixed top-0 right-0 h-full w-full max-w-sm bg-white border-l border-gray-100 shadow-2xl z-[110] flex flex-col"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h2 className="font-extrabold text-gray-900 flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-[#0d4732]" />
                  Help Center
                </h2>
                <button onClick={() => setIsHelpOpen(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                  <X className="w-5 h-5 text-gray-500" />
                </button>
              </div>
              <div className="p-6 flex-1 overflow-y-auto space-y-6">
                <div>
                  <h3 className="font-bold text-gray-900 mb-2">Getting Started</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Welcome to the FCAM Dashboard. You can upload municipal financial records in PDF format or analyze the pre-loaded data points in the system.
                  </p>
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-2">Using What-If Analytics</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Scroll down to the Variables Editor to hypothesize tax increases or expenditure cuts. The entire scorecard will recalculate instantly. 
                  </p>
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 mb-2">AI Diagnostics</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    Click "Trigger AI Diagnostic" to run a robust qualitative autopsy of your current ratios against local government standards. Be sure your parameters are synced first.
                  </p>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
