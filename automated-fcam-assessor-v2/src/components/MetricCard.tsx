import React from "react";

interface MetricCardProps {
  code: string;
  name: string;
  value: number;
  format: "ratio" | "percent" | "years";
  direction: "higher_better" | "lower_better";
  pillar: string;
  benchmark: string;
  status: "healthy" | "caution" | "warning";
}

export function MetricCard({
  code,
  name,
  value,
  format,
  direction,
  pillar,
  benchmark,
  status
}: MetricCardProps) {
  // Determine top accent bar color by pillar
  let accentColorClass = "bg-cobalt";
  const pLower = pillar.toLowerCase();
  if (pLower.includes("liquidity") || pLower.includes("pillar i")) {
    accentColorClass = "bg-cobalt";
  } else if (pLower.includes("revenue") || pLower.includes("pillar ii")) {
    accentColorClass = "bg-teal";
  } else if (pLower.includes("expenditure") || pLower.includes("pillar iii")) {
    accentColorClass = "bg-[#7C3AED]"; // violet
  } else if (pLower.includes("capital") || pLower.includes("pillar iv")) {
    accentColorClass = "bg-[#D97706]"; // amber
  } else if (pLower.includes("fiscal") || pLower.includes("pillar v")) {
    accentColorClass = "bg-[#059669]"; // emerald
  }

  // Determine status styles
  let valueColorClass = "text-status-green-text";
  let statusPillClass = "bg-status-green-bg text-status-green-text border-status-green-border";
  let statusLabel = "● HEALTHY";

  if (status === "caution") {
    valueColorClass = "text-status-amber-text";
    statusPillClass = "bg-status-amber-bg text-status-amber-text border-status-amber-border";
    statusLabel = "● CAUTION";
  } else if (status === "warning") {
    valueColorClass = "text-status-red-text";
    statusPillClass = "bg-status-red-bg text-status-red-text border-status-red-border";
    statusLabel = "● WARNING";
  }

  // Format value to string
  let displayValue = "";
  if (format === "percent") {
    displayValue = `${(value * 100).toFixed(1)}%`;
  } else if (format === "years") {
    displayValue = `${value.toFixed(2)} Yrs`;
  } else {
    displayValue = `${value.toFixed(2)}x`;
  }

  return (
    <div id={`metric-card-${code.toLowerCase()}`} className="bg-surface-card rounded-xl border border-border-subtle shadow-sm overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Top 4px accent bar */}
      <div className={`h-1 w-full ${accentColorClass}`}></div>

      <div className="p-5 flex-grow flex flex-col justify-between">
        {/* Top row: pillar & direction */}
        <div>
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-ink-muted text-[10px] sm:text-[9px] uppercase tracking-widest font-semibold truncate max-w-[120px]" title={pillar}>
              {pillar.split(" · ")[0] || pillar}
            </span>
            <span className={`text-[9px] font-semibold py-0.5 px-2 rounded-full flex-shrink-0 ${
              direction === "higher_better"
                ? "bg-status-green-bg/60 text-status-green-text"
                : "bg-status-amber-bg/60 text-status-amber-text"
            }`}>
              {direction === "higher_better" ? "↑ Higher Better" : "↓ Lower Better"}
            </span>
          </div>

          {/* Metric code */}
          <div className="text-ink-muted text-xs font-mono-data mt-3.5">
            {code}
          </div>

          {/* Metric name */}
          <h3 className="text-ink-heading font-semibold text-sm leading-tight mt-0.5 h-10 line-clamp-2" title={name}>
            {name}
          </h3>
        </div>

        {/* Content bottom */}
        <div className="mt-4">
          {/* Large dynamic value */}
          <div className={`font-mono-data font-bold text-3xl tracking-tight leading-none ${valueColorClass}`}>
            {displayValue}
          </div>

          {/* Benchmark line */}
          <div className="text-ink-muted text-[11px] mt-1.5">
            Benchmark: <span className="font-medium text-ink-body font-mono-data">{benchmark}</span>
          </div>

          {/* Status pill spacer */}
          <div className="mt-4 pt-1.5 border-t border-border-subtle/50">
            <span className={`inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusPillClass}`}>
              {statusLabel}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
