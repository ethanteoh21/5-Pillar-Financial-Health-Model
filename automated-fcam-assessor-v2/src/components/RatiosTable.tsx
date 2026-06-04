/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { FCAMRatios } from "../types";
import { AlertCircle, CheckCircle, HelpCircle } from "lucide-react";
import { PerformanceSparkline } from "./PerformanceSparkline";

interface RatiosTableProps {
  id?: string;
  ratios: FCAMRatios;
  peerAverages?: FCAMRatios | null;
  showPeerComparison?: boolean;
  searchQuery?: string;
  historicalRatiosList?: FCAMRatios[];
}

export function RatiosTable({
  id,
  ratios,
  peerAverages,
  showPeerComparison = false,
  searchQuery = "",
  historicalRatiosList = []
}: RatiosTableProps) {
  const getStatus = (code: string, value: number) => {
    switch (code) {
      case "M1":
        return value >= 1.0 ? "HEALTHY" : value < 0.6 ? "CRITICAL" : "VULNERABLE";
      case "M2":
        return value <= 0.15 ? "HEALTHY" : value > 0.25 ? "CRITICAL" : "VULNERABLE";
      case "M5":
        return value <= 0.25 ? "HEALTHY" : "VULNERABLE";
      case "M6":
        return value >= 0 ? "HEALTHY" : "CRITICAL";
      case "M7":
        return value >= 1.0 ? "HEALTHY" : value < 0.3 ? "CRITICAL" : "VULNERABLE";
      case "M10":
        return value >= 2.0 ? "HEALTHY" : "VULNERABLE";
      default:
        return "STABLE";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "HEALTHY":
        return "text-emerald-700 bg-emerald-50 border-emerald-200";
      case "CRITICAL":
        return "text-rose-700 bg-rose-50 border-rose-200";
      case "VULNERABLE":
        return "text-amber-700 bg-amber-50 border-amber-200";
      default:
        return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  const formatRatio = (code: string, val: number) => {
    if (isNaN(val) || val === Infinity || val === undefined) return "N/A";
    const percentageRatios = ["M2", "M3", "M4", "M5", "M6"];
    if (percentageRatios.includes(code)) {
      return `${(val * 100).toFixed(1)}%`;
    }
    if (code === "M10") {
      return `${val.toFixed(2)} Years`;
    }
    return `${val.toFixed(2)}x`;
  };

  let columns = [
    {
      pillar: "Pillar 1: Solvency & Credit Risk",
      metrics: [
        { code: "M1", title: "Strict Cash Ratio", formula: "Cash / Current Liabilities", target: ">= 1.0x", value: ratios.m1, desc: "Ruthless measure of immediate crisis liquidity. Discards illiquid tax arrears." },
        { code: "M2", title: "Receivables Burden", formula: "Tax Arrears / Revenue", target: "<= 15%", value: ratios.m2, desc: "Reveals 'phantom wealth' uncollected property taxes inflating ledger." }
      ]
    },
    {
      pillar: "Pillar 2: Revenue Autonomy & Structure",
      metrics: [
        { code: "M3", title: "Core Tax Reliance", formula: "Assessment Tax / Revenue", target: "High (> 35%)", value: ratios.m3, desc: "How much predictable, organic assessment tax the council relies on." },
        { code: "M4", title: "Grant Dependency", formula: "Grants / Revenue", target: "Low (< 25%)", value: ratios.m4, desc: "Vulnerability to central funding or MARRIS roads grant contraction." }
      ]
    },
    {
      pillar: "Pillar 3: Cost Rigidity & Efficiency",
      metrics: [
        { code: "M5", title: "Personnel Burden", formula: "Emoluments / Expenditures", target: "<= 25%", value: ratios.m5, desc: "Fixed-cost rigidity of statutory civil service mandates crowding out community funds." },
        { code: "M6", title: "True Operating Margin", formula: "Surplus / Revenue", target: "Positive (> 0%)", value: ratios.m6, desc: "Accrual profitability including asset depreciation wear-and-tear." }
      ]
    },
    {
      pillar: "Pillar 4: Capital Asset Health",
      metrics: [
        { code: "M7", title: "Asset Replenishment", formula: "CAPEX / Depreciation", target: ">= 1.0x", value: ratios.m7, desc: "Checks for balanced budget illusion: whether council is replacing assets faster than they rot." }
      ]
    },
    {
      pillar: "Pillar 5: Budgetary Competence & Safety",
      metrics: [
        { code: "M8", title: "Revenue Realization", formula: "Actual Revenue / Budget", target: "~ 1.0x", value: ratios.m8, desc: "Forecasting accuracy; over 1.0 indicates highly conservative estimating prudence." },
        { code: "M9", title: "Expenditure Control", formula: "Actual Exp / Budget", target: "~ 1.0x (<= 1.0)", value: ratios.m9, desc: "Audit control; breaching 1.1x indicates failure in cost-containment or departmental planning." },
        { code: "M10", title: "Reserve Buffer Ratio", formula: "Reserves / Operating Expenditures", target: ">= 3.0 years", value: ratios.m10, desc: "How many years of total revenue drop-off the accumulated equity can fund." }
      ]
    }
  ];

  if (searchQuery.trim().length > 0) {
    const query = searchQuery.toLowerCase();
    columns = columns.map(group => {
      const filteredMetrics = group.metrics.filter(m => 
        m.code.toLowerCase().includes(query) || 
        m.title.toLowerCase().includes(query) || 
        m.desc.toLowerCase().includes(query) ||
        group.pillar.toLowerCase().includes(query)
      );
      return { ...group, metrics: filteredMetrics };
    }).filter(group => group.metrics.length > 0);
  }

  return (
    <div id={id} className="bg-white border-none rounded-xl p-0 transition-all space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-3 pt-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-700 font-mono">Deterministic Ratios Table</span>
          <h3 className="text-sm font-bold uppercase tracking-widest text-gray-900 mt-1">Structured 5-Pillar Scorecard</h3>
          <p className="text-[11px] text-gray-500 mt-1">Detailed overview of calculated ratios compared against strict benchmarks.</p>
        </div>
        {showPeerComparison && (
          <div className="bg-emerald-50 border border-emerald-100 text-[10px] font-mono text-emerald-700 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Peer Comparison Column Active
          </div>
        )}
      </div>

      <div className="overflow-x-auto w-full">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-gray-100 text-gray-400 font-mono text-[10px] uppercase">
              <th className="py-2.5 px-3">Code</th>
              <th className="py-2.5 px-3">Metric Description</th>
              <th className="py-2.5 px-3">Mathematical Formula</th>
              <th className="py-2.5 px-3 text-right">Target</th>
              <th className="py-2.5 px-3 text-right">Trend (3Y)</th>
              <th className="py-2.5 px-3 text-right">Calculated Score</th>
              {showPeerComparison && (
                <th className="py-2.5 px-3 text-right text-emerald-600">Peer Average</th>
              )}
              <th className="py-2.5 px-3 text-right">Evaluation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {columns.length === 0 ? (
              <tr>
                <td colSpan={showPeerComparison ? 8 : 7} className="py-8 text-center text-gray-400 font-mono text-xs">
                  No metrics matched your search.
                </td>
              </tr>
            ) : null}
            {columns.map((group, groupIdx) => (
              <React.Fragment key={groupIdx}>
                {/* Pillar Header Row */}
                <tr className="bg-gray-50/50 font-mono text-[10px] text-gray-500 tracking-wider border-y border-gray-100">
                  <td colSpan={showPeerComparison ? 8 : 7} className="py-1.5 px-3 font-semibold text-gray-700">
                    {group.pillar}
                  </td>
                </tr>


                {group.metrics.map((metric, mIdx) => {
                  const status = getStatus(metric.code, metric.value);
                  const statusClass = getStatusColor(status);

                  return (
                    <tr key={mIdx} className="hover:bg-gray-50 transition-colors group/row">
                      <td className="py-3 px-3 font-mono font-bold text-gray-500">{metric.code}</td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5 relative">
                          <div className="font-semibold text-gray-900">{metric.title}</div>
                          
                          {/* Info-tooltip marker */}
                          <div className="relative group/tooltip inline-block">
                            <HelpCircle className="w-3.5 h-3.5 text-gray-400 hover:text-emerald-700 cursor-help transition-all" />
                            <div className="absolute left-6 bottom-4 invisible group-hover/tooltip:visible bg-white border border-gray-100 text-[10.5px] text-gray-600 rounded-lg p-3.5 z-50 w-64 md:w-72 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] transition-all font-sans text-left normal-case leading-relaxed">
                              <span className="text-emerald-700 font-mono font-bold uppercase tracking-wider block text-[9px] mb-1">Mathematical Formula</span>
                              <code className="block bg-gray-50 px-2 py-1 rounded border border-gray-100 font-mono text-[9.5px] text-gray-800 mb-2 leading-tight">
                                {metric.formula}
                              </code>
                              <span className="text-gray-500 font-bold block text-[9px] uppercase tracking-wider mb-0.5">Why this matters:</span>
                              <p className="text-gray-600 text-[10px] leading-snug">{metric.desc}</p>
                            </div>
                          </div>
                        </div>
                        <div className="text-[10px] text-gray-500 font-sans leading-normal max-w-sm mt-0.5">
                          {metric.desc}
                        </div>
                      </td>
                      <td className="py-3 px-3 font-mono text-gray-400 text-[10px]">{metric.formula}</td>
                      <td className="py-3 px-3 text-right font-mono text-gray-500">{metric.target}</td>
                      <td className="py-3 px-3">
                        <div className="flex justify-end">
                          <PerformanceSparkline 
                            values={historicalRatiosList.map(r => (r as any)[metric.code.toLowerCase()]).filter(v => v !== undefined && v !== null && !isNaN(v))}
                          />
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-extrabold text-gray-900 text-sm">
                        {formatRatio(metric.code, metric.value)}
                      </td>
                      {showPeerComparison && (
                        <td className="py-3 px-3 text-right font-mono text-emerald-600 text-xs font-semibold">
                          {peerAverages ? formatRatio(metric.code, (peerAverages as any)[metric.code.toLowerCase()]) : "N/A"}
                        </td>
                      )}
                      <td className="py-3 px-3 text-right">
                        <span className={`inline-block font-mono text-[9px] font-bold px-2 py-0.5 rounded border ${statusClass}`}>
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
