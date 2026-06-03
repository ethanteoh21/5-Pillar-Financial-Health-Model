/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { FCAMVariables } from "../types";
import { Edit3, Check, RotateCcw } from "lucide-react";

interface VariableEditorProps {
  id?: string;
  variables: FCAMVariables;
  onChange: (newVars: FCAMVariables) => void;
  onReset: () => void;
  simTaxIncreasePct: number;
  simExpDecreasePct: number;
  onSimTaxChange: (val: number) => void;
  onSimExpChange: (val: number) => void;
}

export function VariableEditor({
  id,
  variables,
  onChange,
  onReset,
  simTaxIncreasePct,
  simExpDecreasePct,
  onSimTaxChange,
  onSimExpChange
}: VariableEditorProps) {
  // Translate absolute values to Millions for nice input boxes
  const toMillions = (val: number) => parseFloat((val / 1000000).toFixed(4));
  const fromMillions = (val: number) => Math.round(val * 1000000);

  const handleFieldChange = (key: keyof FCAMVariables, numStr: string) => {
    const numericPart = parseFloat(numStr) || 0;
    const absoluteVal = fromMillions(numericPart);
    const updated = { ...variables, [key]: absoluteVal };
    
    // Automatically recalculate V9 = V4 - V7 (surplus / deficit)
    updated.v9 = updated.v4 - updated.v7;
    
    onChange(updated);
  };

  const variableMetadata = [
    {
      section: "PILLAR 1: Solvency & Credit Risk",
      items: [
        { key: "v1", code: "V1", label: "Tunai dan Kesetaraan Tunai (Cash & Equivalents)", desc: "Highly liquid cash inside bank registers and cash books." },
        { key: "v2", code: "V2", label: "Jumlah Liabiliti Semasa (Current Liabilities)", desc: "Obligations payable under 12 months." },
        { key: "v3", code: "V3", label: "Penghutang Bukan Pertukaran (Tax Arrears)", desc: "Uncollected property assessment tax arrears." }
      ]
    },
    {
      section: "PILLAR 2: Revenue Autonomy & Structure",
      items: [
        { key: "v4", code: "V4", label: "Jumlah Hasil (Total Actual Revenue)", desc: "All accrued incomes, non-exchange assets, and grants." },
        { key: "v5", code: "V5", label: "Hasil Cukai Taksiran (Assessment Tax Revenue)", desc: "Predictable assessment tax collections under Act 171." },
        { key: "v6", code: "V6", label: "Geran dan Sumbangan Kerajaan (Govt Grants)", desc: "MARRIS roads allocations, balancing or state subventions." }
      ]
    },
    {
      section: "PILLAR 3: Operating Efficiency & Cost Burden",
      items: [
        { key: "v7", code: "V7", label: "Jumlah Perbelanjaan (Total Expenditure)", desc: "Discretionary works and fixed administrative costs." },
        { key: "v8", code: "V8", label: "Emolumen (Personnel costs / Salaries)", desc: "Inflexible statutory salaries and pensions." }
      ]
    },
    {
      section: "PILLAR 4: Capital Asset Health",
      items: [
        { key: "v10", code: "V10", label: "Perbelanjaan Modal (Capital Expenditure)", desc: "Raw asset reinvestments and structural creations (CAPEX)." },
        { key: "v11", code: "V11", label: "Susut Nilai dan Pelunasan (Depreciation)", desc: "Invisible annual non-cash wear-and-tear of infrastructure." }
      ]
    },
    {
      section: "PILLAR 5 & SAFETY NET: Budgetary & Margin Fail-safes",
      items: [
        { key: "v12", code: "V12", label: "Hasil Dianggarkan (Original Budgeted Revenue)", desc: "Original planned receipts projected in Comparative statements." },
        { key: "v13", code: "V13", label: "Perbelanjaan Dianggarkan (Original Budgeted Exp)", desc: "Original binding cash commitments projected in Comparative statements." },
        { key: "v14", code: "V14", label: "Kumpulan Wang Majlis (Unrestricted Margin Reserves)", desc: "Accumulated council equity buffer, strictly excluding loans." }
      ]
    }
  ];

  return (
    <div id={id} className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 transition-all hover:border-slate-700 shadow-lg space-y-6">
      <div className="flex justify-between items-center border-b border-slate-800 pb-3">
        <div>
          <span className="text-[10px] font-mono text-blue-400 font-bold tracking-widest uppercase flex items-center gap-1">
            <Edit3 className="w-3.5 h-3.5 inline" />
            V1 - V14 Parameter Blueprint & Sandbox
          </span>
          <h3 className="text-sm font-bold uppercase tracking-widest text-slate-200 mt-1">Mathematical Base Variable Ledger</h3>
          <p className="text-[11px] text-slate-400">Tweak absolute parameters to instantly evaluate deterministic math on the fly.</p>
        </div>
        <button
          onClick={onReset}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 hover:text-white rounded font-semibold text-xs font-mono transition-all"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Baseline
        </button>
      </div>

      {/* WHAT-IF SIMULATIONS BAR */}
      <div className="bg-blue-600/10 border border-blue-500/20 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
          <div>
            <span className="text-[9px] font-mono text-blue-400 font-bold tracking-widest uppercase block">
              What-If Sandbox Simulation Center
            </span>
            <h4 className="text-xs font-bold uppercase text-white mt-0.5">
              Simulate Operational Reforms & Adjustments
            </h4>
            <p className="text-[10px] text-slate-400 leading-snug">
              Instantly adjust tax revenues and budget cost cuts to evaluate real-time solvency and margin impacts.
            </p>
          </div>
          {(simTaxIncreasePct > 0 || simExpDecreasePct > 0) && (
            <button
              onClick={() => {
                onSimTaxChange(0);
                onSimExpChange(0);
              }}
              className="px-2.5 py-1 text-[10px] bg-blue-500/20 hover:bg-blue-500/35 border border-blue-500/30 text-blue-300 font-mono font-bold rounded transition-colors self-start sm:self-auto uppercase"
            >
              Reset Sandboxes
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
          {/* Slider 1: Tax Revenue Increase */}
          <div className="space-y-2 bg-slate-950/40 p-3.5 rounded-lg border border-slate-800">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-300">Simulate Assessment Tax Increase (V5)</span>
              <span className="text-emerald-400 font-mono font-bold">+{simTaxIncreasePct}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={simTaxIncreasePct}
              onChange={(e) => onSimTaxChange(parseInt(e.target.value))}
              className="w-full accent-blue-500 h-1.5 bg-slate-900 rounded-lg cursor-pointer border border-slate-800"
            />
            <p className="text-[9.5px] text-slate-500 leading-normal">
              Estimates a dynamic increase in tax enforcement collections. Refined Total Revenue V4 is auto-scaled.
            </p>
          </div>

          {/* Slider 2: Expenditure Cut */}
          <div className="space-y-2 bg-slate-950/40 p-3.5 rounded-lg border border-slate-800">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-300">Simulate Expense Reduction (V7)</span>
              <span className="text-rose-400 font-mono font-bold">-{simExpDecreasePct}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              step="1"
              value={simExpDecreasePct}
              onChange={(e) => onSimExpChange(parseInt(e.target.value))}
              className="w-full accent-blue-500 h-1.5 bg-slate-900 rounded-lg cursor-pointer border border-slate-800"
            />
            <p className="text-[9.5px] text-slate-500 leading-normal">
              Simulates strategic administrative savings, payroll resizing, or slashing wasteful civil operations.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-6 text-xs">
        {variableMetadata.map((group, groupIdx) => (
          <div key={groupIdx} className="space-y-2">
            <h4 className="font-mono text-[10px] text-slate-500 tracking-widest uppercase border-b border-slate-900 pb-1">
              {group.section}
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {group.items.map((item, itemIdx) => {
                const valObj = toMillions(variables[item.key as keyof FCAMVariables]);

                return (
                  <div key={itemIdx} className="bg-slate-950/40 p-3 rounded-xl border border-slate-800/40 hover:border-slate-800 flex flex-col justify-between space-y-2">
                    <div className="space-y-0.5">
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className="text-blue-400 font-semibold">{item.code}</span>
                        <span className="text-slate-600">MPSAS standard</span>
                      </div>
                      <p className="font-medium text-slate-300 font-sans truncate" title={item.label}>
                        {item.label}
                      </p>
                      <p className="text-[10px] text-slate-500 leading-snug break-words">
                        {item.desc}
                      </p>
                    </div>

                    <div className="relative mt-2">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-slate-500 select-none text-[10px]">
                        RM
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        value={valObj || 0}
                        onChange={(e) => handleFieldChange(item.key as keyof FCAMVariables, e.target.value)}
                        className="w-full bg-slate-950 text-white font-mono text-xs rounded border border-slate-800 py-1.5 pl-9 pr-8 focus:outline-none focus:border-blue-500 hover:border-slate-700 transition-all text-right"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-slate-500 select-none text-[10px]">
                        M
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {/* Dynamic Surplus indicator */}
        <div className="p-4 bg-emerald-500/5 rounded-xl border border-emerald-500/10 flex flex-col sm:flex-row justify-between items-center gap-3">
          <div className="space-y-0.5">
            <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest block">
              V9 Calculated Ledger Variable
            </span>
            <p className="text-xs text-slate-300 font-medium">
              Lebihan Terkumpul Semasa (Operating Surplus / Deficit) = V4 - V7
            </p>
          </div>
          <div className="font-mono text-right">
            <span className={`text-lg font-bold ${(variables.v4 - variables.v7) >= 0 ? "text-emerald-400" : "text-rose-400"}`}>
              RM {((variables.v4 - variables.v7) / 1000000).toFixed(2)}M
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
