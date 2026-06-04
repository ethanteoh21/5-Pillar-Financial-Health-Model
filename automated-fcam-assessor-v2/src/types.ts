/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface FCAMVariables {
  v1: number; // Cash and Cash Equivalents
  v2: number; // Total Current Liabilities
  v3: number; // Non-Exchange Receivables
  v4: number; // Total Revenue
  v5: number; // Assessment Tax Revenue
  v6: number; // Government Grants & Contributions
  v7: number; // Total Expenditure
  v8: number; // Emoluments / Personnel Costs
  v9: number; // Calculated: Surplus / Deficit (V4 - V7)
  v10: number; // Capital Expenditure
  v11: number; // Total Depreciation & Amortization
  v12: number; // Original Budgeted Revenue
  v13: number; // Original Budgeted Expenditure
  v14: number; // Unrestricted Equity Reserve
}

export interface FCAMRatios {
  m1: number; // Strict Cash Ratio (Target > 1.0)
  m2: number; // Receivables Burden
  m3: number; // Core Tax Reliance
  m4: number; // Grant Dependency
  m5: number; // Personnel Burden
  m6: number; // True Operating Margin
  m7: number; // Asset Replenishment (Target > 1.0)
  m8: number; // Revenue Realization
  m9: number; // Expenditure Control
  m10: number; // Reserve Buffer
}

export interface AutopsyAssessment {
  financiallySustainable: boolean;
  phantomWealthWarning: boolean;
  balancedBudgetIllusion: boolean;
  structuralRigidity: boolean;
  mpsasAnomalies: boolean;
  explanation: string;
}

export interface ForensicFlag {
  severity: "CRITICAL" | "MODERATE" | "INFORMATIONAL";
  metric: string;
  headline: string;
  detail: string;
  mpsasRef: string | null;
}

export interface AuditRecord {
  id: string;
  councilName: string; // e.g., "Majlis Perbandaran Kuala Selangor" or "Majlis Perbandaran Hulu Selangor"
  year: number;
  variables: FCAMVariables;
  ratios: FCAMRatios;
  assessment: AutopsyAssessment;
  isUploaded?: boolean;
  confidenceScore?: number;
  confidenceExplanation?: string;
  forensicFlags?: ForensicFlag[];
}
