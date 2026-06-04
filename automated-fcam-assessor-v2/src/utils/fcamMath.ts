/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FCAMVariables, FCAMRatios, AutopsyAssessment } from "../types";

/**
 * Safely performs division, returning null if the denominator is zero.
 */
export function safeDivide(numerator: number, denominator: number): number | null {
  if (!denominator || denominator === 0) {
    return null;
  }
  return numerator / denominator;
}

/**
 * Computes all 10 FCAM ratios from the 14 numerical variables.
 */
export function calculateFCAMRatios(vars: Partial<FCAMVariables>): FCAMRatios {
  const v1 = Number(vars.v1) || 0;
  const v2 = Number(vars.v2) || 0;
  const v3 = Number(vars.v3) || 0;
  const v4 = Number(vars.v4) || 0;
  const v5 = Number(vars.v5) || 0;
  const v6 = Number(vars.v6) || 0;
  const v7 = Number(vars.v7) || 0;
  const v8 = Number(vars.v8) || 0;
  const v10 = Number(vars.v10) || 0;
  const v11 = Number(vars.v11) || 0;
  const v12 = Number(vars.v12) || 0;
  const v13 = Number(vars.v13) || 0;
  const v14 = Number(vars.v14) || 0;

  return {
    m1: safeDivide(v1, v2) ?? 0,
    m2: safeDivide(v3, v4) ?? 0,
    m3: safeDivide(v5, v4) ?? 0,
    m4: safeDivide(v6, v4) ?? 0,
    m5: safeDivide(v8, v7) ?? 0,
    m6: safeDivide(v4 - v7, v4) ?? 0,
    m7: safeDivide(v10, v11) ?? 0,
    m8: safeDivide(v4, v12) ?? 0,
    m9: safeDivide(v7, v13) ?? 0,
    m10: safeDivide(v14, v7) ?? 0,
  };
}

/**
 * Runs the deterministic qualitative diagnosis rules.
 */
export function runAutopsyRules(vars: FCAMVariables, ratios: FCAMRatios): Omit<AutopsyAssessment, "explanation"> {
  // Rule 1: Sustainability is Immediate Solvency (M1 > 1.0) AND Intergenerational Equity (M7 > 1.0)
  const financiallySustainable = ratios.m1 > 1.0 && ratios.m7 > 1.0;

  // Rule 2: Phantom Wealth (M2 > 15%)
  const phantomWealthWarning = ratios.m2 > 0.15;

  // Rule 3: Balanced Budget Illusion (M7 is low < 1.0, but M10 is high e.g. > 3.0)
  const balancedBudgetIllusion = ratios.m7 < 1.0 && ratios.m10 > 3.0;

  // Rule 4: Structural Rigidity (M5 > 25%)
  const structuralRigidity = ratios.m5 > 0.25;

  // Rule 5: MPSAS 23 Anomalies (M6 shows massive surplus while cash V1 is relatively low compared to the surplus)
  // E.g., if operating surplus (V4 - V7) is extremely high, but Cash (V1) didn't increase significantly,
  // or simply if M6 > 30% but Cash (V1) is less than half of that annual revenue.
  // In the case of MPKS 2023, M6 was 55.9% but Cash (V1 = 86.57M) was far lower than the surplus paper-asset injection (132.6M).
  const mpsasAnomalies = ratios.m6 > 0.3 && (vars.v1 < (vars.v4 - vars.v7));

  return {
    financiallySustainable,
    phantomWealthWarning,
    balancedBudgetIllusion,
    structuralRigidity,
    mpsasAnomalies,
  };
}

/**
 * Strips non-numeric characters and converts string value to absolute RM number in Millions or exact value
 */
export function cleanRMValue(val: string): number {
  if (!val) return 0;
  // Extract numbers, period, or handles K, M, B abbreviations
  const cleanStr = val.toUpperCase().replace(/[^\d.KMB]/g, "");
  let num = parseFloat(cleanStr);
  if (isNaN(num)) return 0;
  if (cleanStr.includes("M") || cleanStr.includes("MILLION")) {
    num = num * 1000000;
  } else if (cleanStr.includes("K") || cleanStr.includes("THOUSAND")) {
    num = num * 1000;
  } else if (cleanStr.includes("B") || cleanStr.includes("BILLION")) {
    num = num * 1000000000;
  }
  return num;
}

/**
 * Generates structured, standard-compliant forensic auditor flags based on computed ratios and variables.
 */
export function generateForensicFlags(vars: FCAMVariables, ratios: FCAMRatios): ForensicFlag[] {
  const flags: ForensicFlag[] = [];

  // M1 (Strict Cash) Checks
  if (ratios.m1 < 1.0) {
    flags.push({
      severity: "CRITICAL",
      metric: "M1",
      headline: "Severe Liquidity Stress & Default Danger",
      detail: `The strict cash ratio sits at ${ratios.m1.toFixed(2)}x, falling below the mandatory 1.00x solvency benchmark. Available liquid cash of RM ${(vars.v1 / 1000000).toFixed(2)}M is insufficient to cover immediate current liabilities of RM ${(vars.v2 / 1000000).toFixed(2)}M.`,
      mpsasRef: "MPSAS 1"
    });
  } else if (ratios.m1 < 1.3) {
    flags.push({
      severity: "MODERATE",
      metric: "M1",
      headline: "Marginal Liquidity Buffer Alert",
      detail: `At ${ratios.m1.toFixed(2)}x coverage, the cash reserve offers a precarious safety margin against cash collection delays or unexpected operating expenditure.`,
      mpsasRef: "MPSAS 1"
    });
  } else {
    flags.push({
      severity: "INFORMATIONAL",
      metric: "M1",
      headline: "Excellent Solvency & Cash Coverage",
      detail: `With ${ratios.m1.toFixed(2)}x currency backing, the authority maintains excellent capability to meet all near-term contractual bills immediately.`,
      mpsasRef: "MPSAS 1"
    });
  }

  // M7 (Asset Replenishment) Capital replacement rates
  if (ratios.m7 < 0.25) {
    flags.push({
      severity: "CRITICAL",
      metric: "M7",
      headline: "Catastrophic Infrastructure Reinvestment Deficit",
      detail: `Asset replenishment ratio of ${ratios.m7.toFixed(2)}x is deeply substandard. Modernization expenditure of RM ${(vars.v10 / 1000000).toFixed(2)}M covers less than a quarter of the annual physical wear-and-tear of RM ${(vars.v11 / 1000000).toFixed(2)}M.`,
      mpsasRef: "MPSAS 17"
    });
  } else if (ratios.m7 < 1.0) {
    flags.push({
      severity: "MODERATE",
      metric: "M7",
      headline: "Infrastructure Replenishment Backlog",
      detail: `Capital replenishment is lagging behind depreciation (ratio: ${ratios.m7.toFixed(2)}x). Sustained low spending defers heavy asset rehabilitation to future taxpayers.`,
      mpsasRef: "MPSAS 17"
    });
  } else {
    flags.push({
      severity: "INFORMATIONAL",
      metric: "M7",
      headline: "Positive Intergenerational Equity Reinvestment",
      detail: `Replenishment ratio of ${ratios.m7.toFixed(2)}x shows active reinvestment exceeding depreciation, effectively maintaining the municipal asset base.`,
      mpsasRef: "MPSAS 17"
    });
  }

  // M2 (Receivables Burden) tax uncollected arrears
  if (ratios.m2 > 0.15) {
    flags.push({
      severity: "CRITICAL",
      metric: "M2",
      headline: "Illiquid Tax Arrears & 'Phantom' Surplus",
      detail: `Outstanding non-exchange tax receivables represent ${(ratios.m2 * 100).toFixed(1)}% of total revenues. RM ${(vars.v3 / 1000000).toFixed(2)}M is locked up as paper wealth, masking genuine liquid cash deficits.`,
      mpsasRef: "MPSAS 23"
    });
  } else if (ratios.m2 > 0.08) {
    flags.push({
      severity: "MODERATE",
      metric: "M2",
      headline: "Elevated Uncollected Property Taxes",
      detail: `With receivables burden at ${(ratios.m2 * 100).toFixed(1)}%, recovery rate is sluggish. Stepped-up administrative recoveries are needed to prevent cash flow lockup.`,
      mpsasRef: "MPSAS 23"
    });
  }

  // M5 (Personnel Emoluments) rigid structural overhead
  if (ratios.m5 > 0.25) {
    flags.push({
      severity: "MODERATE",
      metric: "M5",
      headline: "Structural Rigidity & Personnel Overhead",
      detail: `Personnel salaries and benefits consume ${(ratios.m5 * 100).toFixed(1)}% of municipal expenses. Rigidity hampers ability to scale outlays down during stress.`,
      mpsasRef: null
    });
  }

  // M6 (Operating margin) Accrual surpluses or deficits
  if (ratios.m6 < 0.0) {
    flags.push({
      severity: "CRITICAL",
      metric: "M6",
      headline: "Accrual Operating Deficit Exposure",
      detail: `True operating margin is negative at ${(ratios.m6 * 100).toFixed(1)}%. Recurring expenditure consumes more than total revenue, signaling serious structural imbalance.`,
      mpsasRef: "MPSAS 1"
    });
  } else if (ratios.m6 > 0.30 && vars.v1 < (vars.v4 - vars.v7)) {
    flags.push({
      severity: "MODERATE",
      metric: "M6",
      headline: "MPSAS 23 Non-Cash Transfer Anomaly",
      detail: `A high ${(ratios.m6 * 100).toFixed(1)}% margin but low liquid cash indicates revenue is boosted by recognition of transferred state roads without corresponding deposits.`,
      mpsasRef: "MPSAS 23"
    });
  }

  // Budget comparison checks (M8 or M9 over-run)
  if (ratios.m9 > 1.05) {
    flags.push({
      severity: "MODERATE",
      metric: "M9",
      headline: "Adverse Expenditure Budget Variance",
      detail: `Spent RM ${(vars.v7 / 1000000).toFixed(2)}M against an original budget of RM ${(vars.v13 / 1000000).toFixed(2)}M (expenditure ratio: ${ratios.m9.toFixed(2)}x), showing weak cost control.`,
      mpsasRef: "MPSAS 24"
    });
  }

  // Balanced Budget Illusion
  if (ratios.m7 < 1.0 && ratios.m10 > 3.0) {
    flags.push({
      severity: "CRITICAL",
      metric: "M10",
      headline: "Balanced Budget Illusion (Deceptive Reserves)",
      detail: `The council reports a solid ${ratios.m10.toFixed(1)} years of operational reserve (RM ${(vars.v14 / 1000000).toFixed(2)}M) but starving local asset replenishment to just ${ratios.m7.toFixed(2)}x.`,
      mpsasRef: null
    });
  }

  // Ensure unique, sorted (CRITICAL, MODERATE, INFORMATIONAL)
  const ranking = { CRITICAL: 1, MODERATE: 2, INFORMATIONAL: 3 };
  const sortedFlags = flags.sort((a, b) => ranking[a.severity] - ranking[b.severity]);
  return sortedFlags.slice(0, 6); // Max 6 flags as spec
}

export interface ForensicFlag {
  severity: "CRITICAL" | "MODERATE" | "INFORMATIONAL";
  metric: string;
  headline: string;
  detail: string;
  mpsasRef: string | null;
}
