import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { AuditRecord, FCAMVariables, FCAMRatios } from "../types";

export function exportPDFFCAMReport(record: AuditRecord, liveRatios: FCAMRatios) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4"
  });

  const { councilName, year, variables, assessment, confidenceScore, confidenceExplanation } = record;

  // -------------------------------------------------------------------------
  // Helper Formatter Functions
  // -------------------------------------------------------------------------
  const formatRM = (val: number) => {
    return `RM ${(val / 1000000).toFixed(3)}M`;
  };

  const formatRatio = (code: string, val: number) => {
    const percentageRatios = ["m2", "m3", "m4", "m5", "m6"];
    if (percentageRatios.includes(code.toLowerCase())) {
      return `${(val * 100).toFixed(1)}%`;
    }
    if (code.toLowerCase() === "m10") {
      return `${val.toFixed(2)} Years`;
    }
    return `${val.toFixed(2)}x`;
  };

  const getMetricStatus = (code: string, val: number) => {
    switch (code.toUpperCase()) {
      case "M1":
        return val >= 1.0 ? "HEALTHY" : val < 0.6 ? "AT RISK" : "WATCH";
      case "M2":
        return val <= 0.15 ? "HEALTHY" : val > 0.25 ? "AT RISK" : "WATCH";
      case "M3":
        return val >= 0.35 ? "HEALTHY" : val < 0.20 ? "AT RISK" : "WATCH";
      case "M4":
        return val <= 0.25 ? "HEALTHY" : val > 0.45 ? "AT RISK" : "WATCH";
      case "M5":
        return val <= 0.25 ? "HEALTHY" : val > 0.35 ? "AT RISK" : "WATCH";
      case "M6":
        return val >= 0.05 ? "HEALTHY" : val < 0.0 ? "AT RISK" : "WATCH";
      case "M7":
        return val >= 1.0 ? "HEALTHY" : val < 0.3 ? "AT RISK" : "WATCH";
      case "M8":
        return val >= 0.95 && val <= 1.05 ? "HEALTHY" : (val < 0.85 || val > 1.15) ? "AT RISK" : "WATCH";
      case "M9":
        return val <= 1.00 ? "HEALTHY" : val > 1.08 ? "AT RISK" : "WATCH";
      case "M10":
        return val >= 3.0 ? "HEALTHY" : val < 1.0 ? "AT RISK" : "WATCH";
      default:
        return "SOUND";
    }
  };

  // -------------------------------------------------------------------------
  // PAGE 1: COVER HEADER & PRIMARY AUDITED INPUT VARIABLES
  // -------------------------------------------------------------------------
  
  // Outer frame & borders for Big Four consulting aesthetic
  doc.setDrawColor(26, 86, 219); // Cobalt Blue
  doc.setLineWidth(1.5);
  doc.line(15, 15, 195, 15); // Top header accent bar
  
  // Primary Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(17, 24, 39); // deep charcoal slate
  doc.text("FCAM FINANCIAL ASSESSMENT SUMMARY", 15, 30);
  
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(75, 85, 99); // slate gray
  doc.text("5-PILLAR MUNICIPAL SUSTAINABILITY MODEL · OFFICIAL AUDIT DIAGNOSTIC", 15, 36);

  // Corporate Info columns
  doc.setDrawColor(229, 231, 235);
  doc.setLineWidth(0.5);
  doc.line(15, 42, 195, 42); // spacer line

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(31, 41, 55);
  doc.text("LOCAL AUTHORITY (MAJLIS):", 15, 50);
  doc.setFont("helvetica", "normal");
  doc.text(councilName, 63, 50);

  doc.setFont("helvetica", "bold");
  doc.text("FISCAL YEAR OF RECORD:", 15, 56);
  doc.setFont("helvetica", "normal");
  doc.text(year.toString(), 63, 56);

  doc.setFont("helvetica", "bold");
  doc.text("EXTRACTOR CONFIDENCE:", 15, 62);
  const confColor = (confidenceScore ?? 100) >= 95 ? [5, 150, 105] : [217, 119, 6];
  doc.setTextColor(confColor[0], confColor[1], confColor[2]);
  doc.text(`${confidenceScore ?? 100}% Confidence Rate`, 63, 62);

  doc.setTextColor(111, 111, 111);
  doc.setFont("helvetica", "italic");
  doc.text(confidenceExplanation || "Auditing validation checklist completed.", 15, 68);

  doc.setDrawColor(229, 231, 235);
  doc.line(15, 74, 195, 74);

  // Primary audit variables table title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(17, 24, 39);
  doc.text("INPUT AUDITED VARIABLES EXTRACTED (RM MILLIONS)", 15, 82);

  // Table columns definition
  const varHeaders = [["Code", "Malay Fiscal Specification", "Mathematical Definition", "Extracted Value (RM)"]];
  const varData = [
    ["V1", "Tunai dan Kesetaraan Tunai", "Cash & Bank Equivalents", formatRM(variables.v1)],
    ["V2", "Jumlah Liabiliti Semasa", "Total Current Liabilities", formatRM(variables.v2)],
    ["V3", "Penghutang Sebenar Bagi Hasil Bukan Pertukaran", "Receivables from Non-Exchange", formatRM(variables.v3)],
    ["V4", "Jumlah Hasil", "Total Accumulated Revenue", formatRM(variables.v4)],
    ["V5", "Hasil Cukai Taksiran Semasa", "Assessment Tax Revenue Collected", formatRM(variables.v5)],
    ["V6", "Geran Mengurus & Sumbangan Kerajaan", "Operating Government Grants", formatRM(variables.v6)],
    ["V7", "Jumlah Perbelanjaan", "Total Municipal Expenditure", formatRM(variables.v7)],
    ["V8", "Emolumen Pekerja (Kakitangan Awam)", "Employee Salaries & Emoluments", formatRM(variables.v8)],
    ["V9", "Lebihan Terkumpul Bersih Semasa", "Current Recurrent Surplus", formatRM(variables.v9)],
    ["V10", "Belanja Pembangunan (CAPEX)", "Capital Outlay Expenditures", formatRM(variables.v10)],
    ["V11", "Susut Nilai dan Pelunasan Setahun", "Annual Asset Depreciation", formatRM(variables.v11)],
    ["V12", "Hasil Dianggarkan (Belanjawan)", "Estimated Budgeted Revenue", formatRM(variables.v12)],
    ["V13", "Perbelanjaan Dianggarkan (Belanjawan)", "Estimated Budgeted Outlays", formatRM(variables.v13)],
    ["V14", "Kumpulan Wang Majlis (Rizab Tunai)", "Accumulated General Municipal Reserve", formatRM(variables.v14)],
  ];

  autoTable(doc, {
    startY: 86,
    head: varHeaders,
    body: varData,
    theme: "striped",
    headStyles: { fillColor: [17, 24, 39], fontSize: 8.5, textColor: [255, 255, 255] },
    bodyStyles: { fontSize: 8, textColor: [55, 65, 81] },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 14 },
      3: { cellWidth: 42, halign: "right" }
    }
  });

  // Footer page number for cover
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(156, 163, 175);
  doc.text(`CONFIDENTIAL · REPORT GENERATED ON ${new Date().toLocaleDateString()}`, 15, 285);
  doc.text("PAGE 1 OF 2", 180, 285);

  // -------------------------------------------------------------------------
  // PAGE 2: COMPUTED RATIOS & STRATEGY NARRATIVE
  // -------------------------------------------------------------------------
  doc.addPage();
  
  // Accent top bar for page 2
  doc.setDrawColor(26, 86, 219);
  doc.setLineWidth(1.5);
  doc.line(15, 15, 195, 15);

  // Pillar ratios header
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(17, 24, 39);
  doc.text("FCAM 5-PILLAR FISCAL ASSESSMENT RATIOS & EVALUATION", 15, 26);

  const ratioHeaders = [["Code", "Ratio Description", "Underlying Formula", "Target Value", "Calculated Score", "Indicator"]];
  const ratioRows = [
    ["M1", "Strict Cash Ratio (Liquidity)", "V1 / V2", ">= 1.00x", formatRatio("M1", liveRatios.m1), getMetricStatus("M1", liveRatios.m1)],
    ["M2", "Receivables Burden (Liquidity)", "V3 / V4", "<= 15.0%", formatRatio("M2", liveRatios.m2), getMetricStatus("M2", liveRatios.m2)],
    ["M3", "Core Tax Reliance (Revenue)", "V5 / V4", "> 35.0%", formatRatio("M3", liveRatios.m3), getMetricStatus("M3", liveRatios.m3)],
    ["M4", "Grant Dependency (Revenue)", "V6 / V4", "< 25.0%", formatRatio("M4", liveRatios.m4), getMetricStatus("M4", liveRatios.m4)],
    ["M5", "Personnel Burden (Cost Control)", "V8 / V7", "<= 25.0%", formatRatio("M5", liveRatios.m5), getMetricStatus("M5", liveRatios.m5)],
    ["M6", "True Operating Margin (Cost Control)", "(V4-V7)/V4", "> 0.0%", formatRatio("M6", liveRatios.m6), getMetricStatus("M6", liveRatios.m6)],
    ["M7", "Asset Replenishment (Capital Health)", "V10 / V11", ">= 1.00", formatRatio("M7", liveRatios.m7), getMetricStatus("M7", liveRatios.m7)],
    ["M8", "Revenue Realization (Budget Accuracy)", "V4 / V12", "0.95 - 1.05", formatRatio("M8", liveRatios.m8), getMetricStatus("M8", liveRatios.m8)],
    ["M9", "Expenditure Control (Budget Accuracy)", "V7 / V13", "<= 1.00", formatRatio("M9", liveRatios.m9), getMetricStatus("M9", liveRatios.m9)],
    ["M10", "Reserve Buffer Ratio (Fiscal Buffer)", "V14 / V7", ">= 3.0 yrs", formatRatio("M10", liveRatios.m10), getMetricStatus("M10", liveRatios.m10)],
  ];

  autoTable(doc, {
    startY: 30,
    head: ratioHeaders,
    body: ratioRows,
    theme: "striped",
    headStyles: { fillColor: [26, 86, 219], fontSize: 8, textColor: [255, 255, 255] },
    bodyStyles: { fontSize: 7.5, textColor: [55, 65, 81] },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 14 },
      3: { halign: "center", fontStyle: "bold" },
      4: { halign: "right", fontStyle: "bold" },
      5: { fontStyle: "bold" }
    }
  });

  const narrativeStartY = (doc as any).lastAutoTable.finalY + 12;

  // Executive Autopsy qualitative text block
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(17, 24, 39);
  doc.text("AI QUALITATIVE DIAGNOSTIC & STRATEGIC ADVISORY", 15, narrativeStartY);

  // Separate line spacer
  doc.setDrawColor(229, 231, 235);
  doc.setLineWidth(0.5);
  doc.line(15, narrativeStartY + 3, 195, narrativeStartY + 3);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(55, 65, 81);

  // Clean lines split & paragraph wrapping
  const cleanedText = assessment.explanation || "AI diagnostic appraisal is pending. Trigger assessment in the interactive web workspace console.";
  
  // Wrap text nicely to match bounds
  const splitParagraphs = cleanedText.split("\n\n");
  let yOffset = narrativeStartY + 10;

  splitParagraphs.forEach((para) => {
    const wrappedPara = doc.splitTextToSize(para.trim(), 180);
    doc.text(wrappedPara, 15, yOffset);
    yOffset += (wrappedPara.length * 4.5) + 6; // advance line height plus paragraph margin
  });

  // Footer for page 2
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(156, 163, 175);
  doc.text(`CONFIDENTIAL · REPORT GENERATED ON ${new Date().toLocaleDateString()}`, 15, 285);
  doc.text("PAGE 2 OF 2", 180, 285);

  // Trigger Save File Downloader
  doc.save(`FCAM-Report_${councilName.replace(/[^A-Za-z0-9]/g, "_")}_${year}.pdf`);
}
