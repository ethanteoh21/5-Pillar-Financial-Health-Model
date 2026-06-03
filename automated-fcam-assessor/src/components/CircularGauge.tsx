/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { motion } from "motion/react";
import { HelpCircle } from "lucide-react";

interface CircularGaugeProps {
  id?: string;
  value: number;
  targetValue?: number;
  title: string;
  subtitle: string;
  label?: string;
  maxRange?: number;
  unit?: string;
  peerValue?: number;
  tooltipFormula?: string;
  tooltipExplanation?: string;
}

export function CircularGauge({
  id,
  value,
  targetValue = 1.0,
  title,
  subtitle,
  label = "",
  maxRange = 3.0,
  unit = "x",
  peerValue,
  tooltipFormula,
  tooltipExplanation
}: CircularGaugeProps) {
  // Cap at maxRange for display
  const displayVal = Math.min(Math.max(value, 0), maxRange);
  const percentage = (displayVal / maxRange) * 100;

  // SVG parameters
  const radius = 60;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  // Determine status color
  const isHealthy = value >= targetValue;
  const strokeColor = isHealthy ? "#10B981" : value < 0.5 ? "#EF4444" : "#F59E0B";
  const badgeBg = isHealthy ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : value < 0.5 ? "bg-rose-500/10 text-rose-400 border-rose-500/20" : "bg-amber-500/10 text-amber-400 border-amber-500/20";
  const statusLabel = isHealthy ? "HEALTHY" : value < 0.5 ? "CRITICAL" : "CAUTION";

  return (
    <div id={id} className="relative flex flex-col items-center bg-slate-900/50 border border-slate-800 rounded-xl p-4 transition-all hover:border-slate-705 shadow-lg text-center group">
      <div className="flex justify-between items-start w-full mb-2">
        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider font-mono">{label}</span>
        
        <div className="flex items-center gap-1.5">
          {/* Tooltip trigger */}
          {(tooltipFormula || tooltipExplanation) && (
            <div className="relative group/tooltip inline-block">
              <HelpCircle className="w-3.5 h-3.5 text-slate-500 hover:text-blue-400 cursor-help transition-colors" />
              <div className="absolute right-0 top-6 invisible group-hover/tooltip:visible bg-slate-950 border border-slate-800 text-[10.5px] text-slate-300 rounded-lg p-3.5 z-50 w-64 md:w-72 shadow-2xl transition-all font-sans text-left leading-relaxed">
                <span className="text-blue-400 font-mono font-bold uppercase tracking-wider block text-[9px] mb-1">FCAM Mathematical Formula</span>
                <code className="block bg-slate-900/80 px-2 py-1 rounded border border-slate-800 font-mono text-[9.5px] text-emerald-400 break-normal whitespace-pre-wrap leading-tight mb-2">
                  {tooltipFormula}
                </code>
                <span className="text-slate-400 font-bold block text-[9px] uppercase tracking-wider mb-0.5">Why this matters:</span>
                <p className="text-slate-300 text-[10px]">{tooltipExplanation}</p>
              </div>
            </div>
          )}
          
          <span className={`text-[9px] px-2 py-0.5 rounded-full border font-mono font-bold tracking-wider ${badgeBg}`}>
            {statusLabel}
          </span>
        </div>
      </div>

      <h3 className="text-sm font-bold text-slate-200 mt-1 uppercase tracking-wider font-sans">{title}</h3>
      <p className="text-[11px] text-slate-400 text-center mb-6">{subtitle}</p>

      {/* SVG Circle Gauge */}
      <div className="relative w-36 h-36 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
          {/* Base background circle */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="transparent"
            stroke="#1e293b"
            strokeWidth={strokeWidth}
          />
          {/* Live indicator circle */}
          <motion.circle
            cx="80"
            cy="80"
            r={radius}
            fill="transparent"
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            strokeLinecap="round"
          />
        </svg>

        {/* Center label */}
        <div className="absolute flex flex-col items-center text-center">
          <span className="text-2xl font-bold font-mono text-white tracking-tight">
            {value.toFixed(2)}
            <span className="text-xs font-normal text-slate-400 ml-0.5">{unit}</span>
          </span>
          <span className={`text-[9px] font-bold mt-1 tracking-wider ${isHealthy ? "text-emerald-400" : value < 0.5 ? "text-rose-400" : "text-amber-400"}`}>
            TARGET &gt; {targetValue.toFixed(1)}
          </span>
        </div>
      </div>

      <div className="mt-4 text-center w-full bg-slate-950/50 py-1.5 px-3 rounded-lg border border-slate-800/60">
        <div className="flex flex-col gap-1 w-full text-xs">
          <div className="flex justify-between items-center text-[10px] font-mono text-slate-500">
            <span>0.0{unit}</span>
            <span className="text-slate-400 uppercase tracking-tight text-[9px] font-bold">Benchmark Status</span>
            <span>{maxRange.toFixed(1)}{unit}</span>
          </div>

          {peerValue !== undefined && (
            <div className="flex justify-between items-center text-[10px] font-mono text-slate-400 border-t border-slate-800/40 pt-1.5 mt-0.5">
              <span className="text-slate-500 font-bold uppercase text-[9px]">Industry Peer Avg:</span>
              <span className="font-bold text-blue-500">{peerValue.toFixed(2)}{unit}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
