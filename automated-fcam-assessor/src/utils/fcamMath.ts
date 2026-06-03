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
