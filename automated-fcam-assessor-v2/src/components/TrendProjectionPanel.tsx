import React, { useMemo } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { AlertCircle, TrendingUp, TrendingDown } from "lucide-react";
import { AuditRecord } from "../types";

interface TrendProjectionPanelProps {
  selectedCouncil: string;
  records: AuditRecord[];
}

interface RegressionResult {
  slope: number;
  intercept: number;
  chartData: {
    year: string;
    actualValue?: number | null;
    projectedValue?: number | null;
  }[];
}

const METRIC_DEFS = [
  {
    code: "M1",
    name: "Solvency (Strict Cash Ratio)",
    color: "#1A56DB", // Cobalt
    format: "ratio"
  },
  {
    code: "M6",
    name: "True Operating Margin",
    color: "#7C3AED", // Violet
    format: "percent"
  },
  {
    code: "M7",
    name: "Asset Replenishment",
    color: "#D97706", // Amber
    format: "ratio"
  },
  {
    code: "M10",
    name: "Fiscal Reserve Buffer",
    color: "#059669", // Emerald
    format: "years"
  }
];

export function TrendProjectionPanel({ selectedCouncil, records }: TrendProjectionPanelProps) {
  // Get historical data points for the selected council (sorted by year)
  const councilHistory = useMemo(() => {
    return records
      .filter((r) => r.councilName === selectedCouncil)
      .sort((a, b) => a.year - b.year);
  }, [selectedCouncil, records]);

  // Perform linear regression and return dataset for each metric
  const projections = useMemo(() => {
    const results: Record<string, RegressionResult> = {};

    if (councilHistory.length < 2) return null;

    METRIC_DEFS.forEach(({ code, format }) => {
      const xVals = councilHistory.map((r) => r.year);
      const yVals = councilHistory.map((r) => {
        const cCode = code.toLowerCase();
        return r.ratios[cCode as keyof typeof r.ratios] || 0;
      });

      const n = xVals.length;

      // Calculate Sums for Least-squares
      let sumX = 0;
      let sumY = 0;
      let sumXY = 0;
      let sumX2 = 0;

      for (let i = 0; i < n; i++) {
        sumX += xVals[i];
        sumY += yVals[i];
        sumXY += xVals[i] * yVals[i];
        sumX2 += xVals[i] * xVals[i];
      }

      const denominator = n * sumX2 - sumX * sumX;
      // Safeguard division by zero
      const slope = denominator !== 0 ? (n * sumXY - sumX * sumY) / denominator : 0;
      const intercept = (sumY - slope * sumX) / n;

      // Predict for 2024 and 2025
      const predict = (year: number) => slope * year + intercept;

      // Build consolidated chart data
      const chartData: any[] = [];

      // Actual points (2019-2023)
      councilHistory.forEach((r, idx) => {
        const yr = r.year;
        const val = yVals[idx];
        chartData.push({
          year: yr.toString(),
          actualValue: val,
          projectedValue: yr === 2023 ? val : null // link projection starts at last actual
        });
      });

      // Forward projections (2024-2025)
      [2024, 2025].forEach((yr) => {
        const predVal = predict(yr);
        // Ensure ratio and year reserves don't fall below absolute zero for physical reality
        const absoluteClampedValue = (format === "ratio" || format === "years") ? Math.max(0, predVal) : predVal;

        chartData.push({
          year: yr.toString(),
          actualValue: null,
          projectedValue: absoluteClampedValue
        });
      });

      results[code] = {
        slope,
        intercept,
        chartData
      };
    });

    return results;
  }, [councilHistory]);

  if (councilHistory.length < 3 || !projections) {
    return (
      <div className="mt-8 bg-surface-card p-6 border border-border-subtle rounded-xl text-center text-xs text-ink-muted">
        Forward projections require at least 3 historical data log points. Scan more reports to unlock forecasting.
      </div>
    );
  }

  return (
    <div id="trend-projection-panel-container" className="mt-8">
      {/* Heading Block */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <TrendingUp className="w-5 h-5 text-navy" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-ink-heading">
            FORWARD INDICATORS (MODEL PROJECTION)
          </h3>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-status-amber-bg/60 border border-status-amber-border text-status-amber-text rounded-full text-[10.5px] font-bold tracking-tight select-none">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>Not audited figures — model extrapolation only</span>
        </div>
      </div>

      {/* Grid of Sparklines */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {METRIC_DEFS.map(({ code, name, color, format }) => {
          const mData = projections[code];
          if (!mData) return null;

          const isImproving = mData.slope >= 0;

          // Build custom label
          let trajText = "";
          let trajClass = "";

          if (isImproving) {
            trajText = "↑ Improving trajectory";
            trajClass = "text-status-green-text bg-status-green-bg/50 border-status-green-border";
          } else {
            trajText = "↓ Deteriorating trajectory";
            trajClass = "text-status-red-text bg-status-red-bg/50 border-status-red-border";
          }

          // Fetch 2025 predicted value
          const pred2025Item = mData.chartData.find((d) => d.year === "2025");
          const pred2025 = pred2025Item?.projectedValue ?? 0;
          let formatted2025 = "";
          if (format === "percent") {
            formatted2025 = `${(pred2025 * 100).toFixed(1)}%`;
          } else if (format === "years") {
            formatted2025 = `${pred2025.toFixed(2)} Yrs`;
          } else {
            formatted2025 = `${pred2025.toFixed(2)}x`;
          }

          return (
            <div
              key={code}
              className="bg-surface-card border border-border-subtle hover:border-border-strong rounded-xl p-4.5 flex flex-col justify-between shadow-xs transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10px] font-extrabold text-navy font-mono-data bg-surface-base px-1.5 py-0.5 rounded border border-border-subtle">
                    {code}
                  </span>
                  <span className="text-[10.5px] font-mono-data font-bold text-ink-muted">
                    Est. 2025: <span className="text-ink-heading font-extrabold">{formatted2025}</span>
                  </span>
                </div>
                
                <h4 className="text-xs font-semibold text-ink-heading tracking-tight leading-tight line-clamp-1 h-4" title={name}>
                  {name}
                </h4>
              </div>

              {/* Sparkline Canvas Chart */}
              <div className="w-full h-20 my-3.5">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={mData.chartData}
                    margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
                  >
                    <XAxis
                      dataKey="year"
                      hide
                    />
                    <YAxis
                      domain={["auto", "auto"]}
                      hide
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const yr = payload[0].payload.year;
                          const act = payload[0].payload.actualValue;
                          const proj = payload[0].payload.projectedValue;
                          const rawVal = act !== null && act !== undefined ? act : proj;
                          
                          let labelVal = "";
                          if (format === "percent") {
                            labelVal = `${(Number(rawVal) * 100).toFixed(1)}%`;
                          } else if (format === "years") {
                            labelVal = `${Number(rawVal).toFixed(2)} Yrs`;
                          } else {
                            labelVal = `${Number(rawVal).toFixed(2)}x`;
                          }

                          return (
                            <div className="bg-navy text-white text-[9px] font-mono-data px-2 py-1 rounded shadow border border-navy-dark select-none">
                              {yr}: {labelVal} {act !== null && act !== undefined ? "" : "(Extrap.)"}
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    {/* Actual solid line (2019-2023) */}
                    <Line
                      type="monotone"
                      dataKey="actualValue"
                      stroke={color}
                      strokeWidth={2.5}
                      dot={{ r: 2.5, stroke: color, strokeWidth: 1, fill: "#fff" }}
                      activeDot={{ r: 4 }}
                      connectNulls={false}
                    />
                    {/* Projected dashed line (2023-2025) */}
                    <Line
                      type="monotone"
                      dataKey="projectedValue"
                      stroke={color}
                      strokeWidth={2}
                      strokeDasharray="4 4"
                      strokeOpacity={0.65}
                      dot={{ r: 2.5, stroke: color, strokeWidth: 1, fill: "transparent" }}
                      activeDot={{ r: 4 }}
                      connectNulls={true}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Trajectory pill at bottom */}
              <div className={`mt-1 py-1 px-2 text-center rounded border text-[10px] font-bold ${trajClass}`}>
                {trajText}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}export default TrendProjectionPanel;
