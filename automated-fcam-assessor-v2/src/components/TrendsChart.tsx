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
import { TrendingUp, CheckSquare, Square, EyeOff } from "lucide-react";

interface TrendsChartProps {
  id?: string;
  historicalRecords: AuditRecord[];
  councilName: string;
}

type ComparisonMode = "operating_capex" | "solvency_buffer" | "dependency_tax" | "rigidity_budget" | "custom";

const ALL_RATIOS = [
  { code: "M1", label: "Strict Cash Ratio (M1)", key: "Strict Cash Ratio (M1)", color: "#059669", yAxisId: "value", isPercent: false },
  { code: "M2", label: "Receivables Burden (M2)", key: "Receivables Burden (%)", color: "#D97706", yAxisId: "percent", isPercent: true },
  { code: "M3", label: "Core Tax Reliance (M3)", key: "Core Tax Reliance (%)", color: "#DB2777", yAxisId: "percent", isPercent: true },
  { code: "M4", label: "Grant Dependency (M4)", key: "Grant Dependency (%)", color: "#7C3AED", yAxisId: "percent", isPercent: true },
  { code: "M5", label: "Personnel Cost (M5)", key: "Personnel Cost (%)", color: "#DC2626", yAxisId: "percent", isPercent: true },
  { code: "M6", label: "Operating Margin (M6)", key: "Operating Margin (%)", color: "#0D9488", yAxisId: "percent", isPercent: true },
  { code: "M7", label: "Asset Replenishment (M7)", key: "Asset Replenishment (M7)", color: "#4F46E5", yAxisId: "value", isPercent: false },
  { code: "M8", label: "Revenue Realization (M8)", key: "Revenue Realization", color: "#2563EB", yAxisId: "value", isPercent: false },
  { code: "M9", label: "Expenditure Control (M9)", key: "Expenditure Control", color: "#EA580C", yAxisId: "value", isPercent: false },
  { code: "M10", label: "Reserve Buffer (M10)", key: "Reserve Buffer (yrs)", color: "#0891B2", yAxisId: "value", isPercent: false },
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
    <div id={id} className="bg-white rounded-2xl transition-all flex flex-col justify-between min-h-[490px] space-y-6">
      
      {/* Header Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-600 font-mono flex items-center gap-1.5 leading-none">
            <TrendingUp className="w-3.5 h-3.5" />
            Longitudinal Analysis Module
          </span>
          <h3 className="text-sm font-bold uppercase tracking-widest text-gray-900 mt-2">{activeModeConfig.title}</h3>
          <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed max-w-xl">{activeModeConfig.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="text-[10px] font-bold font-mono text-gray-500 uppercase">Comparison Pivot:</label>
          <select
            value={comparisonMode}
            onChange={(e) => setComparisonMode(e.target.value as ComparisonMode)}
            className="bg-white border border-gray-200 text-xs text-gray-700 px-3 py-1.5 rounded-lg focus:outline-none focus:border-emerald-500 font-sans cursor-pointer hover:border-gray-300 shadow-sm transition-all"
          >
            <option value="operating_capex">Operating vs Capex (M6 / M7)</option>
            <option value="solvency_buffer">Solvency & Reserves (M1 / M10)</option>
            <option value="dependency_tax">Independence Level (M3 / M4)</option>
            <option value="rigidity_budget">Operating Burden (M5 / M8)</option>
            <option value="custom">Custom Selector [M1-M10 Overlay]</option>
          </select>

          <span className="text-[10px] font-bold px-3 py-1.5 bg-gray-50 rounded-lg border border-gray-200 text-gray-600 font-mono tracking-wide shadow-sm">
            {councilName.split(" ")[0]} ({aggregates?.spanYears || "Historical Cycle"})
          </span>
        </div>
      </div>

      {/* NEW INTERACTIVE CHECKLIST COMPONENT */}
      <div className="bg-gray-50/50 p-5 rounded-2xl border border-gray-100 space-y-4">
        <div className="flex items-center justify-between text-[10px] font-mono uppercase text-gray-500 tracking-wider">
          <span className="flex items-center gap-1 text-gray-600 font-bold">
            Overlay Variable Filtering Checkboxes
          </span>
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleSelectAll(true)}
              className="hover:text-emerald-600 transition-colors cursor-pointer text-[9.5px] uppercase font-bold"
            >
              Select All
            </button>
            <span className="text-gray-300">|</span>
            <button
              onClick={() => handleSelectAll(false)}
              className="hover:text-amber-600 transition-colors cursor-pointer text-[9.5px] uppercase font-bold"
            >
              Clear All
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {ALL_RATIOS.map((ratio) => {
            const isChecked = enabledRatios[ratio.code] === true;
            return (
              <button
                key={ratio.code}
                onClick={() => handleToggleRatio(ratio.code)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-left text-[10.5px] transition-all cursor-pointer select-none ${
                  isChecked
                    ? "bg-white border-gray-200 text-gray-900 shadow-sm"
                    : "bg-transparent border-transparent text-gray-500 hover:bg-white hover:border-gray-200 hover:shadow-sm"
                }`}
              >
                {isChecked ? (
                  <CheckSquare className="w-4 h-4 flex-shrink-0" style={{ color: ratio.color }} />
                ) : (
                  <Square className="w-4 h-4 flex-shrink-0 text-gray-300" />
                )}
                
                <div className="truncate flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: ratio.color, opacity: isChecked ? 1 : 0.3 }} />
                  <span className={`font-mono font-bold leading-none ${isChecked ? "text-gray-900" : "text-gray-500"}`}>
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
            <p className="text-gray-400 font-mono text-xs">No enough trend data loaded.</p>
          </div>
        ) : !hasValueRatio && !hasPercentRatio ? (
          <div className="w-full h-full flex flex-col items-center justify-center space-y-3 bg-gray-50 border border-dashed border-gray-200 rounded-2xl">
            <EyeOff className="w-8 h-8 text-gray-300" />
            <p className="text-gray-400 font-mono text-[11px] text-center max-w-sm leading-relaxed uppercase font-bold">
              No series selected. Please touch or toggle any of the M1-M10 filters above to construct the layout.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 10, right: 10, bottom: 0, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.6} />
              
              <XAxis
                dataKey="year"
                stroke="#9ca3af"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickMargin={10}
              />
              
              {/* Solvency/Reserve Axis */}
              {hasValueRatio && (
                <YAxis
                  yAxisId="value"
                  stroke="#9ca3af"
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
                  stroke="#9ca3af"
                  fontSize={10}
                  tickFormatter={(val) => `${val.toFixed(0)}%`}
                  domain={["auto", "auto"]}
                  tickLine={false}
                  axisLine={false}
                />
              )}

              <Tooltip
                contentStyle={{
                  backgroundColor: "#ffffff",
                  borderColor: "#f3f4f6",
                  borderRadius: "12px",
                  fontSize: "11px",
                  boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)"
                }}
                labelClassName="text-gray-900 font-bold mb-2 pb-2 border-b border-gray-100"
              />
              
              <Legend
                verticalAlign="bottom"
                height={36}
                iconType="circle"
                fontSize={11}
                wrapperStyle={{
                  paddingTop: "15px",
                  fontSize: "11px",
                  fontWeight: 600,
                  color: "#4b5563"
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
                    dot={{ r: 4.5, strokeWidth: 1.5, fill: "#fff" }}
                    activeDot={{ r: 6.5, strokeWidth: 0 }}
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
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4 pt-5 border-t border-gray-100 w-full text-xs font-mono">
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 flex flex-col justify-between shadow-sm">
            <span className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">Historical Lifespan</span>
            <span className="text-gray-900 font-bold mt-2 uppercase">{aggregates.spanYears}</span>
          </div>
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 flex flex-col justify-between shadow-sm">
            <span className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">Avg Cash Solvency (M1)</span>
            <span className="text-emerald-700 font-black mt-2">{aggregates.avgM1.toFixed(2)}x</span>
          </div>
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 flex flex-col justify-between shadow-sm">
            <span className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">Avg Tax Receivables (M2)</span>
            <span className="text-amber-600 font-black mt-2">{(aggregates.avgM2 * 100).toFixed(1)}%</span>
          </div>
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 flex flex-col justify-between shadow-sm">
            <span className="text-[9px] text-gray-500 uppercase tracking-widest font-bold">Avg Asset Replenish (M7)</span>
            <span className={`font-black mt-2 ${aggregates.avgM7 >= 1.0 ? "text-emerald-700" : "text-rose-600"}`}>
              {aggregates.avgM7.toFixed(2)}x
            </span>
          </div>
          <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 flex flex-col justify-between col-span-2 md:col-span-1 shadow-sm">
            <span className="text-[9px] text-emerald-800/70 uppercase tracking-widest font-bold">Revenue Growth</span>
            <span className={`font-black mt-2 ${aggregates.revChange >= 0 ? "text-emerald-700" : "text-rose-600"}`}>
              {aggregates.revChange >= 0 ? "+" : ""}{aggregates.revChange.toFixed(1)}%
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
