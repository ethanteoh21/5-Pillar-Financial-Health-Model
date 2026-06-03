/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

interface RevenueStructureDonutProps {
  id?: string;
  assessmentTax: number;
  grants: number;
  totalRevenue: number;
}

export function RevenueStructureDonut({ id, assessmentTax, grants, totalRevenue }: RevenueStructureDonutProps) {
  // Let's compute other revenue
  const otherRevenue = Math.max(0, totalRevenue - assessmentTax - grants);

  // Convert to absolute millions for tooltips
  const formatMillions = (val: number) => {
    return `RM ${(val / 1000000).toFixed(2)}M`;
  };

  const data = [
    { name: "Cukai Taksiran (Assessment)", value: assessmentTax, color: "#3B82F6" }, // Blue
    { name: "Geran & Sumbangan (Grants)", value: grants, color: "#F59E0B" },       // Amber
    { name: "Hasil Lain (Other Revenue)", value: otherRevenue, color: "#64748B" }  // Slate (Gray)
  ];

  const totalValue = assessmentTax + grants + otherRevenue;

  // Custom tooltip to show currency & % neatly
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload;
      const pct = totalValue > 0 ? (dataPoint.value / totalValue) * 100 : 0;
      return (
        <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs shadow-2xl">
          <p className="font-semibold text-slate-200 mb-1">{dataPoint.name}</p>
          <div className="flex justify-between items-center space-x-6 text-slate-400">
            <span>Amount:</span>
            <span className="font-mono text-white text-right">{formatMillions(dataPoint.value)}</span>
          </div>
          <div className="flex justify-between items-center space-x-6 text-slate-400 mt-0.5">
            <span>Proportion:</span>
            <span className="font-mono text-emerald-400 text-right">{pct.toFixed(1)}%</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div id={id} className="bg-slate-900/30 border border-slate-800 rounded-2xl p-6 transition-all hover:border-slate-700 shadow-lg flex flex-col justify-between h-full min-h-[340px]">
      <div>
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 font-mono">Pillar 2 Source Breakdown</span>
        <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mt-1 mb-4">Revenue Structure (M3 vs M4)</h3>
        <p className="text-[11px] text-slate-400 mt-1 mb-4 leading-relaxed">Assessment tax reliance (M3) vs. government grant dependency (M4).</p>
      </div>

      <div className="relative w-full h-44 flex items-center justify-center">
        {totalValue === 0 ? (
          <p className="text-slate-500 font-mono text-xs">No active revenue data available</p>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={70}
                paddingAngle={4}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        )}

        {/* Dynamic central label */}
        {totalValue > 0 && (
          <div className="absolute text-center flex flex-col pointer-events-none">
            <span className="text-lg font-bold text-slate-300 font-mono">RM {(totalValue / 1000000).toFixed(0)}M</span>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">Total Pool</span>
          </div>
        )}
      </div>

      {/* Legend list */}
      <div className="mt-4 space-y-2">
        {data.map((item, idx) => {
          const pct = totalValue > 0 ? (item.value / totalValue) * 100 : 0;
          return (
            <div key={idx} className="flex justify-between items-center text-xs font-mono">
              <div className="flex items-center space-x-2 truncate">
                <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-slate-400 truncate">{item.name}</span>
              </div>
              <div className="flex-shrink-0 text-slate-200 text-right pl-4">
                <span className="text-slate-500 mr-2">{formatMillions(item.value)}</span>
                <span className="font-semibold text-white">{pct.toFixed(0)}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
