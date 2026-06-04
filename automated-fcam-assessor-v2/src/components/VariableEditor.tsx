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
    <div id={id} className="bg-white border-none rounded-xl p-0 transition-all space-y-6">
      <div className="flex justify-between items-center border-b border-gray-100 pb-4 px-3 pt-3">
        <div>
          <span className="text-[10px] font-mono text-emerald-700 font-bold tracking-widest uppercase flex items-center gap-1">
            <Edit3 className="w-3.5 h-3.5 inline" />
            V1 - V14 Parameter Blueprint & Sandbox
          </span>
          <h3 className="text-sm font-bold uppercase tracking-widest text-gray-900 mt-1">Mathematical Base Variable Ledger</h3>
          <p className="text-[11px] text-gray-500">Tweak absolute parameters to instantly evaluate deterministic math on the fly.</p>
        </div>
        <button
          onClick={onReset}
          className="flex items-center gap-1.5 px-4 py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-700 hover:text-gray-900 rounded-lg font-bold text-xs transition-all shadow-sm focus:outline-none"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Baseline
        </button>
      </div>

      {/* WHAT-IF SIMULATIONS BAR */}
      <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-6 space-y-5 shadow-sm mx-3">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
          <div>
            <span className="text-[9px] font-mono text-emerald-700 font-bold tracking-widest uppercase block mb-1">
              What-If Sandbox Simulation Center
            </span>
            <h4 className="text-sm font-bold text-gray-900">
              Simulate Operational Reforms & Adjustments
            </h4>
            <p className="text-[11px] text-gray-500 leading-snug mt-1">
              Instantly adjust tax revenues and budget cost cuts to evaluate real-time solvency and margin impacts.
            </p>
          </div>
          {(simTaxIncreasePct > 0 || simExpDecreasePct > 0) && (
            <button
              onClick={() => {
                onSimTaxChange(0);
                onSimExpChange(0);
              }}
              className="px-3 py-1.5 text-[10px] bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 font-mono font-bold rounded-lg transition-colors self-start sm:self-auto uppercase shadow-sm focus:outline-none"
            >
              Reset Sandboxes
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Slider 1: Tax Revenue Increase */}
          <div className="space-y-4 bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.02)]">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-gray-900">Simulate Assessment Tax Increase (V5)</span>
              <span className="text-emerald-600 font-mono font-extrabold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">+{simTaxIncreasePct}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={simTaxIncreasePct}
              onChange={(e) => onSimTaxChange(parseInt(e.target.value))}
              className="w-full accent-emerald-600 h-2 bg-gray-100 rounded-lg cursor-pointer"
            />
            <p className="text-[10px] text-gray-500 leading-relaxed">
              Estimates a dynamic increase in tax enforcement collections. Refined Total Revenue V4 is auto-scaled.
            </p>
          </div>

          {/* Slider 2: Expenditure Cut */}
          <div className="space-y-4 bg-white p-5 rounded-2xl border border-gray-100 shadow-[0_2px_10px_-4px_rgba(0,0,0,0.02)]">
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-gray-900">Simulate Expense Reduction (V7)</span>
              <span className="text-rose-600 font-mono font-extrabold bg-rose-50 px-2 py-0.5 rounded border border-rose-100">-{simExpDecreasePct}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={simExpDecreasePct}
              onChange={(e) => onSimExpChange(parseInt(e.target.value))}
              className="w-full accent-rose-600 h-2 bg-gray-100 rounded-lg cursor-pointer"
            />
            <p className="text-[10px] text-gray-500 leading-relaxed">
              Reduces discretionary total spending (V7). Notice how operational margins react structurally.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-6 px-3 pb-3 pt-2">
        {variableMetadata.map((section, idx) => (
          <div key={idx} className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="bg-gray-50 px-5 py-3 border-b border-gray-200 flex items-center gap-2">
              <span className="text-[10px] font-mono text-gray-500 tracking-widest font-bold uppercase">
                {section.section}
              </span>
            </div>
            <div className="divide-y divide-gray-100">
              {section.items.map((item) => (
                <div key={item.key} className="flex flex-col md:flex-row md:items-center py-4 px-5 gap-4 hover:bg-gray-50/50 transition-colors group">
                  <div className="w-full md:w-3/5 space-y-1 pr-4">
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-[10px] bg-gray-900 text-white font-bold py-0.5 px-2 rounded tracking-widest shrink-0">
                        {item.code}
                      </span>
                      <label className="text-[13px] font-bold text-gray-900 leading-snug">
                        {item.label}
                      </label>
                    </div>
                    <p className="text-[10.5px] text-gray-500 leading-relaxed font-sans pl-[42px] max-w-sm">
                      {item.desc}
                    </p>
                  </div>
                  <div className="w-full md:w-2/5 flex items-center pr-1">
                    <div className="relative w-full flex-1 group/input">
                      <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-mono text-[10px] font-bold tracking-widest select-none pt-0.5 pointer-events-none group-focus-within/input:text-emerald-600 transition-colors">
                        RM (M)
                      </div>
                      <input
                        type="number"
                        step="0.0001"
                        value={toMillions(variables[item.key as keyof FCAMVariables] || 0)}
                        onChange={(e) => handleFieldChange(item.key as keyof FCAMVariables, e.target.value)}
                        className="w-full bg-white text-gray-900 text-sm font-mono font-bold py-2.5 pl-14 pr-3 rounded-lg border-2 border-gray-200 focus:border-emerald-500/50 focus:ring-4 focus:ring-emerald-500/10 focus:outline-none transition-all shadow-sm hover:border-gray-300"
                        placeholder="0.00"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
