/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from "react";
import { AlertCircle, Activity, TrendingUp, HelpCircle, ShieldAlert, AlertTriangle, Users } from "lucide-react";
import { AuditRecord } from "../types";
import { detectStatisticalAnomalies, AnomalyAlert } from "../utils/anomalyDetection";

interface AnomalyAlertsPanelProps {
  activeRecord: AuditRecord;
  allRecords: AuditRecord[];
}

export function AnomalyAlertsPanel({ activeRecord, allRecords }: AnomalyAlertsPanelProps) {
  const alerts = useMemo(() => {
    return detectStatisticalAnomalies(activeRecord, allRecords);
  }, [activeRecord, allRecords]);

  const stats = useMemo(() => {
    const dangerCount = alerts.filter(a => a.severity === "danger").length;
    const warningCount = alerts.filter(a => a.severity === "warning").length;
    return { dangerCount, warningCount, totalCount: alerts.length };
  }, [alerts]);

  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 transition-all shadow-lg space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-4">
        <div>
          <span className="text-[10px] font-mono text-cyan-400 tracking-widest uppercase flex items-center gap-1.5 font-bold">
            <Activity className="w-3.5 h-3.5 animate-pulse" />
            Statistical Outlier & Anomaly Auditor
          </span>
          <h2 className="text-lg font-display font-bold text-white tracking-tight mt-1 flex items-center gap-2">
            Forensic Statistical Scorecard
            {stats.totalCount > 0 && (
              <span className="text-xs px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 font-mono font-bold">
                {stats.totalCount} Anomalies
              </span>
            )}
          </h2>
          <p className="text-[11px] text-slate-400">
            Real-time Z-Score analysis & IQR Outliers computed against other financial periods and local government authorities.
          </p>
        </div>

        {/* Counter Pill summaries */}
        <div className="flex gap-2">
          <div className="px-3 py-1.5 bg-rose-500/10 border border-rose-500/20 rounded text-[10px] font-mono font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
            <ShieldAlert className="w-3 h-3" />
            Danger: {stats.dangerCount}
          </div>
          <div className="px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 rounded text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
            <AlertTriangle className="w-3 h-3" />
            Warning: {stats.warningCount}
          </div>
        </div>
      </div>

      {/* Main Alert List */}
      {alerts.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-8 bg-slate-950/30 rounded-xl border border-slate-800/50 text-center space-y-2">
          <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            ✓
          </div>
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">No Anomalies Found</h3>
          <p className="text-[10px] text-slate-500 max-w-sm">
            Variables V1 to V14 and ratios M1 to M10 are conforming strictly within standard historical trends and local peer group standard deviations.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {alerts.map((alert, idx) => {
            const isDanger = alert.severity === "danger";
            
            // Types configurations
            let typePill = "bg-cyan-500/10 text-cyan-400 border-cyan-500/20";
            let typeLabel = "IQR Outlier";
            let typeIcon = <HelpCircle className="w-3.5 h-3.5" />;

            if (alert.type === "historical_deviation") {
              typePill = "bg-pink-500/10 text-pink-400 border-pink-500/20";
              typeLabel = "Historical Trend Deviation";
              typeIcon = <TrendingUp className="w-3.5 h-3.5" />;
            } else if (alert.type === "peer_deviation") {
              typePill = "bg-purple-500/10 text-purple-400 border-purple-500/20";
              typeLabel = "Peer Group Deflection";
              typeIcon = <Users className="w-3.5 h-3.5" />;
            }

            const alertBg = isDanger 
              ? "bg-rose-950/10 border-rose-950/70 hover:border-rose-900" 
              : "bg-slate-950/20 border-slate-800/80 hover:border-slate-700";

            const badgeColor = isDanger
              ? "bg-rose-500/15 text-rose-400 border-rose-500/30"
              : "bg-amber-500/15 text-amber-400 border-amber-500/30";

            return (
              <div 
                key={idx} 
                className={`border rounded-xl p-4 flex flex-col justify-between transition-all shadow-md group ${alertBg}`}
              >
                <div>
                  <div className="flex justify-between items-center gap-2 mb-3">
                    <span className={`text-[8px] font-mono font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${typePill} flex items-center gap-1`}>
                      {typeIcon}
                      {typeLabel}
                    </span>
                    <span className={`text-[8px] font-mono font-bold px-2 py-0.5 rounded border uppercase tracking-wider ${badgeColor}`}>
                      {isDanger ? "Critical" : "Warning"}
                    </span>
                  </div>

                  <span className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-widest">{alert.metricCode}</span>
                  <h4 className="text-xs font-sans font-bold text-slate-200 mt-0.5">{alert.metricLabel}</h4>
                  
                  <p className="text-[11px] text-slate-400 mt-2 line-clamp-4 leading-relaxed group-hover:text-slate-300 transition-colors">
                    {alert.explanation}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-900 flex justify-between items-center text-[10px] font-mono">
                  <div className="flex flex-col">
                    <span className="text-[8px] text-slate-600 uppercase">Actual</span>
                    <span className="text-white font-bold">
                      {alert.metricCode.startsWith("V") 
                        ? `RM ${(alert.currentValue / 1000000).toFixed(2)}M`
                        : alert.currentValue.toFixed(4)
                      }
                    </span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[8px] text-slate-600 uppercase">
                      {alert.type === "iqr_outlier" ? "IQR Boundary" : "Expected Mean"}
                    </span>
                    <span className="text-slate-400 font-bold">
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
