/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { AlertTriangle, CheckCircle, ShieldAlert, Zap, BookOpen, AlertCircle, RefreshCw } from "lucide-react";
import { AuditRecord } from "../types";

interface AutopsyPanelProps {
  record: AuditRecord;
  onRegenerate: () => void;
  isLoading: boolean;
  showOnlyRules?: boolean;
  showOnlyResults?: boolean;
}

export function AutopsyPanel({ record, onRegenerate, isLoading, showOnlyRules = false, showOnlyResults = false }: AutopsyPanelProps) {
  const { assessment, ratios, variables } = record;

  // Let's render custom cards for the 5 strict rules
  const flags = [
    {
      title: "Rule 1: Sustainability Benchmark",
      description: "Balance immediate cash solvency (M1 > 1.0) with long-term asset fairness (M7 > 1.0).",
      status: assessment.financiallySustainable ? "healthy" : "warning",
      statusLabel: assessment.financiallySustainable ? "Sustained" : "Vulnerable",
      details: assessment.financiallySustainable 
        ? "Solvency is fully backed by consistent capital replacement (>1.0x) protecting future generations."
        : `Solvency and capex are out of balance. Current Cash Coverage is ${ratios.m1.toFixed(2)}x and Asset Replenishment is ${ratios.m7.toFixed(2)}x.`
    },
    {
      title: "Rule 2: Phantom Wealth",
      description: `High tax arrears (M2 > 15%) creating paper wealth bloated on the ledger, trapping liquidity.`,
      status: assessment.phantomWealthWarning ? "danger" : "healthy",
      statusLabel: assessment.phantomWealthWarning ? "Critical" : "Clean",
      details: assessment.phantomWealthWarning
        ? `Receivables Burden is highly elevated at ${(ratios.m2 * 100).toFixed(1)}%. Real liquidity is locked in uncollected property tax registers.`
        : `Receivables Burden is healthy at ${(ratios.m2 * 100).toFixed(1)}%, indicating pristine bad debt enforcement.`
    },
    {
      title: "Rule 3: Balanced Budget Illusion",
      description: "Displaying robust cash reserves or long-term surpluses (M10 > 3.0) while starvation capital renewal (M7 < 1.0).",
      status: assessment.balancedBudgetIllusion ? "danger" : "healthy",
      statusLabel: assessment.balancedBudgetIllusion ? "Illusion Active" : "No Illusion",
      details: assessment.balancedBudgetIllusion
        ? `Hoarding ${ratios.m10.toFixed(1)} years worth of unrestricted reserves while allowing assets to decay (M7 = ${ratios.m7.toFixed(2)}x).`
        : `No artificial surplus hoarding detected. Re-investments are proportioned to reserves.`
    },
    {
      title: "Rule 4: Structural Rigidity",
      description: "Inelastic emoluments/statutory civil service mandates (M5 > 25%) squeezing out capital operations.",
      status: assessment.structuralRigidity ? "danger" : "healthy",
      statusLabel: assessment.structuralRigidity ? "Inflexible" : "Flexible",
      details: assessment.structuralRigidity
        ? `Management fixed payroll consumes ${(ratios.m5 * 100).toFixed(1)}% of total outflows, choking municipal discretionary operations.`
        : `Payroll is well managed at ${(ratios.m5 * 100).toFixed(1)}%, allowing high operational agility.`
    },
    {
      title: "Rule 5: MPSAS 23 Accounting Anomaly",
      description: "Non-cash state infrastructure recognized as Revenue under MPSAS 23 causing inflated Operating Surplus on ledger.",
      status: assessment.mpsasAnomalies ? "warning" : "healthy",
      statusLabel: assessment.mpsasAnomalies ? "Anomaly Identified" : "Standard Ledger",
      details: assessment.mpsasAnomalies
        ? `Decoded extreme paper-asset surplus. Margin is ${(ratios.m6 * 100).toFixed(1)}% but cash didn't flow into Tunai (RM ${(variables.v1 / 1000000).toFixed(1)}M).`
        : `Accrual operating surplus is representative of standard asset balances.`
    }
  ];

  if (showOnlyResults) {
    return (
      <div className="bg-emerald-50/50 border border-emerald-100 p-6 rounded-2xl relative overflow-hidden shadow-inner">
        {/* Subtle decorative elements */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-100/50 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between gap-3 mb-4 border-b border-emerald-100 pb-3 relative z-10">
          <div className="flex items-center gap-2">
            <div className="px-2 py-1 bg-emerald-600 text-[10px] font-bold rounded uppercase tracking-tighter text-white font-mono">
              AI Interpretation
            </div>
            <span className="text-xs font-mono font-bold text-emerald-800 tracking-wider">
              Forensic Autopsy Results
            </span>
          </div>
          <button
            onClick={onRegenerate}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#d4f938] hover:bg-[#cbf130] text-[#0d4732] rounded-lg font-black text-[10px] uppercase tracking-wider transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm relative z-10"
          >
            <RefreshCw className={`w-3 h-3 ${isLoading ? "animate-spin" : ""}`} />
            {isLoading ? "Analyzing..." : "Re-Analyze"}
          </button>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-4">
            <div className="relative w-12 h-12">
              <div className="absolute inset-0 border-2 border-emerald-200 rounded-full" />
              <div className="absolute inset-0 border-2 border-t-emerald-500 rounded-full animate-spin" />
            </div>
            <div className="text-center animate-pulse">
              <p className="text-xs text-emerald-700 font-mono">Running Qualitative Analysis via Gemini...</p>
              <p className="text-[10px] text-emerald-600/70 mt-1">Parsing ratios, evaluating solvency, structures and anomalies.</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4 text-xs text-gray-800 leading-relaxed font-sans max-w-4xl relative z-10">
            {assessment.explanation.split("\n\n").map((para, pIdx) => {
              if (!para.trim()) return null;
              return (
                <p key={pIdx} className="first-letter:text-xl first-letter:font-bold first-letter:text-emerald-700 first-letter:float-left first-letter:mr-2">
                  {para.replace(/\*\*/g, "")}
                </p>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-100 rounded-xl p-6 transition-all shadow-[0_4px_20px_-4px_rgba(0,0,0,0.03)] space-y-6">
      {/* Title */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-100 pb-4">
        <div>
          <span className="text-[10px] font-mono text-emerald-600 tracking-widest uppercase flex items-center gap-1.5 font-bold">
            <Zap className="w-3.5 h-3.5" />
            AI Analytical Diagnostic Engine
          </span>
          <h2 className="text-lg font-display font-bold text-gray-900 tracking-tight mt-1">
            The Qualitative Forensic Autopsy
          </h2>
          <p className="text-[11px] text-gray-500">
            Applying the 5 strict institutional rules from legislative parameters under Akta 171 and MPSAS.
          </p>
        </div>

        {!showOnlyRules && (
          <button
            onClick={onRegenerate}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-xs transition-colors disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin text-white" : "text-emerald-100"}`} />
            {isLoading ? "Querying Gemini..." : "Trigger AI Diagnostic"}
          </button>
        )}
      </div>

      {/* Rules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {flags.map((flag, idx) => {
          const isDanger = flag.status === "danger";
          const isWarning = flag.status === "warning";

          let statusIcon = <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />;
          let cardBorder = "border-gray-100/80 hover:border-gray-200/80 bg-white";
          let badgeColor = "bg-emerald-50 text-emerald-700 border-emerald-200";

          if (isDanger) {
            statusIcon = <ShieldAlert className="w-4 h-4 text-rose-600 flex-shrink-0" />;
            cardBorder = "border-rose-200 hover:border-rose-300 bg-rose-50/50";
            badgeColor = "bg-rose-50 text-rose-700 border-rose-200";
          } else if (isWarning) {
            statusIcon = <AlertTriangle className="w-4 h-4 text-amber-500 flex-shrink-0" />;
            cardBorder = "border-amber-200 hover:border-amber-300 bg-amber-50/50";
            badgeColor = "bg-amber-50 text-amber-700 border-amber-200";
          }

          return (
            <div
              key={idx}
              className={`border rounded-xl p-4 flex flex-col justify-between transition-all shadow-sm ${cardBorder}`}
            >
              <div>
                <div className="flex justify-between items-center gap-2 mb-2">
                  <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full border ${badgeColor}`}>
                    {flag.statusLabel}
                  </span>
                  {statusIcon}
                </div>
                <h4 className="text-xs font-sans font-bold text-gray-900 line-clamp-1">{flag.title}</h4>
                <p className="text-[10px] text-gray-500 mt-1 line-clamp-3 leading-relaxed">
                  {flag.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-gray-100">
                <p className="text-[10px] text-gray-700 font-mono leading-relaxed italic bg-gray-50 p-2 rounded border border-gray-100">
                  {flag.details}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* AI Forensic Essay Box */}
      {!showOnlyRules && (
        <div className="bg-emerald-50/50 border border-emerald-100 p-6 rounded-2xl relative overflow-hidden shadow-inner">
          {/* Subtle decorative elements */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-100/50 rounded-full blur-3xl pointer-events-none" />

          <div className="flex items-center gap-3 mb-4 border-b border-emerald-100 pb-3">
            <div className="px-2 py-1 bg-emerald-600 text-[10px] font-bold rounded uppercase tracking-tighter text-white font-mono">
              AI Interpretation
            </div>
            <span className="text-xs font-mono font-bold text-emerald-800 tracking-wider">
              Forensic Autopsy Results
            </span>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <div className="relative w-12 h-12">
                <div className="absolute inset-0 border-2 border-emerald-200 rounded-full" />
                <div className="absolute inset-0 border-2 border-t-emerald-500 rounded-full animate-spin" />
              </div>
              <div className="text-center">
                <p className="text-xs text-emerald-700 font-mono animate-pulse">Running Qualitative Analysis via Gemini...</p>
                <p className="text-[10px] text-emerald-600/70 mt-1">Parsing ratios, evaluating solvency, structures and anomalies.</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-xs text-gray-800 leading-relaxed font-sans max-w-4xl">
              {/* Split paragraphs or replace markdown format to avoid breaks in style */}
              {assessment.explanation.split("\n\n").map((para, pIdx) => {
                if (!para.trim()) return null;
                return (
                  <p key={pIdx} className="first-letter:text-xl first-letter:font-bold first-letter:text-emerald-700 first-letter:float-left first-letter:mr-2">
                    {para.replace(/\*\*/g, "")}
                  </p>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
