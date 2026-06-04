/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AuditRecord, FCAMVariables, FCAMRatios } from "../types";

export interface AnomalyAlert {
  metricCode: string; // e.g., "M1" or "V8"
  metricLabel: string;
  type: "historical_deviation" | "peer_deviation" | "iqr_outlier";
  severity: "danger" | "warning";
  currentValue: number;
  benchmarkValue: number; // Can be mean, median, or upper/lower IQR threshold
  score: number; // Z-score or factor
  explanation: string;
}

const METRIC_LABELS: Record<string, string> = {
  v1: "Tunai dan Kesetaraan Tunai (V1)",
  v2: "Jumlah Liabiliti Semasa (V2)",
  v3: "Penghutang Bukan Pertukaran (V3)",
  v4: "Jumlah Hasil (V4)",
  v5: "Hasil Cukai Taksiran (V5)",
  v6: "Geran dan Sumbangan Kerajaan (V6)",
  v7: "Jumlah Perbelanjaan (V7)",
  v8: "Emolumen / Personnel (V8)",
  v9: "Lebihan Terkumpul Semasa (V9)",
  v10: "Perbelanjaan Modal (V10)",
  v11: "Susut Nilai dan Pelunasan (V11)",
  v12: "Hasil Dianggarkan (V12)",
  v13: "Perbelanjaan Dianggarkan (V13)",
  v14: "Kumpulan Wang Majlis (V14)",
  m1: "Strict Cash Ratio (M1)",
  m2: "Receivables Burden (M2)",
  m3: "Core Tax Reliance (M3)",
  m4: "Grant Dependency (M4)",
  m5: "Personnel Burden (M5)",
  m6: "True Operating Margin (M6)",
  m7: "Asset Replenishment (M7)",
  m8: "Revenue Realization (M8)",
  m9: "Expenditure Control (M9)",
  m10: "Reserve Buffer Ratio (M10)",
};

const IS_VARIABLE = (key: string) => key.startsWith("v");

// Format values nicely for the alert texts
function formatVal(code: string, val: number): string {
  if (isNaN(val) || val === null || val === undefined) return "N/A";
  if (IS_VARIABLE(code)) {
    return `RM ${(val / 1000000).toFixed(3)}M`;
  }
  const percentageRatios = ["m2", "m3", "m4", "m5", "m6"];
  if (percentageRatios.includes(code)) {
    return `${(val * 100).toFixed(1)}%`;
  }
  if (code === "m10") {
    return `${val.toFixed(2)} Years`;
  }
  return `${val.toFixed(2)}x`;
}

/**
 * Perform statistical analysis to detect anomalies for a specific active record.
 * Compare current active values with standard historic bounds and sibling peers.
 */
export function detectStatisticalAnomalies(
  activeRecord: AuditRecord,
  allRecords: AuditRecord[]
): AnomalyAlert[] {
  const alerts: AnomalyAlert[] = [];
  const { variables, ratios, councilName, year } = activeRecord;

  // Flatten both variables and ratios key-value pairs
  const activeMetrics: Record<string, number> = {};
  Object.keys(variables).forEach((k) => {
    activeMetrics[k] = variables[k as keyof FCAMVariables];
  });
  Object.keys(ratios).forEach((k) => {
    activeMetrics[k] = ratios[k as keyof FCAMRatios];
  });

  const allKeys = Object.keys(METRIC_LABELS);

  // Group other records for peer comparison and historical comparison
  const historicalRecords = allRecords.filter(
    (r) => r.councilName === councilName
  );
  const peerRecords = allRecords; // All councils and periods can act as peer backdrop

  allKeys.forEach((key) => {
    const activeValue = activeMetrics[key];
    if (activeValue === undefined) return;

    // -------------------------------------------------------------
    // 1. Historical Deviation detection (Z-Score from self historical average)
    // -------------------------------------------------------------
    if (historicalRecords.length >= 3) {
      // Gather list of values for other years
      const historicalValues = historicalRecords
        .filter((r) => r.year !== year)
        .map((r) => {
          if (IS_VARIABLE(key)) {
            return r.variables[key as keyof FCAMVariables] || 0;
          } else {
            return r.ratios[key as keyof FCAMRatios] || 0;
          }
        });

      if (historicalValues.length >= 2) {
        const sum = historicalValues.reduce((a, b) => a + b, 0);
        const mean = sum / historicalValues.length;
        const variance =
          historicalValues.reduce((a, b) => a + Math.pow(b - mean, 2), 0) /
          (historicalValues.length - 1);
        const stdDev = Math.sqrt(variance);

        if (stdDev > 0) {
          const zScore = (activeValue - mean) / stdDev;
          const absZ = Math.abs(zScore);

          if (absZ >= 1.5) {
            const level = absZ >= 2.0 ? "danger" : "warning";
            const dir = zScore > 0 ? "surge (above average)" : "contraction (below average)";

            alerts.push({
              metricCode: key.toUpperCase(),
              metricLabel: METRIC_LABELS[key],
              type: "historical_deviation",
              severity: level,
              currentValue: activeValue,
              benchmarkValue: mean,
              score: zScore,
              explanation: `The value for ${METRIC_LABELS[key]} (${formatVal(key, activeValue)}) deviates significantly from its own multi-year historical average (${formatVal(key, mean)}). Calculated Z-Score is ${zScore.toFixed(2)}, indicating a sudden fiscal ${dir}.`
            });
          }
        }
      }
    }

    // -------------------------------------------------------------
    // 2. Peer Group Deviation detection (Z-Score from all councils distribution)
    // -------------------------------------------------------------
    if (peerRecords.length >= 4) {
      const peerValues = peerRecords
        .filter((r) => r.id !== activeRecord.id)
        .map((r) => {
          if (IS_VARIABLE(key)) {
            return r.variables[key as keyof FCAMVariables] || 0;
          } else {
            return r.ratios[key as keyof FCAMRatios] || 0;
          }
        });

      const sum = peerValues.reduce((a, b) => a + b, 0);
      const mean = sum / peerValues.length;
      const variance =
        peerValues.reduce((a, b) => a + Math.pow(b - mean, 2), 0) /
        (peerValues.length - 1);
      const stdDev = Math.sqrt(variance);

      if (stdDev > 0) {
        const zScore = (activeValue - mean) / stdDev;
        const absZ = Math.abs(zScore);

        if (absZ >= 1.75) {
          const level = absZ >= 2.3 ? "danger" : "warning";
          const dir = zScore > 0 ? "highly elevated" : "severely suppressed";

          alerts.push({
            metricCode: key.toUpperCase(),
            metricLabel: METRIC_LABELS[key],
            type: "peer_deviation",
            severity: level,
            currentValue: activeValue,
            benchmarkValue: mean,
            score: zScore,
            explanation: `Compared to its peer group distribution, this council's ${METRIC_LABELS[key]} of ${formatVal(key, activeValue)} is ${dir}. Peer group average is ${formatVal(key, mean)} (Z-score: ${zScore.toFixed(2)}).`
          });
        }
      }
    }

    // -------------------------------------------------------------
    // 3. IQR statistical outlier check (Interquartile Range Outliers)
    // -------------------------------------------------------------
    if (peerRecords.length >= 5) {
      const allValues = peerRecords.map((r) => {
        if (IS_VARIABLE(key)) {
          return r.variables[key as keyof FCAMVariables] || 0;
        } else {
          return r.ratios[key as keyof FCAMRatios] || 0;
        }
      });

      const sorted = [...allValues].sort((a, b) => a - b);
      const getPercentile = (p: number) => {
        const pos = (sorted.length - 1) * p;
        const base = Math.floor(pos);
        const rest = pos - base;
        if (sorted[base + 1] !== undefined) {
          return sorted[base] + rest * (sorted[base + 1] - sorted[base]);
        }
        return sorted[base];
      };

      const q1 = getPercentile(0.25);
      const q3 = getPercentile(0.75);
      const iqr = q3 - q1;

      if (iqr > 0) {
        const lowerBound = q1 - 1.5 * iqr;
        const upperBound = q3 + 1.5 * iqr;

        if (activeValue < lowerBound || activeValue > upperBound) {
          const isExtreme = activeValue < (q1 - 3 * iqr) || activeValue > (q3 + 3 * iqr);
          const boundToExplain = activeValue < lowerBound ? lowerBound : upperBound;
          const statusText = activeValue < lowerBound ? "extreme standard shortfall" : "extreme standard expansion";

          alerts.push({
            metricCode: key.toUpperCase(),
            metricLabel: METRIC_LABELS[key],
            type: "iqr_outlier",
            severity: isExtreme ? "danger" : "warning",
            currentValue: activeValue,
            benchmarkValue: boundToExplain,
            score: iqr,
            explanation: `Statistical outlier identified via Interquartile Range (IQR) analysis. ${METRIC_LABELS[key]} of ${formatVal(key, activeValue)} is outside the normal statistical range [${formatVal(key, lowerBound)}, ${formatVal(key, upperBound)}], marking it as an ${statusText} of local council asset profiles.`
          });
        }
      }
    }
  });

  return alerts;
}
