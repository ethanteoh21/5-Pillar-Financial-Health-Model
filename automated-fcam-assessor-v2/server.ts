/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Set up large limit for base64 PDF payloads
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Lazy initializer for Gemini client to prevent crashes if key is omitted initially
let aiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn("WARNING: GEMINI_API_KEY is not defined in the environment variables!");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || "MOCK_KEY",
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// 1. PDF Variable Extraction Endpoint
app.post("/api/extract", async (req, res) => {
  try {
    const { pdfBase64, fileName } = req.body;
    if (!pdfBase64) {
      return res.status(400).json({ error: "No PDF file data provided." });
    }

    const ai = getGeminiClient();
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is missing. Please save it in Settings > Secrets."
      });
    }

    // Prepare prompt to extract 14 specific Malaysian public sector numeric values in B.Melayu & RM currency
    const extractionPrompt = `
You are an expert Malaysian Public Sector Auditor specializing in Malaysian Public Sector Accounting Standards (MPSAS).
Your task is to analyze the uploaded PDF financial report (Penyata Kewangan beraudit) of a municipal council (PBT - Pihak Berkuasa Tempatan) and extract exactly 14 numerical financial variables in Ringgit Malaysia (RM).

Strictly follow these Bahasa Melayu guidelines and search for these exact terms or close semantic variations:
- V1: Cash and Cash Equivalents (Term: "Tunai dan Kesetaraan Tunai", "Tunai di Bank dan di Tangan")
- V2: Total Current Liabilities (Term: "Jumlah Liabiliti Semasa")
- V3: Non-Exchange Receivables (Term: "Penghutang Bukan Pertukaran", "Cukai Taksiran Belum Terima", "Penerima Bukan Pertukaran")
- V4: Total Revenue (Term: "Jumlah Hasil", "Jumlah Pendapatan")
- V5: Assessment Tax Revenue (Term: "Hasil Cukai Taksiran", "Cukai Taksiran", "Hasil Cukai")
- V6: Government Grants & Contributions (Term: "Geran dan Sumbangan Kerajaan", "Geran Kerajaan", "Sumbangan Kerajaan", "Pemberian Kerajaan")
- V7: Total Expenditure (Term: "Jumlah Perbelanjaan")
- V8: Emoluments/Personnel Costs (Term: "Emolumen", "Gaji dan Elaun Kakitangan", "Belanja Kakitangan")
- V10: Capital Expenditure / Acquisition of Property Plant Equipment (Term: "Perbelanjaan Modal", "Tambahan Hartanah, Loji dan Peralatan")
- V11: Total Depreciation & Amortization (Term: "Susut Nilai dan Pelunasan", "Susutnilai")
- V12: Original Budgeted Revenue (From Comparison Statement - Term: "Hasil Dianggarkan", "Hasil Belanjawan Asal")
- V13: Original Budgeted Expenditure (From Comparison Statement - Term: "Perbelanjaan Dianggarkan", "Perbelanjaan Belanjawan Asal")
- V14: Unrestricted Equity Reserve (Term: "Kumpulan Wang Majlis", "Lebihan Terkumpul", "Kumpulan Wang Disatukan")

Rules:
1. Extract values as actual RM numbers (not in thousands/millions unless scaled back to standard currency. E.g. if the table says 'RM\'000' adjust accordingly).
2. If any variable is missing, enter 0 (do not invent numbers).
3. Identify the municipal council name (e.g. Majlis Perbandaran Kuala Selangor) and the statement year.
4. Respond strictly in the specified JSON schema.
5. Rate your extraction confidence score as an integer from 0 to 100 based on PDF text clarity, keyword exactness, and balance sheet completeness. Add a brief description in confidenceExplanation.

Return a JSON object matching this schema structure:
{
  "councilName": "Name of Municipal Council",
  "year": 2023,
  "v1": 156750000,
  "v2": 77600000,
  "v3": 15150000,
  "v4": 147080000,
  "v5": 63540000,
  "v6": 51330000,
  "v7": 134830000,
  "v8": 26830000,
  "v10": 32200000,
  "v11": 16910000,
  "v12": 117660000,
  "v13": 118270000,
  "v14": 587860000,
  "confidenceScore": 95,
  "confidenceExplanation": "Highly legible structured schedules. Standard terms like 'Tunai dan Kesetaraan Tunai' matched perfectly."
}
`;

    // Send PDF inlineData to Gemini 3.5 Flash for multimodal processing
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        {
          inlineData: {
            mimeType: "application/pdf",
            data: pdfBase64
          }
        },
        extractionPrompt
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["councilName", "year", "v1", "v2", "v3", "v4", "v5", "v6", "v7", "v8", "v10", "v11", "v12", "v13", "v14", "confidenceScore", "confidenceExplanation"],
          properties: {
            councilName: { type: Type.STRING, description: "Name of the local government authority" },
            year: { type: Type.INTEGER, description: "Financial audit year" },
            v1: { type: Type.NUMBER, description: "Cash and cash equivalents" },
            v2: { type: Type.NUMBER, description: "Total current liabilities" },
            v3: { type: Type.NUMBER, description: "Non-exchange receivables / Property tax arrears" },
            v4: { type: Type.NUMBER, description: "Total actual revenue" },
            v5: { type: Type.NUMBER, description: "Assessment tax revenue" },
            v6: { type: Type.NUMBER, description: "Government grants and contributions" },
            v7: { type: Type.NUMBER, description: "Total expenditure" },
            v8: { type: Type.NUMBER, description: "Emoluments and personnel costs" },
            v10: { type: Type.NUMBER, description: "Capital expenditure / Addition to property, plant & equipment" },
            v11: { type: Type.NUMBER, description: "Depreciation and amortization" },
            v12: { type: Type.NUMBER, description: "Original budgeted revenue" },
            v13: { type: Type.NUMBER, description: "Original budgeted expenditure" },
            v14: { type: Type.NUMBER, description: "Unrestricted council fund, cumulative surplus / Kumpulan Wang Majlis" },
            confidenceScore: { type: Type.INTEGER, description: "Self-assessed extraction confidence score from 0 to 100" },
            confidenceExplanation: { type: Type.STRING, description: "Brief rationale of the self-assessed confidence score" }
          }
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (err: any) {
    console.error("PDF extraction error:", err);
    res.status(500).json({ error: err.message || "Failed to extract variables from PDF using Gemini." });
  }
});

// 2. Forensic Autopsy Narrative Generation Endpoint
app.post("/api/autopsy", async (req, res) => {
  try {
    const { councilName, year, variables, ratios, assessmentFlags } = req.body;
    if (!ratios) {
      return res.status(400).json({ error: "Ratios data must be supplied to generate autopsy." });
    }

    const ai = getGeminiClient();
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: "GEMINI_API_KEY is missing. Please save it in Settings > Secrets."
      });
    }

    // Construct the interpretive constraints matching the 5 rules
    const interpretationPrompt = `
You are a senior forensic public finance auditor representing the Malaysian Ministry of Housing and Local Government (KPKT).
Your task is to review the calculated 10 Financial Condition Assessment Model (FCAM) ratios and write:
1. A 3-paragraph "Forensic Autopsy" (autonomous text in autopsyText) analyzing the financial sustainability of:
Council: ${councilName}
Year: ${year}

Input Variable values:
${JSON.stringify(variables, null, 2)}

Calculated FCAM Ratios:
- M1 (Strict Cash Ratio): ${ratios.m1.toFixed(2)} (Target > 1.0)
- M2 (Receivables Burden / Assessment Tax Arrears): ${(ratios.m2 * 100).toFixed(1)}% (Target < 15%)
- M3 (Core Tax Reliance): ${(ratios.m3 * 100).toFixed(1)}% (Target > 40%)
- M4 (Grant Dependency): ${(ratios.m4 * 100).toFixed(1)}% (Target < 20%)
- M5 (Personnel Emolument Burden): ${(ratios.m5 * 100).toFixed(1)}% (Target < 25%)
- M6 (True Operating Margin): ${(ratios.m6 * 100).toFixed(1)}% (Target > 5%)
- M7 (Asset Replenishment Ratio): ${ratios.m7.toFixed(2)} (Target > 1.0)
- M8 (Revenue Realization): ${ratios.m8.toFixed(2)} (Target 0.95 - 1.05)
- M9 (Expenditure Control): ${ratios.m9.toFixed(2)} (Target < 1.00)
- M10 (Reserve Buffer Ratio): ${ratios.m10.toFixed(2)} years (Target > 1.50)

You MUST evaluate and reference these active flags matching our audit rules in the prose:
1. **The Sustainability Benchmark**: Evaluate if it balances solvency (M1 > 1.0) with Intergenerational Equity (M7 > 1.0). If yes, declare it "Financially Sustainable". If not, argue why.
2. **Phantom Wealth** (Flag: ${assessmentFlags.phantomWealthWarning}): If active, warn strictly that tax receivables are trapping liquid cash, creating paper surplus.
3. **The Balanced Budget Illusion** (Flag: ${assessmentFlags.balancedBudgetIllusion}): If active, note that the council is hoarding cash or displaying multi-year reserves while asset replenishment (M7) is collapsing (< 1.0), starving capital works and passing liabilities to the future.
4. **Structural Rigidity** (Flag: ${assessmentFlags.structuralRigidity}): If active, highlight that staff emoluments (M5 > 25%) are crowding out discretionary operational spending.
5. **MPSAS 23 Anomalies** (Flag: ${assessmentFlags.mpsasAnomalies}): If active (high M6 but low relative cash growth), identify this as a state non-cash asset transfer recognized as "Revenue" creating a "Paper Wealth" illusion.

Write exactly THREE academic, consultant-grade paragraphs inside "autopsyText". Keep the tone professional, highly objective, and authoritative. Avoid bullet points, make it flowing prose. Limit prose to approximately 350-400 words.

2. Generate between 3 and 6 relevant dynamic "forensicFlags" items. Add critical ones if they fail benchmarks of M1, M7, active phantom wealth, or massive negative margin M6. Add moderate flags for caution levels (M5 Personnel cost > 25%, M2 Receivables > 15%, or M9 spending over-run). Ensure each has standard-related details referencing relevant accounting principles (like MPSAS 23 for non-exchange income, MPSAS 17 for property, plant and equipment, or general financial stewardship acts).

Respond strictly in structured JSON.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        { text: interpretationPrompt }
      ],
      config: {
        temperature: 0.8,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["autopsyText", "forensicFlags"],
          properties: {
            autopsyText: {
              type: Type.STRING,
              description: "Prose section consisting of exactly three professional public finance audit analysis paragraphs."
            },
            forensicFlags: {
              type: Type.ARRAY,
              description: "Array of 3 to 6 forensic flag audit items.",
              items: {
                type: Type.OBJECT,
                required: ["severity", "metric", "headline", "detail", "mpsasRef"],
                properties: {
                  severity: {
                    type: Type.STRING,
                    enum: ["CRITICAL", "MODERATE", "INFORMATIONAL"]
                  },
                  metric: {
                    type: Type.STRING,
                    description: "Specific ratio symbol like M1, M2, M5, M6, M7, M10, or 'GENERAL'"
                  },
                  headline: {
                    type: Type.STRING,
                    description: "Short one-line flag title"
                  },
                  detail: {
                    type: Type.STRING,
                    description: "2-3 sentence detail explaining why this flag is triggered and its consequences under municipal audit standards."
                  },
                  mpsasRef: {
                    type: Type.STRING,
                    description: "Specific MPSAS standard reference code, or null if general. E.g., 'MPSAS 23', 'MPSAS 1', 'MPSAS 17', or null.",
                    nullable: true
                  }
                }
              }
            }
          }
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (err: any) {
    console.error("Autopsy prompt error:", err);
    res.status(500).json({ error: err.message || "Failed to generate AI autopsy report." });
  }
});

// Configure Vite or file server
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Automated FCAM Assessor server running on port ${PORT}`);
  });
}

startServer();
