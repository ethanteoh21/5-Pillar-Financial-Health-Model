import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BookOpen, 
  Droplets, 
  Coins, 
  Scale, 
  Construction, 
  ClipboardCheck, 
  HelpCircle, 
  AlertTriangle,
  Info
} from "lucide-react";

type PillarId = 1 | 2 | 3 | 4 | 5;

interface PillarDetail {
  id: PillarId;
  name: string;
  malayName: string;
  icon: React.ReactNode;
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

export function FCAMFrameworkView() {
  const [activePillar, setActivePillar] = useState<PillarId>(1);

  const pillars: PillarDetail[] = [
    {
      id: 1,
      name: "Liquidity & Solvency",
      malayName: "Kecairan & Solvensi Semasa",
      icon: <Droplets className="w-5 h-5" />,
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
    <div className="flex flex-col h-full bg-white font-sans text-gray-800">
      {/* Header */}
      <div className="flex justify-between items-center px-8 py-6 border-b border-gray-100 bg-gray-50/50">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
            <BookOpen className="w-6 h-6 text-emerald-700" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 tracking-tight">
              5-Pillar FCAM Framework Blueprint
            </h2>
            <p className="text-xs text-gray-500 mt-1 font-medium tracking-wide">
              Interactive structural documentation detailing KPKT Municipal Fiscal Solvency & Capital Health Logic.
            </p>
          </div>
        </div>
      </div>

      {/* Content Body split into Sidebar and Main panels */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Pillar Selector Sidebar */}
        <div className="w-full lg:w-72 border-b lg:border-b-0 lg:border-r border-gray-100 bg-gray-50 p-6 space-y-3 overflow-y-auto shrink-0">
          <span className="text-[10px] font-bold font-mono text-gray-400 uppercase tracking-widest block px-2 mb-4">
            FCAM Framework Pillars
          </span>
          {pillars.map((pillar) => {
            const isActive = activePillar === pillar.id;
            return (
              <button
                key={pillar.id}
                onClick={() => setActivePillar(pillar.id)}
                className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-xl text-left text-sm font-medium border transition-all cursor-pointer select-none ${
                  isActive
                    ? `bg-white border-gray-200 text-gray-900 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)]`
                    : "bg-transparent border-transparent text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <div className={`p-2 rounded-lg ${
                  isActive 
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
                    : "bg-white text-gray-400 border border-gray-200 shadow-sm"
                }`}>
                  {pillar.icon}
                </div>
                <div className="truncate">
                  <span className="block font-sans text-sm font-bold leading-tight mb-0.5">
                    Pillar {pillar.id}: {pillar.name}
                  </span>
                  <span className="block text-[10px] font-mono text-gray-400 truncate lowercase tracking-wide">
                    {pillar.malayName}
                  </span>
                </div>
              </button>
            );
          })}

          <div className="hidden md:block pt-8 px-2 space-y-3">
            <div className="p-4 bg-white border border-gray-200 rounded-xl text-xs text-gray-600 leading-relaxed font-sans shadow-sm">
              <span className="font-bold flex items-center gap-1.5 uppercase block text-[10px] tracking-wider mb-2 text-gray-900">
                <Info className="w-4 h-4 text-emerald-700" />
                About the Model
              </span>
              The <strong>Financial Condition Assessment Model (FCAM)</strong> is used by the Ministry to audit, assess, and monitor the long-term solvency of Selangor municipal councils under Akta 171.
            </div>
          </div>
        </div>

        {/* Main Pillar Detail View */}
        <div className="flex-1 p-8 overflow-y-auto space-y-8 bg-white">
          <AnimatePresence mode="popLayout">
          <motion.div 
            key={activePillarDetail.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-8"
          >
            {/* Header Profile */}
            <div className="space-y-4 max-w-4xl">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-[10px] font-bold font-mono tracking-wider uppercase text-emerald-700 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-100">
                  Pillar {activePillarDetail.id} Structure
                </span>
                <span className="text-gray-300 select-none">|</span>
                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest font-bold">
                  {activePillarDetail.malayName}
                </span>
              </div>

              <h3 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                {activePillarDetail.name}
              </h3>

              <p className="text-sm text-gray-600 bg-gray-50 border border-gray-100 p-5 rounded-2xl leading-relaxed font-medium">
                {activePillarDetail.summary}
              </p>
            </div>

            {/* Underlying Municipal Logic Section */}
            <div className="space-y-3 max-w-4xl bg-white border border-gray-100 p-6 rounded-2xl shadow-sm">
              <h4 className="text-xs font-bold uppercase tracking-widest text-gray-900 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-emerald-600" />
                Deep Municipal Financial Logic
              </h4>
              <p className="text-[13px] text-gray-600 leading-relaxed font-sans">
                {activePillarDetail.underlyingLogic}
              </p>
            </div>

            {/* Relevant Ratios List */}
            <div className="space-y-4 max-w-full">
              <h4 className="text-xs font-bold uppercase tracking-widest text-gray-500 border-b border-gray-100 pb-3">
                Deterministic Metric Formulas & Targets (M1 - M10)
              </h4>
              
              <div className="grid grid-cols-1 gap-5 pt-2">
                {activePillarDetail.ratios.map((ratio) => (
                  <div 
                    key={ratio.code}
                    className="bg-white border border-gray-100 rounded-2xl p-6 transition-all space-y-4 shadow-sm hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:border-gray-200"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-50 pb-4">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-mono font-bold bg-gray-900 text-white px-3 py-1 rounded">
                          {ratio.code}
                        </span>
                        <span className="text-sm font-bold text-gray-900 font-sans">
                          {ratio.name}
                        </span>
                      </div>
                      
                      <div className="flex items-center gap-2 text-xs font-mono">
                        <span className="text-gray-400 uppercase tracking-wide">Target:</span>
                        <span className="text-emerald-700 font-bold bg-emerald-50 px-3 py-1 rounded border border-emerald-100">
                          {ratio.target}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 text-sm">
                      <div className="xl:col-span-5 space-y-2">
                        <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block font-bold">
                          Mathematical Formula
                        </span>
                        <code className="block bg-gray-50 px-4 py-3 rounded-xl border border-gray-100 font-mono text-xs text-gray-800 whitespace-pre-wrap leading-relaxed">
                          {ratio.formula}
                        </code>
                      </div>

                      <div className="xl:col-span-1 border-r border-gray-100 hidden xl:block" />

                      <div className="xl:col-span-6 space-y-2">
                        <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block font-bold">
                          Why this matters in audits
                        </span>
                        <p className="text-[13px] text-gray-600 leading-relaxed font-sans">
                          {ratio.explanation}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Regulatory Framework Alignment */}
            <div className="mt-8 p-6 bg-amber-50 border border-amber-100 rounded-2xl flex items-start gap-4 text-sm text-amber-900 max-w-4xl">
              <div className="p-2 rounded-lg bg-white border border-amber-200 flex-shrink-0 shadow-sm">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
              </div>
              <div className="space-y-1.5 leading-relaxed">
                <span className="font-bold uppercase text-[10px] tracking-widest text-amber-700/80 block">
                  Regulatory Compliance Context
                </span>
                <p className="font-medium">{activePillarDetail.regulatoryContext}</p>
              </div>
            </div>

          </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
