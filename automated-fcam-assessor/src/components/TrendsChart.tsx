/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";
import { AuditRecord } from "../types";
import { TrendingUp, CheckSquare, Square, Eye, EyeOff } from "lucide-react";

interface TrendsChartProps {
  id?: string;
  historicalRecords: AuditRecord[];
  councilName: string;
}

type ComparisonMode = "operating_capex" | "solvency_buffer" | "dependency_tax" | "rigidity_budget" | "custom";

const ALL_RATIOS = [
  { code: "M1", label: "Strict Cash Ratio (M1)", key: "Strict Cash Ratio (M1)", color: "#10B981", yAxisId: "value", isPercent: false },
  { code: "M2", label: "Receivables Burden (M2)", key: "Receivables Burden (%)", color: "#F59E0B", yAxisId: "percent", isPercent: true },
  { code: "M3", label: "Core Tax Reliance (M3)", key: "Core Tax Reliance (%)", color: "#EC4899", yAxisId: "percent", isPercent: true },
  { code: "M4", label: "Grant Dependency (M4)", key: "Grant Dependency (%)", color: "#8B5CF6", yAxisId: "percent", isPercent: true },
  { code: "M5", label: "Personnel Cost (M5)", key: "Personnel Cost (%)", color: "#EF4444", yAxisId: "percent", isPercent: true },
  { code: "M6", label: "Operating Margin (M6)", key: "Operating Margin (%)", color: "#14B8A6", yAxisId: "percent", isPercent: true },
  { code: "M7", label: "Asset Replenishment (M7)", key: "Asset Replenishment (M7)", color: "#6366F1", yAxisId: "value", isPercent: false },
  { code: "M8", label: "Revenue Realization (M8)", key: "Revenue Realization", color: "#3B82F6", yAxisId: "value", isPercent: false },
  { code: "M9", label: "Expenditure Control (M9)", key: "Expenditure Control", color: "#F97316", yAxisId: "value", isPercent: false },
  { code: "M10", label: "Reserve Buffer (M10)", key: "Reserve Buffer (yrs)", color: "#06B6D4", yAxisId: "value", isPercent: false },
];

export function TrendsChart({ id, historicalRecords, councilName }: TrendsChartProps) {
  const [comparisonMode, setComparisonMode] = useState<ComparisonMode>("operating_capex");

  // Explicit tracking for each ratio's visibility on the chart
  const [enabledRatios, setEnabledRatios] = useState<Record<string, boolean>>({
    M1: false,
    M2: false,
    M3: false,
    M4: false,
    M5: false,
    M6: true,
    M7: true,
    M8: false,
    M9: false,
    M10: false,
  });

  // Synchronize manual ratio checkboxes with pre-set comparison pivots
  useEffect(() => {
    if (comparisonMode === "operating_capex") {
      setEnabledRatios({
        M1: false, M2: false, M3: false, M4: false, M5: false,
        M6: true, M7: true, M8: false, M9: false, M10: false
      });
    } else if (comparisonMode === "solvency_buffer") {
      setEnabledRatios({
        M1: true, M2: false, M3: false, M4: false, M5: false,
        M6: false, M7: false, M8: false, M9: false, M10: true
      });
    } else if (comparisonMode === "dependency_tax") {
      setEnabledRatios({
        M1: false, M2: false, M3: true, M4: true, M5: false,
        M6: false, M7: false, M8: false, M9: false, M10: false
      });
    } else if (comparisonMode === "rigidity_budget") {
      setEnabledRatios({
        M1: false, M2: false, M3: false, M4: false, M5: true,
        M6: false, M7: false, M8: true, M9: false, M10: false
      });
    }
  }, [comparisonMode]);

  // Filter historical records for this specific council
  const filtered = useMemo(() => {
    return historicalRecords
      .filter((r) => r.councilName === councilName)
      // Sort chronologically
      .sort((a, b) => a.year - b.year);
  }, [historicalRecords, councilName]);

  // Map to recharts model
  const chartData = useMemo(() => {
    return filtered.map((r) => ({
      year: r.year,
      "Strict Cash Ratio (M1)": parseFloat(r.ratios.m1.toFixed(3)),
      "Receivables Burden (%)": parseFloat((r.ratios.m2 * 100).toFixed(1)),
      "Core Tax Reliance (%)": parseFloat((r.ratios.m3 * 100).toFixed(1)),
      "Grant Dependency (%)": parseFloat((r.ratios.m4 * 100).toFixed(1)),
      "Personnel Cost (%)": parseFloat((r.ratios.m5 * 100).toFixed(1)),
      "Operating Margin (%)": parseFloat((r.ratios.m6 * 100).toFixed(1)),
      "Asset Replenishment (M7)": parseFloat(r.ratios.m7.toFixed(2)),
      "Revenue Realization": parseFloat(r.ratios.m8.toFixed(2)),
      "Expenditure Control": parseFloat(r.ratios.m9.toFixed(2)),
      "Reserve Buffer (yrs)": parseFloat(r.ratios.m10.toFixed(2)),
      raw: r
    }));
  }, [filtered]);

  // Aggregate multi-year analysis metrics
  const aggregates = useMemo(() => {
    if (filtered.length === 0) return null;
    const count = filtered.length;
    
    const sumM1 = filtered.reduce((s, r) => s + r.ratios.m1, 0);
    const sumM2 = filtered.reduce((s, r) => s + r.ratios.m2, 0);
    const sumM6 = filtered.reduce((s, r) => s + r.ratios.m6, 0);
    const sumM7 = filtered.reduce((s, r) => s + r.ratios.m7, 0);
    const sumM10 = filtered.reduce((s, r) => s + r.ratios.m10, 0);

    const firstYear = filtered[0];
    const lastYear = filtered[count - 1];
    
    // Revenue compound growth
    const firstRev = firstYear.variables.v4 || 1;
    const lastRev = lastYear.variables.v4 || 1;
    const totalRevChangePct = ((lastRev - firstRev) / firstRev) * 100;

    return {
      avgM1: sumM1 / count,
      avgM2: sumM2 / count,
      avgM6: sumM6 / count,
      avgM7: sumM7 / count,
      avgM10: sumM10 / count,
      revChange: totalRevChangePct,
      spanYears: `${firstYear.year} - ${lastYear.year}`
    };
  }, [filtered]);

  const activeModeConfig = useMemo(() => {
    switch (comparisonMode) {
      case "solvency_buffer":
        return {
          title: "Cash Solvency & Unrestricted Reserves",
          subtitle: "Mapping day-to-day liquidity (M1) against core accumulative savings safety levels (M10)."
        };
      case "dependency_tax":
        return {
          title: "Revenue Basis & Financial Independence",
          subtitle: "Weighing autonomous municipal tax collection (M3) versus external state grant reliance (M4)."
        };
      case "rigidity_budget":
        return {
          title: "Operational Costs vs. Forecasting Accuracy",
          subtitle: "Tracking fixed civil staff emolument ratios (M5) against annual revenue compliance targets (M8)."
        };
      case "custom":
        return {
          title: "Custom Analytical Mixed Series Plot",
          subtitle: "Toggle specific ratios (M1-M10) below to compare multi-dimensional indicators dynamically."
        };
      case "operating_capex":
      default:
        return {
          title: "Operating Margin vs. Asset Replenishment",
          subtitle: "Contrasting the True Operating Margin (M6) against the Asset Replenishment (M7) over physical lifespan."
        };
    }
  }, [comparisonMode]);

  // Handle manual changes to checkboxes
  const handleToggleRatio = (code: string) => {
    setComparisonMode("custom"); // Override standard curated select box
    setEnabledRatios((prev) => ({
      ...prev,
      [code]: !prev[code],
    }));
  };

  const handleSelectAll = (select: boolean) => {
    setComparisonMode("custom");
    const updated: Record<string, boolean> = {};
    ALL_RATIOS.forEach((r) => {
      updated[r.code] = select;
    });
    setEnabledRatios(updated);
  };

  // Determine which Y-axis to render
  const hasValueRatio = ALL_RATIOS.some((r) => enabledRatios[r.code] && !r.isPercent);
  const hasPercentRatio = ALL_RATIOS.some((r) => enabledRatios[r.code] && r.isPercent);

  return (
    <div id={id} className="bg-slate-900/30 border border-slate-800 rounded-2xl p-6 transition-all hover:border-slate-700 shadow-lg flex flex-col justify-between min-h-[490px] space-y-6">
      
      {/* Header Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-slate-800/60 pb-4">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-blue-400 font-mono flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            Longitudinal Analysis Module
          </span>
          <h3 className="text-sm font-bold uppercase tracking-widest text-slate-200 mt-1">{activeModeConfig.title}</h3>
          <p className="text-[11px] text-slate-400 mt-1 leading-relaxed max-w-xl">{activeModeConfig.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="text-[10px] font-bold font-mono text-slate-500 uppercase">Comparison Pivot:</label>
          <select
            value={comparisonMode}
            onChange={(e) => setComparisonMode(e.target.value as ComparisonMode)}
            className="bg-slate-950 border border-slate-800 text-xs text-slate-200 px-3 py-1.5 rounded focus:outline-none focus:border-blue-500 font-sans cursor-pointer hover:border-slate-700"
          >
            <option value="operating_capex">Operating vs Capex (M6 / M7)</option>
            <option value="solvency_buffer">Solvency & Reserves (M1 / M10)</option>
            <option value="dependency_tax">Independence Level (M3 / M4)</option>
            <option value="rigidity_budget">Operating Burden (M5 / M8)</option>
            <option value="custom">Custom Selector [M1-M10 Overlay]</option>
          </select>

          <span className="text-[10px] font-semibold px-3 py-1.5 bg-slate-950 rounded border border-slate-800 text-slate-400 font-mono tracking-wide">
            {councilName.split(" ")[0]} ({aggregates?.spanYears || "Historical Cycle"})
          </span>
        </div>
      </div>

      {/* NEW INTERACTIVE CHECKLIST COMPONENT */}
      <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/60 space-y-3">
        <div className="flex items-center justify-between text-[10px] font-mono uppercase text-slate-500 tracking-wider">
          <span className="flex items-center gap-1 text-slate-400 font-semibold">
            Overlay Variable Filtering Checkboxes
          </span>
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => handleSelectAll(true)}
              className="hover:text-blue-400 transition-colors cursor-pointer text-[9.5px] uppercase font-bold"
            >
              Select All
            </button>
            <span className="text-slate-700">|</span>
            <button
              onClick={() => handleSelectAll(false)}
              className="hover:text-rose-400 transition-colors cursor-pointer text-[9.5px] uppercase font-bold"
            >
              Clear All
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {ALL_RATIOS.map((ratio) => {
            const isChecked = enabledRatios[ratio.code] === true;
            return (
              <button
                key={ratio.code}
                onClick={() => handleToggleRatio(ratio.code)}
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-left text-[10.5px] transition-all cursor-pointer select-none ${
                  isChecked
                    ? "bg-slate-900 border-slate-700 text-slate-200"
                    : "bg-slate-950/20 border-slate-900 text-slate-550 hover:bg-slate-900/40 hover:border-slate-800"
                }`}
              >
                {isChecked ? (
                  <CheckSquare className="w-3.5 h-3.5 flex-shrink-0" style={{ color: ratio.color }} />
                ) : (
                  <Square className="w-3.5 h-3.5 flex-shrink-0 text-slate-600" />
                )}
                
                <div className="truncate flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: ratio.color }} />
                  <span className={`font-mono font-bold leading-none ${isChecked ? "text-slate-200" : "text-slate-500"}`}>
                    {ratio.code}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Multi-Year Chart */}
      <div className="w-full h-80">
        {chartData.length === 0 ? (
          <div className="w-full h-full flex items-center justify-center">
            <p className="text-slate-500 font-mono text-xs">No enough trend data loaded.</p>
          </div>
        ) : !hasValueRatio && !hasPercentRatio ? (
          <div className="w-full h-full flex flex-col items-center justify-center space-y-2 bg-slate-950/20 border border-slate-850 rounded-lg">
            <EyeOff className="w-8 h-8 text-slate-600" />
            <p className="text-slate-500 font-mono text-[11px] text-center max-w-xs leading-relaxed uppercase">
              No series selected. Please touch or toggle any of the M1-M10 filters above to construct the layout.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 10, right: 10, bottom: 0, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" opacity={0.6} />
              
              <XAxis
                dataKey="year"
                stroke="#64748B"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              
              {/* Solvency/Reserve Axis */}
              {hasValueRatio && (
                <YAxis
                  yAxisId="value"
                  stroke="#94A3B8"
                  fontSize={10}
                  tickFormatter={(val) => `${val.toFixed(1)}`}
                  domain={[0, "auto"]}
                  tickLine={false}
                  axisLine={false}
                />
              )}

              {/* Percentage Axis */}
              {hasPercentRatio && (
                <YAxis
                  yAxisId="percent"
                  orientation="right"
                  stroke="#94A3B8"
                  fontSize={10}
                  tickFormatter={(val) => `${val.toFixed(0)}%`}
                  domain={["auto", "auto"]}
                  tickLine={false}
                  axisLine={false}
                />
              )}

              <Tooltip
                contentStyle={{
                  backgroundColor: "#020617",
                  borderColor: "#1E293B",
                  borderRadius: "8px",
                  fontSize: "11px",
                  boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.5)"
                }}
                labelClassName="text-slate-200 font-semibold mb-1"
              />
              
              <Legend
                verticalAlign="bottom"
                height={36}
                iconType="circle"
                fontSize={11}
                wrapperStyle={{
                  paddingTop: "15px",
                  fontSize: "11px"
                }}
              />

              {/* Dynamic rendering of only checked lines */}
              {ALL_RATIOS.map((ratio) => {
                const isActive = enabledRatios[ratio.code] === true;
                if (!isActive) return null;

                return (
                  <Line
                    key={ratio.code}
                    yAxisId={ratio.yAxisId}
                    type="monotone"
                    dataKey={ratio.key}
                    stroke={ratio.color}
                    strokeWidth={3}
                    dot={{ r: 4.5, strokeWidth: 1 }}
                    activeDot={{ r: 6.5 }}
                    name={ratio.label}
                  />
                );
              })}
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Structured Aggregate Analysis Summary */}
      {aggregates && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 pt-4 border-t border-slate-900/60 w-full text-xs font-mono">
          <div className="bg-slate-950/40 p-2.5 rounded border border-slate-800/50 flex flex-col justify-between">
            <span className="text-[8px] text-slate-500 uppercase tracking-wider">Historical Lifespan</span>
            <span className="text-slate-200 font-bold mt-1 uppercase">{aggregates.spanYears}</span>
          </div>
          <div className="bg-slate-950/40 p-2.5 rounded border border-slate-800/50 flex flex-col justify-between">
            <span className="text-[8px] text-slate-500 uppercase tracking-wider">Avg Cash Solvency (M1)</span>
            <span className="text-emerald-400 font-bold mt-1">{aggregates.avgM1.toFixed(2)}x</span>
          </div>
          <div className="bg-slate-950/40 p-2.5 rounded border border-slate-800/50 flex flex-col justify-between">
            <span className="text-[8px] text-slate-500 uppercase tracking-wider">Avg Tax Receivables (M2)</span>
            <span className="text-amber-400 font-bold mt-1">{(aggregates.avgM2 * 100).toFixed(1)}%</span>
          </div>
          <div className="bg-slate-950/40 p-2.5 rounded border border-slate-800/50 flex flex-col justify-between">
            <span className="text-[8px] text-slate-500 uppercase tracking-wider">Avg Asset Replenish (M7)</span>
            <span className={`font-bold mt-1 ${aggregates.avgM7 >= 1.0 ? "text-emerald-400" : "text-rose-400"}`}>
              {aggregates.avgM7.toFixed(2)}x
            </span>
          </div>
          <div className="bg-slate-950/40 p-2.5 rounded border border-slate-800/50 flex flex-col justify-between col-span-2 md:col-span-1">
            <span className="text-[8px] text-slate-500 uppercase tracking-wider">Revenue Growth Trajectory</span>
            <span className={`font-bold mt-1 ${aggregates.revChange >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
              {aggregates.revChange >= 0 ? "+" : ""}{aggregates.revChange.toFixed(1)}%
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
