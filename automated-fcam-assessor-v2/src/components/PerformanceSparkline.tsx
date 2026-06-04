/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";

interface PerformanceSparklineProps {
  values: number[];
  color?: string;
  width?: number;
  height?: number;
}

export function PerformanceSparkline({
  values,
  color = "#0d4732", // Match deep emerald identity theme
  width = 64,
  height = 20,
}: PerformanceSparklineProps) {
  if (!values || values.length < 2) {
    return (
      <span className="text-[10px] text-gray-400 font-mono italic" title="No historical trend available">
        N/A
      </span>
    );
  }

  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min;

  // Compute coordinates for SVG path
  const points = values.map((val, index) => {
    const x = (index / (values.length - 1)) * width;
    // Handle division by zero if values are flat
    const y = range === 0 ? height / 2 : height - ((val - min) / range) * height;
    return { x, y };
  });

  const pathD = points.length > 0
    ? `M ${points.map((p) => `${p.x},${p.y}`).join(" L ")}`
    : "";

  const lastPoint = points[points.length - 1];
  const firstValue = values[0];
  const lastValue = values[values.length - 1];
  const isUp = lastValue > firstValue;
  const isDown = lastValue < firstValue;

  return (
    <div
      className="flex items-center gap-2"
      title={`Trend (Last 3 periods): ${values.map((v) => v.toFixed(3)).join(" → ")}`}
    >
      <div className="relative" style={{ width, height }}>
        <svg width={width} height={height} className="overflow-visible block">
          {/* Subtle gradient area below path */}
          {points.length > 1 && (
            <path
              d={`${pathD} L ${points[points.length - 1].x},${height} L ${points[0].x},${height} Z`}
              fill={`url(#area-gradient-${color.replace("#", "")})`}
              opacity="0.12"
            />
          )}

          {/* Core Sparkline Path */}
          <path
            d={pathD}
            fill="none"
            stroke={color}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Terminating dot */}
          {lastPoint && (
            <circle
              cx={lastPoint.x}
              cy={lastPoint.y}
              r="2"
              className="fill-current text-emerald-600"
            />
          )}

          {/* Area gradient definition */}
          <defs>
            <linearGradient id={`area-gradient-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Numerical trend indicator arrow */}
      <span
        className={`text-[10px] font-mono leading-none font-bold ${
          isUp ? "text-emerald-600" : isDown ? "text-rose-500" : "text-gray-400"
        }`}
      >
        {isUp ? "▲" : isDown ? "▼" : "■"}
      </span>
    </div>
  );
}
