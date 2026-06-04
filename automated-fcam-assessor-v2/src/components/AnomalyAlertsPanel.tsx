/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from "react";
import { AlertCircle, Activity, TrendingUp, HelpCircle, ShieldAlert, AlertTriangle, Users, CheckCircle2 } from "lucide-react";
import { AuditRecord } from "../types";
import { detectStatisticalAnomalies, AnomalyAlert } from "../utils/anomalyDetection";

interface AnomalyAlertsPanelProps {
  activeRecord: AuditRecord;
  allRecords: AuditRecord[];
}

export function AnomalyAlertsPanel({ activeRecord, allRecords }: AnomalyAlertsPanelProps) {
  const [severityFilter, setSeverityFilter] = useState<"all" | "high">("all");

  const rawAlerts = useMemo(() => {
    return detectStatisticalAnomalies(activeRecord, allRecords);
  }, [activeRecord, allRecords]);

  const alerts = useMemo(() => {
    if (severityFilter === "high") {
      return rawAlerts.filter(a => a.severity === "danger");
    }
    return rawAlerts;
  }, [rawAlerts, severityFilter]);

  const stats = useMemo(() => {
    const dangerCount = rawAlerts.filter(a => a.severity === "danger").length;
    const warningCount = rawAlerts.filter(a => a.severity === "warning").length;
    return { dangerCount, warningCount, totalCount: rawAlerts.length };
  }, [rawAlerts]);

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 transition-all shadow-sm space-y-6 md:p-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-100 pb-5">
        <div>
          <span className="text-[10px] font-mono text-emerald-700 tracking-widest uppercase flex items-center gap-1.5 font-bold mb-1.5">
            <Activity className="w-3.5 h-3.5 animate-pulse text-emerald-500" />
            Statistical Outlier & Anomaly Auditor
          </span>
          <h2 className="text-xl font-sans font-black text-gray-900 tracking-tight mt-0 flex items-center gap-2">
            Forensic Statistical Scorecard
            {stats.totalCount > 0 && (
              <span className="text-[10px] px-2.5 py-1 rounded-sm bg-rose-50 text-rose-700 border border-rose-200 font-mono font-bold ml-1 uppercase tracking-widest">
                {stats.totalCount} Anomalies
              </span>
            )}
          </h2>
          <p className="text-[11px] text-gray-500 mt-1 shadow-sm font-medium">
            Real-time Z-Score analysis & IQR Outliers computed against other financial periods and local government authorities.
          </p>
        </div>

        {/* Filter Dropdown + Counter Pill summaries */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 w-full md:w-auto">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest">Severity:</span>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as "all" | "high")}
              className="bg-white border border-gray-200 text-xs font-mono font-bold text-gray-700 py-1.5 px-3 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all cursor-pointer"
            >
              <option value="all">All Alerts</option>
              <option value="high">High Severity</option>
            </select>
          </div>

          <div className="flex gap-2 shrink-0 justify-end">
            <div className="px-3 py-1.5 bg-rose-50 border border-rose-100 rounded-md text-[10px] font-mono font-bold text-rose-700 uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
              <ShieldAlert className="w-3 w-3" />
              Danger: {stats.dangerCount}
            </div>
            <div className="px-3 py-1.5 bg-amber-50 border border-amber-100 rounded-md text-[10px] font-mono font-bold text-amber-700 uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
              <AlertTriangle className="w-3 w-3" />
              Warning: {stats.warningCount}
            </div>
          </div>
        </div>
      </div>

      {/* Main Alert List */}
      {alerts.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 bg-gray-50/50 rounded-2xl border border-gray-100 text-center space-y-3">
          <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shadow-sm">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-black text-gray-900 uppercase tracking-wide">No Anomalies Found</h3>
          <p className="text-xs text-gray-500 max-w-sm">
            {severityFilter === "high" 
              ? "No critical (danger) anomalies match current filter criteria. Total warnings are still visible under 'All Alerts'."
              : "Variables V1 to V14 and ratios M1 to M10 are conforming strictly within standard historical trends and local peer group standard deviations."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {alerts.map((alert, idx) => {
            const isDanger = alert.severity === "danger";
            
            // Types configurations
            let typePill = "bg-blue-50 text-blue-700 border-blue-200";
            let typeLabel = "IQR Outlier";
            let typeIcon = <HelpCircle className="w-3.5 h-3.5" />;

            if (alert.type === "historical_deviation") {
              typePill = "bg-cyan-50 text-cyan-700 border-cyan-200";
              typeLabel = "Historical Trend Deviation";
              typeIcon = <TrendingUp className="w-3.5 h-3.5" />;
            } else if (alert.type === "peer_deviation") {
              typePill = "bg-indigo-50 text-indigo-700 border-indigo-200";
              typeLabel = "Peer Group Deflection";
              typeIcon = <Users className="w-3.5 h-3.5" />;
            }

            const alertBg = isDanger 
              ? "bg-rose-50/10 border-rose-200 hover:border-rose-300 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.03)]" 
              : "bg-white border-gray-200 hover:border-gray-300 shadow-[0_2px_8px_-2px_rgba(0,0,0,0.02)]";

            const badgeColor = isDanger
              ? "bg-rose-100 text-rose-800 border-rose-200"
              : "bg-amber-100 text-amber-800 border-amber-200";

            return (
              <div 
                key={idx} 
                className={`border rounded-2xl p-5 flex flex-col justify-between transition-all group ${alertBg}`}
              >
                <div>
                  <div className="flex justify-between items-center gap-2 mb-3 px-1">
                    <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${typePill} flex items-center gap-1.5`}>
                      {typeIcon}
                      {typeLabel}
                    </span>
                    <span className={`text-[9px] font-mono font-black px-2 py-0.5 rounded border uppercase tracking-wider ${badgeColor}`}>
                      {isDanger ? "Critical" : "Warning"}
                    </span>
                  </div>

                  <span className="text-[10px] font-mono text-gray-500 font-bold uppercase tracking-widest px-1">{alert.metricCode}</span>
                  <h4 className="text-sm font-sans font-black text-gray-900 mt-1 px-1">{alert.metricLabel}</h4>
                  
                  <p className="text-[11px] text-gray-600 mt-2 line-clamp-4 leading-relaxed group-hover:text-gray-900 transition-colors px-1 text-justify">
                    {alert.explanation}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-gray-100 flex justify-between items-center text-[10px] font-mono px-1">
                  <div className="flex flex-col">
                    <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">Actual</span>
                    <span className="text-gray-900 font-black">
                      {alert.metricCode.startsWith("V") 
                        ? `RM ${(alert.currentValue / 1000000).toFixed(2)}M`
                        : alert.currentValue.toFixed(4)
                      }
                    </span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[9px] text-gray-400 font-bold uppercase tracking-wider">
                      {alert.type === "iqr_outlier" ? "IQR Boundary" : "Expected Mean"}
                    </span>
                    <span className="text-gray-600 font-bold">
                      {alert.metricCode.startsWith("V") 
                        ? `RM ${(alert.benchmarkValue / 1000000).toFixed(2)}M`
                        : alert.benchmarkValue.toFixed(4)
                      }
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
