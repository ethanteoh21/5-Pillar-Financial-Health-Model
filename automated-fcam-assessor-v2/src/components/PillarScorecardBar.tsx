import React from "react";
import { FCAMRatios } from "../types";

interface PillarScorecardBarProps {
  ratios: FCAMRatios;
}

interface PillarData {
  numberStr: string;
  name: string;
  metrics: string[];
  score: number; // 0 to 1
  badge: "SOUND" | "WATCH" | "AT RISK";
  badgeClass: string;
  barColorClass: string;
}

export function PillarScorecardBar({ ratios }: PillarScorecardBarProps) {
  // Helper to get metric health score (1.0 = sound, 0.5 = watch, 0.0 = at risk)
  const getMetricScore = (code: string, val: number): number => {
    switch (code) {
      case "M1":
        return val >= 1.0 ? 1.0 : val < 0.6 ? 0.0 : 0.5;
      case "M2":
        return val <= 0.15 ? 1.0 : val > 0.25 ? 0.0 : 0.5;
      case "M3":
        return val >= 0.35 ? 1.0 : val < 0.20 ? 0.0 : 0.5;
      case "M4":
        return val <= 0.25 ? 1.0 : val > 0.45 ? 0.0 : 0.5;
      case "M5":
        return val <= 0.25 ? 1.0 : val > 0.35 ? 0.0 : 0.5;
      case "M6":
        return val >= 0.05 ? 1.0 : val < 0.0 ? 0.0 : 0.5;
      case "M7":
        return val >= 1.0 ? 1.0 : val < 0.3 ? 0.0 : 0.5;
      case "M8":
        return val >= 0.95 && val <= 1.05 ? 1.0 : (val < 0.85 || val > 1.15) ? 0.0 : 0.5;
      case "M9":
        return val <= 1.00 ? 1.0 : val > 1.08 ? 0.0 : 0.5;
      case "M10":
        return val >= 3.0 ? 1.0 : val < 1.0 ? 0.0 : 0.5;
      default:
        return 1.0;
    }
  };

  // Define the 5 pillars
  const pillars: PillarData[] = [
    {
      numberStr: "I",
      name: "Liquidity & Solvency",
      metrics: ["M1", "M2"],
      score: 0,
      badge: "SOUND",
      badgeClass: "",
      barColorClass: ""
    },
    {
      numberStr: "II",
      name: "Revenue Structure",
      metrics: ["M3", "M4"],
      score: 0,
      badge: "SOUND",
      badgeClass: "",
      barColorClass: ""
    },
    {
      numberStr: "III",
      name: "Expense Discipline",
      metrics: ["M5", "M6"],
      score: 0,
      badge: "SOUND",
      badgeClass: "",
      barColorClass: ""
    },
    {
      numberStr: "IV",
      name: "Capital Health",
      metrics: ["M7"],
      score: 0,
      badge: "SOUND",
      badgeClass: "",
      barColorClass: ""
    },
    {
      numberStr: "V",
      name: "Fiscal Competence",
      metrics: ["M8", "M9", "M10"],
      score: 0,
      badge: "SOUND",
      badgeClass: "",
      barColorClass: ""
    }
  ];

  // Process data for each pillar
  pillars.forEach((p) => {
    const sum = p.metrics.reduce((acc, mCode) => {
      const val = ratios[mCode.toLowerCase() as keyof FCAMRatios] || 0;
      return acc + getMetricScore(mCode, val);
    }, 0);
    p.score = sum / p.metrics.length;

    // Determine badge and levels
    if (p.score >= 0.67) {
      p.badge = "SOUND";
      p.badgeClass = "bg-status-green-bg text-status-green-text border-status-green-border";
      p.barColorClass = "bg-cobalt"; // using pristine blues for progress sound status
    } else if (p.score >= 0.34) {
      p.badge = "WATCH";
      p.badgeClass = "bg-status-amber-bg text-status-amber-text border-status-amber-border";
      p.barColorClass = "bg-status-amber-text";
    } else {
      p.badge = "AT RISK";
      p.badgeClass = "bg-status-red-bg text-status-red-text border-status-red-border";
      p.barColorClass = "bg-status-red-text";
    }
  });

  return (
    <div id="pillar-scorecard-bar-container" className="bg-surface-card rounded-xl border border-border-subtle shadow-sm p-5 transition-all duration-200 hover:shadow-md">
      <div className="grid grid-cols-1 md:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-border-subtle">
        {pillars.map((pillar, idx) => {
          const percentageValue = Math.round(pillar.score * 100);
          
          return (
            <div
              key={pillar.numberStr}
              className={`flex flex-col justify-between p-3.5 ${
                idx === 0
                  ? "pb-3.5 md:pb-0 md:pr-4"
                  : idx === 4
                    ? "pt-3.5 md:pt-0 md:pl-4"
                    : "py-3.5 md:py-0 md:px-4"
              }`}
            >
              {/* Upper row: Label and score badge */}
              <div className="flex items-start justify-between gap-1.5 mb-2">
                <div className="flex flex-col">
                  <span className="text-[10px] text-ink-muted font-bold tracking-tight uppercase">
                    PILLAR {pillar.numberStr}
                  </span>
                  <span className="text-xs font-semibold text-ink-heading tracking-tight leading-tight mt-0.5 line-clamp-1">
                    {pillar.name}
                  </span>
                </div>

                <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded border ${pillar.badgeClass} flex-shrink-0 select-none`}>
                  {pillar.badge}
                </span>
              </div>

              {/* Progress bar fill below the label */}
              <div className="mt-3">
                <div className="flex items-center justify-between text-[10px] text-ink-muted font-mono-data font-semibold mb-1 select-none">
                  <span>Pillar Strength</span>
                  <span className="text-ink-body">{percentageValue}%</span>
                </div>
                
                <div className="w-full bg-surface-raised rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${pillar.barColorClass}`}
                    style={{ width: `${percentageValue}%` }}
                  ></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}export default PillarScorecardBar;
