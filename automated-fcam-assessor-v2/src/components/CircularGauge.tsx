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
  const strokeColor = isHealthy ? "#059669" : value < 0.5 ? "#DC2626" : "#D97706";
  const badgeBg = isHealthy 
    ? "bg-status-green-bg text-status-green-text border-status-green-border" 
    : value < 0.5 
      ? "bg-status-red-bg text-status-red-text border-status-red-border" 
      : "bg-status-amber-bg text-status-amber-text border-status-amber-border";
  const statusLabel = isHealthy ? "HEALTHY" : value < 0.5 ? "CRITICAL" : "CAUTION";

  return (
    <div id={id} className="relative flex flex-col items-center bg-surface-card border border-border-subtle rounded-xl p-4.5 transition-all hover:border-border-strong hover:shadow-md text-center group">
      <div className="flex justify-between items-start w-full mb-2">
        <span className="text-[10px] uppercase font-bold text-ink-muted tracking-wider font-mono">{label}</span>
        
        <div className="flex items-center gap-1.5">
          {/* Tooltip trigger */}
          {(tooltipFormula || tooltipExplanation) && (
            <div className="relative group/tooltip inline-block">
              <HelpCircle className="w-3.5 h-3.5 text-ink-muted hover:text-cobalt cursor-help transition-colors" />
              <div className="absolute right-0 top-6 invisible group-hover/tooltip:visible bg-navy text-white text-[10.5px] rounded-lg p-3.5 z-50 w-64 md:w-72 shadow-xl transition-all font-sans text-left leading-relaxed">
                <span className="text-teal font-mono font-bold uppercase tracking-wider block text-[9px] mb-1">FCAM Mathematical Formula</span>
                <code className="block bg-navy-dark px-2 py-1 rounded border border-navy/40 font-mono text-[9.5px] text-teal break-normal whitespace-pre-wrap leading-tight mb-2">
                  {tooltipFormula}
                </code>
                <span className="text-white/70 font-bold block text-[9px] uppercase tracking-wider mb-0.5 font-sans">Why this matters:</span>
                <p className="text-white text-[10px] font-sans leading-relaxed">{tooltipExplanation}</p>
              </div>
            </div>
          )}
          
          <span className={`text-[9px] px-2 py-0.5 rounded-full border font-mono font-bold tracking-wider ${badgeBg}`}>
            {statusLabel}
          </span>
        </div>
      </div>

      <h3 className="text-sm font-semibold text-ink-heading mt-1 uppercase tracking-wider font-sans">{title}</h3>
      <p className="text-[11px] text-ink-muted text-center mb-6 leading-relaxed h-[34px] line-clamp-2">{subtitle}</p>

      {/* SVG Circle Gauge */}
      <div className="relative w-36 h-36 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
          {/* Base background circle */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="transparent"
            stroke="#f1f5f9"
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
          <span className="text-2xl font-bold font-mono-data text-ink-heading tracking-tight">
            {value.toFixed(2)}
            <span className="text-xs font-normal text-ink-muted ml-0.5">{unit}</span>
          </span>
          <span className={`text-[9.5px] font-bold mt-1 tracking-wider ${isHealthy ? "text-status-green-text" : value < 0.5 ? "text-status-red-text" : "text-status-amber-text"}`}>
            TARGET &gt; {targetValue.toFixed(1)}
          </span>
        </div>
      </div>

      <div className="mt-4 text-center w-full bg-surface-raised py-1.5 px-3 rounded-lg border border-border-subtle">
        <div className="flex flex-col gap-1 w-full text-xs">
          <div className="flex justify-between items-center text-[10px] font-mono-data text-ink-muted">
            <span>0.0{unit}</span>
            <span className="text-ink-muted uppercase tracking-tight text-[9px] font-bold">Benchmark Boundary</span>
            <span>{maxRange.toFixed(1)}{unit}</span>
          </div>

          {peerValue !== undefined && (
            <div className="flex justify-between items-center text-[10px] font-mono-data text-ink-body border-t border-border-subtle pt-1.5 mt-0.5">
              <span className="text-ink-muted font-bold uppercase text-[9px]">Industry Peer Avg:</span>
              <span className="font-bold text-cobalt">{peerValue.toFixed(2)}{unit}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
