import React from "react";
import { ShieldCheck, AlertTriangle, HelpCircle } from "lucide-react";
import { AuditRecord, FCAMRatios } from "../types";

interface VerdictPanelProps {
  record: AuditRecord;
  ratios: FCAMRatios;
}

export function VerdictPanel({ record, ratios }: VerdictPanelProps) {
  const { assessment, variables } = record;

  // Determine Verdict Status
  // Green: Sustainable (both M1 & M7 are healthy: M1 > 1.0 & M7 > 1.0)
  // Red: Distressed if cash is extremely low (M1 < 0.9) or operating deficit is deep (M6 < -0.15)
  // Amber: Conditional / Watch for other cases where targets are partially missed
  let status: "SUSTAINABLE" | "DISTRESSED" | "WATCH" = "WATCH";
  
  if (assessment.financiallySustainable) {
    status = "SUSTAINABLE";
  } else if (ratios.m1 < 0.9 || ratios.m6 < -0.1 || (ratios.m7 < 0.15 && ratios.m1 < 1.0)) {
    status = "DISTRESSED";
  } else {
    status = "WATCH";
  }

  // Set visual tokens depending on status
  let cardBgClass = "bg-status-amber-bg/30 border-status-amber-border text-status-amber-text";
  let badgeTextClass = "text-status-amber-text border-status-amber-border hover:bg-status-amber-bg/50";
  let headline = "Conditional Stability (Watch status)";
  let verdictColorClass = "text-status-amber-text";
  let statusIcon = <AlertTriangle className="w-9 h-9 text-status-amber-text" />;

  if (status === "SUSTAINABLE") {
    cardBgClass = "bg-[#D1FAE5]/30 border-status-green-border text-status-green-text";
    badgeTextClass = "text-status-green-text border-status-green-border hover:bg-status-green-bg/50";
    headline = "Accorded Financially Sustainable";
    verdictColorClass = "text-status-green-text";
    statusIcon = <ShieldCheck className="w-9 h-9 text-status-green-text" />;
  } else if (status === "DISTRESSED") {
    cardBgClass = "bg-[#FEE2E2]/30 border-status-red-border text-status-red-text";
    badgeTextClass = "text-status-red-text border-status-red-border hover:bg-status-red-bg/50";
    headline = "Severely Distressed Fiscal Position";
    verdictColorClass = "text-status-red-text";
    statusIcon = <AlertTriangle className="w-9 h-9 text-status-red-text" />;
  }

  // Derive Quick Facts
  // 1. Strongest Pillar
  let strongestPillar = "Pillar I: Solvency";
  if (ratios.m7 > 1.2) strongestPillar = "Pillar IV: Reinvestment";
  else if (ratios.m3 > 0.45 && ratios.m2 < 0.1) strongestPillar = "Pillar II: Revenue Autonomy";
  else if (ratios.m10 > 2.5) strongestPillar = "Pillar V: Fiscal Buffer";
  else if (ratios.m5 < 0.22 && ratios.m6 > 0.05) strongestPillar = "Pillar III: Expense Control";

  // 2. Critical Flag
  let criticalFlag = "None Identified";
  if (assessment.phantomWealthWarning) criticalFlag = "Phantom Wealth (accruals)";
  else if (assessment.balancedBudgetIllusion) criticalFlag = "Budget Illusion (capital decay)";
  else if (assessment.structuralRigidity) criticalFlag = "Structural Rigidity (fixed pay)";
  else if (assessment.mpsasAnomalies) criticalFlag = "MPSAS 23 Anomaly (asset paper surplus)";

  // 3. Trajectory / 5-Year Trend estimate
  let fiveYearTrend = "Stabilizing Equilibrium";
  if (ratios.m1 > 1.5 && ratios.m7 > 1.2) {
    fiveYearTrend = "Expansive & Secure";
  } else if (ratios.m1 < 1.0) {
    fiveYearTrend = "Contractionary Risk";
  } else if (ratios.m7 < 0.2) {
    fiveYearTrend = "Sustained Capital Starvation";
  } else if (ratios.m6 < 0) {
    fiveYearTrend = "Deficit Accumulation";
  }

  return (
    <div id="verdict-panel-container" className={`w-full border-2 rounded-xl p-8 flex flex-col lg:flex-row gap-8 items-start transition-all duration-300 ${cardBgClass}`}>
      {/* Left side (70% width) */}
      <div className="flex-1 lg:max-w-[70%]">
        <div className="flex items-center gap-3">
          {statusIcon}
          <div>
            <span className="text-ink-muted text-[10px] uppercase tracking-widest font-bold">
              AI FORENSIC ASSESSMENT RESULT
            </span>
            <h2 className={`text-3xl font-bold tracking-tight mt-0.5 ${verdictColorClass}`}>
              {headline}
            </h2>
          </div>
        </div>
        
        <div className="text-ink-body text-sm leading-relaxed mt-5 max-w-2xl bg-white/70 p-5 rounded-xl border border-border-subtle shadow-xs">
          {assessment.explanation}
        </div>
      </div>

      {/* Right side (30% width) */}
      <div className="w-full lg:w-[30%] bg-white/90 p-5 rounded-xl border border-border-subtle flex flex-col gap-4.5">
        <h4 className="text-ink-heading font-bold text-xs uppercase tracking-wider pb-2 border-b border-border-subtle">
          Forensic Core Indicators
        </h4>

        <div className="flex flex-col">
          <span className="text-ink-muted text-[10.5px] uppercase font-medium tracking-tight">
            Strongest Pillar
          </span>
          <span className="text-navy font-bold text-sm tracking-wide mt-1">
            {strongestPillar}
          </span>
        </div>

        <div className="flex flex-col border-t border-border-subtle/50 pt-3">
          <span className="text-ink-muted text-[10.5px] uppercase font-medium tracking-tight">
            Critical Red Flag
          </span>
          <span className={`font-bold text-sm tracking-wide mt-1 ${criticalFlag !== "None Identified" ? "text-status-red-text" : "text-status-green-text"}`}>
            {criticalFlag}
          </span>
        </div>

        <div className="flex flex-col border-t border-border-subtle/50 pt-3">
          <span className="text-ink-muted text-[10.5px] uppercase font-medium tracking-tight">
            Model Trend Trajectory
          </span>
          <span className="text-navy font-semibold text-sm font-mono-data mt-1">
            {fiveYearTrend}
          </span>
        </div>
      </div>
    </div>
  );
}export default VerdictPanel;
