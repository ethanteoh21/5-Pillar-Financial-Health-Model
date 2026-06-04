import React from "react";
import { AlertTriangle, AlertCircle, Info, Bookmark } from "lucide-react";
import { ForensicFlag } from "../types";

interface ForensicFlagsPanelProps {
  flags?: ForensicFlag[];
}

export function ForensicFlagsPanel({ flags = [] }: ForensicFlagsPanelProps) {
  if (!flags || flags.length === 0) return null;

  // Double check sorting: CRITICAL, then MODERATE, then INFORMATIONAL
  const ranking: Record<string, number> = { CRITICAL: 1, MODERATE: 2, INFORMATIONAL: 3 };
  const sortedFlags = [...flags].sort((a, b) => {
    return (ranking[a.severity] || 3) - (ranking[b.severity] || 3);
  });

  return (
    <div id="forensic-flags-panel-container" className="mt-8">
      {/* Section Heading */}
      <div className="flex items-center justify-between mb-4.5">
        <div className="flex items-center gap-2">
          <span className="text-xs uppercase tracking-widest font-bold text-ink-muted">
            AUDITOR FLAGS
          </span>
          <span className="px-2.5 py-0.5 bg-navy text-white text-[10px] font-bold rounded-full font-mono-data">
            {sortedFlags.length} {sortedFlags.length === 1 ? "FLAG" : "FLAGS"} IDENTIFIED
          </span>
        </div>
      </div>

      {/* Flag cards stack */}
      <div className="flex flex-col gap-3">
        {sortedFlags.map((flag, idx) => {
          // Severity styles
          let severityColorClass = "border-l-status-red-text";
          let badgeBgClass = "bg-status-red-bg text-status-red-text border border-status-red-border";
          let severityIcon = <AlertTriangle className="w-4 h-4 text-status-red-text" />;

          if (flag.severity === "MODERATE") {
            severityColorClass = "border-l-status-amber-text";
            badgeBgClass = "bg-status-amber-bg text-status-amber-text border border-status-amber-border";
            severityIcon = <AlertCircle className="w-4 h-4 text-status-amber-text" />;
          } else if (flag.severity === "INFORMATIONAL") {
            severityColorClass = "border-l-cobalt";
            badgeBgClass = "bg-cobalt-muted text-cobalt border border-cobalt/25";
            severityIcon = <Info className="w-4 h-4 text-cobalt" />;
          }

          return (
            <div
              key={`${flag.metric}-${idx}`}
              className={`flex flex-col md:flex-row items-stretch md:items-center justify-between border border-border-subtle hover:border-border-strong border-l-4 ${severityColorClass} bg-white rounded-r-xl p-4 shadow-xs transition-all`}
            >
              {/* Left group: Icon, severity, code, headline */}
              <div className="flex items-start md:items-center gap-3.5 flex-1 p-1">
                <div className="flex-shrink-0 mt-0.5 md:mt-0">{severityIcon}</div>
                
                <div className="flex flex-col md:flex-row md:items-center gap-2 flex-grow">
                  {/* Severity badge & code */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`text-[10px] uppercase font-extrabold px-2 py-0.5 rounded-sm tracking-wider ${badgeBgClass}`}>
                      {flag.severity}
                    </span>
                    <span className="text-[10.5px] bg-surface-base text-navy font-bold font-mono-data border border-border-subtle px-1.5 py-0.5 rounded-sm flex-shrink-0">
                      {flag.metric}
                    </span>
                  </div>

                  {/* Headline */}
                  <span className="font-semibold text-sm text-ink-heading tracking-tight leading-snug">
                    {flag.headline}
                  </span>
                </div>
              </div>

              {/* Right group: Detail narrative & standard ref */}
              <div className="mt-2.5 md:mt-0 md:max-w-[45%] flex items-start gap-4 p-1 md:border-l md:border-border-subtle md:pl-5">
                <div className="flex-1">
                  <p className="text-ink-body text-xs leading-relaxed font-normal">
                    {flag.detail}
                  </p>
                </div>

                {flag.mpsasRef && (
                  <div className="flex-shrink-0 flex items-center gap-1 px-2.5 py-0.5 bg-surface-base text-ink-muted border border-border-strong rounded-full text-[9px] font-bold tracking-tight uppercase select-none">
                    <Bookmark className="w-2.5 h-2.5" />
                    <span>{flag.mpsasRef}</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}export default ForensicFlagsPanel;
