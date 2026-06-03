/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  X, 
  BookOpen, 
  Droplets, 
  Coins, 
  Scale, 
  Construction, 
  ClipboardCheck, 
  HelpCircle, 
  AlertTriangle,
  CheckCircle2,
  Info
} from "lucide-react";

interface FCAMFrameworkModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type PillarId = 1 | 2 | 3 | 4 | 5;

interface PillarDetail {
  id: PillarId;
  name: string;
  malayName: string;
  icon: React.ReactNode;
  colorClass: string;
  bgHex: string;
  textHex: string;
  summary: string;
  underlyingLogic: string;
  ratios: {
    code: string;
    name: string;
    formula: string;
    target: string;
    explanation: string;
  }[];
  regulatoryContext: string;
}

export function FCAMFrameworkModal({ isOpen, onClose }: FCAMFrameworkModalProps) {
  const [activePillar, setActivePillar] = useState<PillarId>(1);

  const pillars: PillarDetail[] = [
    {
      id: 1,
      name: "Liquidity & Solvency",
      malayName: "Kecairan & Solvensi Semasa",
      icon: <Droplets className="w-5 h-5" />,
      colorClass: "from-teal-500 to-emerald-500",
      bgHex: "bg-teal-500/10 border-teal-500/30",
      textHex: "text-teal-400",
      summary: "Evaluates immediate day-to-day liquidity and whether cash is locked up in stale tax arrears.",
      underlyingLogic: "Municipalities must have enough 'real' cash on hand to pay immediate creditors and operational obligations. Relying on accumulated receivables (uncollected assessment tax arrears) is dangerous because these cannot be used to pay salaries or contractors. Thus, we separate hard cash from paper assets.",
      ratios: [
        {
          code: "M1",
          name: "Strict Cash Ratio",
          formula: "Cash & Equivalents (V1) / Total Current Liabilities (V2)",
          target: "> 1.0 (Optimal)",
          explanation: "Measures instant solvency. If M1 < 1.0, the council relies on incoming revenues or borrowing to clear current obligations, marking active cash vulnerability."
        },
        {
          code: "M2",
          name: "Receivables Burden / Arrears Ratio",
          formula: "Non-Exchange Receivables (V3) / Total Revenue (V4)",
          target: "< 15% (Strict Ceiling)",
          explanation: "Tracks 'Phantom Wealth'. High ratios indicate that uncollected property tax arrears inflate the balance sheet on paper while starving the treasury of real liquid cash."
        }
      ],
      regulatoryContext: "Aligned with KPKT's strict billing enforcement rules and National Audit Department directives aimed at preventing municipal insolvencies."
    },
    {
      id: 2,
      name: "Revenue Autonomy",
      malayName: "Autonomi Hasil & Kebebasan Kewangan",
      icon: <Coins className="w-5 h-5" />,
      colorClass: "from-blue-500 to-indigo-500",
      bgHex: "bg-blue-500/10 border-blue-500/30",
      textHex: "text-blue-400",
      summary: "Measures the level of financial independence from higher state or federal governments.",
      underlyingLogic: "Strong local councils maintain high self-reliance through local tax bases (Assessment Tax/Cukai Taksiran) rather than relying on state capitation grants or federal handouts. External grants often come with strict conditional spending limits, which limits local flexibility.",
      ratios: [
        {
          code: "M3",
          name: "Core Tax Reliance",
          formula: "Assessment Tax Revenue (V5) / Total Revenue (V4)",
          target: "> 40% (Benchmark)",
          explanation: "Measures the strength of the autonomous local tax engine. High reliance ensures robust discretionary funding for local community needs."
        },
        {
          code: "M4",
          name: "Grant Dependency Ratio",
          formula: "Government Grants & Contributions (V6) / Total Revenue (V4)",
          target: "< 20% (Optimal Safeground)",
          explanation: "Measures external reliance. High dependency means the council's operations are vulnerable to legislative cuts or delays in federal/state disbursements."
        }
      ],
      regulatoryContext: "Evaluates compliance with Section 39 of Akta Sektor Awam/PBT which advocates for self-financing capability of local authorities."
    },
    {
      id: 3,
      name: "Expenditure Efficiency & Rigidity",
      malayName: "Kecekapan Perbelanjaan & Keanjalan Belanjawan",
      icon: <Scale className="w-5 h-5" />,
      colorClass: "from-amber-500 to-orange-500",
      bgHex: "bg-amber-500/10 border-amber-500/30",
      textHex: "text-amber-400",
      summary: "Analyzes budget elasticity and whether personnel costs crawl up and crowd out public services.",
      underlyingLogic: "PBT operational budgets easily become structurally rigid if fixed payroll (emoluments) and civil civil expenses eat up the majority of revenue. An efficient council maintains low payroll overheads relative to total spending, reserving resources for services and infrastructure.",
      ratios: [
        {
          code: "M5",
          name: "Personnel Emolument Burden",
          formula: "Emoluments & Personnel Costs (V8) / Total Expenditure (V7)",
          target: "< 25% (Warning Ceiling)",
          explanation: "Checks budget rigidity. If M5 exceeds 25-30%, fixed staff wages crowd out day-to-day municipal works, cleaning contracts, and public developments."
        },
        {
          code: "M6",
          name: "True Operating Margin",
          formula: "(Total Revenue V4 - Total Expenditure V7) / Total Revenue V4",
          target: "> 5% (Healthy Minimum)",
          explanation: "Indicates net operational surplus. Negative margins show structural deficit, warning that current operations are consuming council reserves."
        }
      ],
      regulatoryContext: "Monitored closely under state-level civil service payroll limits to prevent inflated administrative overheads in local councils."
    },
    {
      id: 4,
      name: "Capital Stewardship",
      malayName: "Pelaburan Modal & Ekuiti Antara Generasi",
      icon: <Construction className="w-5 h-5" />,
      colorClass: "from-pink-500 to-rose-500",
      bgHex: "bg-rose-500/10 border-rose-500/30",
      textHex: "text-rose-400",
      summary: "Ensures the council is actively renewing public assets rather than deferring maintenance liabilities.",
      underlyingLogic: "Intergenerational equity requires that the current generation pays for the consumption of assets they use by replacing them at the pace they degrade (depreciation). Starving capital expenditures (CAPEX) balances books today but builds up severe, hidden infrastructure debt for future rate-paying citizens.",
      ratios: [
        {
          code: "M7",
          name: "Asset Replenishment Ratio",
          formula: "Capital Expenditure (V10) / Total Depreciation Expense (V11)",
          target: "> 1.0 (Crucial Equilibrium)",
          explanation: "Ratios above 1.0 indicate the council is actively adding new assets faster than older facilities wear out. Ratios below 1.0 represent chronic infrastructure decline."
        }
      ],
      regulatoryContext: "Directly linked to Federal asset reporting rules. Severe, recurring under-investment triggers the 'Balanced Budget Illusion' anomaly flag."
    },
    {
      id: 5,
      name: "Budgetary Compliance & Reserves",
      malayName: "Kepatuhan Bajet & Daya Tahan Penampan",
      icon: <ClipboardCheck className="w-5 h-5" />,
      colorClass: "from-cyan-500 to-blue-500",
      bgHex: "bg-cyan-500/10 border-cyan-500/30",
      textHex: "text-cyan-400",
      summary: "Measures forecasting accuracy and the level of reserves available to survive recessions.",
      underlyingLogic: "Local governments must forecast annual revenues and manage expenses accurately. Large variances indicate weak administrative controls or over-optimistic planning. Furthermore, maintaining sufficient unrestricted reserves (cumulative council surplus) acts as an emergency cushion.",
      ratios: [
        {
          code: "M8",
          name: "Revenue Realization Ratio",
          formula: "Actual Revenue (V4) / Original Budgeted Revenue (V12)",
          target: "0.95x - 1.05x (Ideal Range)",
          explanation: "Measures revenue estimation accuracy. Scores far below 0.95 show over-optimistic revenue projections, leading to mid-year spending cuts."
        },
        {
          code: "M9",
          name: "Expenditure Control Ratio",
          formula: "Actual Expenditure (V7) / Original Budgeted Expenditure (V13)",
          target: "< 1.00 (Standard)",
          explanation: "Scores above 1.0 indicate spending over-runs of original allocations, which requires emergency supplemental budgets or reserve drawdowns."
        },
        {
          code: "M10",
          name: "Reserve Buffer Ratio",
          formula: "Unrestricted Council Fund Reserves (V14) / Total Operating Expenditure (V7)",
          target: "> 1.50 years (Ideal Cushion)",
          explanation: "Quantifies how many years the council can run on existing reserves in case of unexpected, catastrophic revenue loss (e.g. active lockdowns or tax freezes)."
        }
      ],
      regulatoryContext: "Evaluated under Section 55 & 56 of Local Government Act 171 regarding mandatory annual financial planning compliance."
    }
  ];

  const activePillarDetail = pillars.find(p => p.id === activePillar)!;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ scale: 0.95, y: 15, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: 15, opacity: 0 }}
            transition={{ type: "spring", duration: 0.4 }}
            className="relative bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-5xl h-[85vh] md:h-[75vh] flex flex-col shadow-2xl overflow-hidden text-slate-100 font-sans z-10"
          >
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4.5 border-b border-slate-800 bg-slate-950/40">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-blue-500/10 border border-blue-500/20">
                  <BookOpen className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white uppercase tracking-wider font-sans">
                    5-Pillar FCAM Framework Blueprint
                  </h2>
                  <p className="text-[10.5px] text-slate-400 leading-snug">
                    Interactive structural documentation detailing KPKT Municipal Fiscal Solvency & Capital Health Logic.
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-1 px-1.5 hover:bg-slate-800 rounded text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body split into Sidebar and Main panels */}
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
              {/* Pillar Selector Sidebar */}
              <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-slate-800 bg-slate-950/20 p-4 space-y-2 overflow-y-auto">
                <span className="text-[9px] font-bold font-mono text-slate-500 uppercase tracking-widest block px-2 mb-2">
                  FCAM Framework Pillars
                </span>
                {pillars.map((pillar) => {
                  const isActive = activePillar === pillar.id;
                  return (
                    <button
                      key={pillar.id}
                      onClick={() => setActivePillar(pillar.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-xs font-medium border transition-all cursor-pointer select-none ${
                        isActive
                          ? `bg-slate-800 border-slate-700 text-white shadow-md`
                          : "bg-transparent border-transparent text-slate-400 hover:bg-slate-800/40 hover:text-slate-200"
                      }`}
                    >
                      <div className={`p-1.5 rounded-md ${
                        isActive 
                          ? "bg-blue-500/20 text-blue-400 border border-blue-500/30" 
                          : "bg-slate-900/60 text-slate-500 border border-slate-800/80"
                      }`}>
                        {pillar.icon}
                      </div>
                      <div className="truncate">
                        <span className="block font-sans text-[11.5px] font-semibold leading-tight">
                          Pillar {pillar.id}: {pillar.name}
                        </span>
                        <span className="block text-[9px] font-mono text-slate-500 truncate lowercase">
                          {pillar.malayName}
                        </span>
                      </div>
                    </button>
                  );
                })}

                <div className="hidden md:block pt-8 px-2 space-y-2.5">
                  <div className="p-3 bg-blue-950/20 border border-blue-900/40 rounded-lg text-[10px] text-blue-300 leading-relaxed font-sans">
                    <span className="font-bold flex items-center gap-1 uppercase block text-[9px] tracking-wider mb-1">
                      <Info className="w-3.5 h-3.5 text-blue-400" />
                      About the Model
                    </span>
                    The <strong>Financial Condition Assessment Model (FCAM)</strong> is used by the Ministry to audit, assess, and monitor the long-term solvency of Selangor municipal councils under Akta 171.
                  </div>
                </div>
              </div>

              {/* Main Pillar Detail View */}
              <div className="flex-1 p-6 overflow-y-auto space-y-6">
                {/* Header Profile */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold font-mono tracking-wider uppercase text-blue-450 px-2.5 py-0.5 rounded-full bg-blue-600/10 border border-blue-500/20">
                      Pillar {activePillarDetail.id} Structure
                    </span>
                    <span className="text-[10px] font-mono text-slate-500 select-none">|</span>
                    <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest font-bold">
                      {activePillarDetail.malayName}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-white tracking-tight">
                    {activePillarDetail.name}
                  </h3>

                  <p className="text-xs text-slate-300 bg-slate-950/40 border border-slate-800 p-3.5 rounded-xl leading-relaxed">
                    {activePillarDetail.summary}
                  </p>
                </div>

                {/* Underlying Municipal Logic Section */}
                <div className="space-y-2 bg-slate-950/20 border border-slate-800 p-4.5 rounded-xl">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200 flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4 text-blue-400" />
                    Deep Municipal Financial Logic
                  </h4>
                  <p className="text-[11.5px] text-slate-300 leading-relaxed font-sans">
                    {activePillarDetail.underlyingLogic}
                  </p>
                </div>

                {/* Relevant Ratios List */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                    Deterministic Metric Formulas & Targets (M1 - M10)
                  </h4>
                  
                  <div className="grid grid-cols-1 gap-4">
                    {activePillarDetail.ratios.map((ratio) => (
                      <div 
                        key={ratio.code}
                        className="bg-slate-950/40 border border-slate-850 hover:border-slate-800 rounded-xl p-4 transition-all space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900 pb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded">
                              {ratio.code}
                            </span>
                            <span className="text-xs font-bold text-white font-sans">
                              {ratio.name}
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-1.5 text-[10px] font-mono">
                            <span className="text-slate-500 uppercase">Target:</span>
                            <span className="text-emerald-400 font-bold bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-900/40">
                              {ratio.target}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 text-xs">
                          <div className="md:col-span-5 space-y-1">
                            <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">
                              Mathematical Formula
                            </span>
                            <code className="block bg-slate-900/80 px-2.5 py-1.5 rounded border border-slate-850 font-mono text-[10px] text-emerald-400 whitespace-pre-wrap leading-tight">
                              {ratio.formula}
                            </code>
                          </div>

                          <div className="md:col-span-1 border-r border-slate-850/60 hidden md:block" />

                          <div className="md:col-span-6 space-y-1">
                            <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">
                              Why this matters in audits
                            </span>
                            <p className="text-[11px] text-slate-300 leading-relaxed font-sans">
                              {ratio.explanation}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Regulatory Framework Alignment */}
                <div className="border-t border-slate-800/80 pt-4 flex items-start gap-2.5 text-[10.5px] text-slate-400">
                  <div className="p-1.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 flex-shrink-0">
                    <AlertTriangle className="w-3.5 h-3.5" />
                  </div>
                  <div className="space-y-0.5 leading-relaxed">
                    <span className="font-bold text-slate-300 block uppercase text-[9px] tracking-wider">
                      Regulatory Compliance Context
                    </span>
                    <p>{activePillarDetail.regulatoryContext}</p>
                  </div>
                </div>

              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-slate-800 bg-slate-950/40 flex justify-between items-center text-xs text-slate-500 font-mono">
              <span className="hidden sm:inline">FCAM Blueprint Revision: 2026.06.KPKT</span>
              <button
                onClick={onClose}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-750 border border-slate-700 text-slate-200 font-bold font-sans rounded-lg transition-all cursor-pointer hover:text-white"
              >
                Close Documentation
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
