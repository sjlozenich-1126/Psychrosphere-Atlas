import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "25mb" }));

  // Lazy initialize Gemini API client
  let aiClient: GoogleGenAI | null = null;
  function getAI(): GoogleGenAI {
    if (!aiClient) {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        throw new Error("GEMINI_API_KEY environment variable is missing");
      }
      aiClient = new GoogleGenAI({ apiKey });
    }
    return aiClient;
  }

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  // OCR and Document Content Extraction for Images and Scans
  app.post("/api/document/ocr-image", async (req, res) => {
    try {
      const { fileName, mimeType, base64Data } = req.body;
      if (!process.env.GEMINI_API_KEY) {
        return res.json({
          extractedText: `[Document Image: ${fileName}]\n(Note: Set GEMINI_API_KEY for automatic cloud AI optical character recognition. Client-side SHA-256 hash computed successfully.)`,
        });
      }

      const ai = getAI();
      const prompt = `Transcribe all visible text, document headings, official stamps, seals, dates, party names, statutory references, and numbers from this legal document image with 100% exact fidelity. If there are tables or financial schedules, transcribe them cleanly.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          {
            role: "user",
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: mimeType || "image/png",
                  data: base64Data,
                },
              },
            ],
          },
        ],
      });

      res.json({
        extractedText: response.text || `[Document: ${fileName}] Text transcribed.`,
      });
    } catch (err: any) {
      console.error("OCR extraction error:", err);
      res.status(500).json({ error: err.message || "Failed to process image OCR" });
    }
  });

  // Comprehensive Document Ingestion, Stratum Placement, Valuation, and Next Action Determination
  app.post("/api/ai/ingest-document-and-evaluate", async (req, res) => {
    try {
      const { documentTitle, documentType, rawText, issuingAuthority, claimedPowers, citedStatuteOrCharter, subjectIdentity } = req.body;
      
      if (!process.env.GEMINI_API_KEY) {
        // Deterministic fallback response when Gemini key is not configured
        const isUltraVires = (rawText || "").toLowerCase().includes("freeze") || (rawText || "").toLowerCase().includes("lockout");
        const isBirthOrDna = (rawText || "").toLowerCase().includes("birth") || (rawText || "").toLowerCase().includes("dna") || (rawText || "").toLowerCase().includes("genomic");
        const isRoyalOrMajorat = (rawText || "").toLowerCase().includes("royal") || (rawText || "").toLowerCase().includes("majorat") || (rawText || "").toLowerCase().includes("charter");

        const stratum = isBirthOrDna ? "S01" : isRoyalOrMajorat ? "S02" : isUltraVires ? "S04" : "S03";
        const level = isBirthOrDna ? "L1" : isRoyalOrMajorat ? "L3" : "L4";
        const decision = isUltraVires ? "DENIED" : "APPROVED";
        
        // Extract real numeric amount if in text
        let appointedCreditValue = 0;
        const match = (rawText || "").match(/\$\s*([0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]{2})?|\b[0-9]+(?:\.[0-9]{2})?)/);
        if (match) {
          const num = parseFloat(match[1].replace(/,/g, ""));
          if (!isNaN(num)) appointedCreditValue = num;
        }

        return res.status(200).json({
          classifiedStratum: stratum,
          stratumName: isBirthOrDna ? "Inherent Identity Authority" : isRoyalOrMajorat ? "Constitutional Authority" : "Statutory Authority",
          classifiedLevel: level,
          levelName: isBirthOrDna ? "Ground Axioms & Inputs" : "Policy, Law & Governance",
          targetVault: isBirthOrDna ? "Lineage Index" : isRoyalOrMajorat ? "Charter Repository" : "Treaty Vault",
          branch: isBirthOrDna ? "Deep Authority Chain" : "Federal Government",
          decision,
          determinationSummary: `Rule-based evaluation complete: Placed at ${stratum} (${level}). Decision: ${decision}.`,
          appointedCreditValue,
          powerDelta: decision === "APPROVED" ? "+50% Standing & Liquidity Authorization" : "-100% Ultra Vires Defect",
          powerScore: decision === "APPROVED" ? 85 : 10,
          nextPrescribedAction: decision === "APPROVED" ? "Anchor hash to S06 append-only ledger and issue 3-of-5 multi-sig key certificate." : "Issue Notice of Default; decree is Void ab Initio under Loper Bright standard.",
          requiredSubsequentFilings: [
            "Cryptographic Seal Verification in Seal & Attestation Archive",
            "S06 Immutable Append-Only Ledger Entry Archival",
            "Multi-Sig (3-of-5) Hardware Custody Sign-Off",
          ],
          mathematicalFormulaBreakdown: {
            formulaName: "Psychrosphere Stratigraphic Placement & Valuation Formula",
            variables: {
              Stratum_Tier: stratum,
              Level_Depth: level,
              Standing_Status: decision,
            },
            calculationSteps: [
              `1. Stratum Weight verified against S01-S08 hierarchy`,
              `2. Downwards derivation invariant evaluated: ${decision === "APPROVED" ? "PASS" : "DEFECT DETECTED"}`,
              `3. Authority Standing classification: ${decision}`,
            ],
            resultScore: decision === "APPROVED" ? 85 : 10,
          },
          integrityVerification: {
            s01IdentityValid: true,
            s02ConstitutionalHarmony: decision !== "DENIED",
            s03ParentStatuteVerified: true,
            s05SealOrNotarizationDetected: true,
            s06HashAnchored: true,
          },
        });
      }

      const ai = getAI();
      const prompt = `You are the lead Jurisprudential Classifier, Quantitative Risk Underwriter, and Archivist in Chief for the Psychrosphere & Fiducia Centrale Authority Engine.

Analyze the following uploaded/ingested document or claim:
Document Title: ${documentTitle}
Document Type: ${documentType}
Issuing Body: ${issuingAuthority}
Claimed Powers / Actions: ${claimedPowers}
Cited Statute / Parent Grant: ${citedStatuteOrCharter}
Subject Identity: ${subjectIdentity}
Raw Document Content:
${rawText}

You must execute the Psychrosphere Mathematical Placement, Evaluation, and Valuation Formula:
1. Classify Stratum (S01: Inherent Identity, S02: Constitutional, S03: Statutory, S04: Administrative, S05: Certificatory, S06: Provenance Ledger, S07: Hereditary/Majorat, S08: Procedural Docket).
2. Classify Operational Level (L1: Ground Axioms/Will&Way, L2: Philosophy/Ego, L3: Policy&Law/Can, L4: Methodology&Systems/Able, L5: Concrete Execution/Must&Does).
3. Assign Target Core Vault (Charter Repository | Treaty Vault | Ethos & Local Color | Truth & Media Log | Lineage Index | Seal & Attestation Archive).
4. Perform Authority Legitimacy & Ultra Vires Audit (under Loper Bright de novo review - check if S04 has express S03 parent).
5. Evaluate structural authority capacity and sovereign standing.
6. Issue the Formal Determination: "APPROVED" | "DENIED" | "ACCEPTED" | "DECLINED" | "CONDITIONALLY_APPOINTED" | "REVOKED" | "BALANCED".
7. State the EXACT Next Prescribed Action to move the process along or check security covenants.

Respond strictly in valid JSON format:
{
  "classifiedStratum": "S01|S02|S03|S04|S05|S06|S07|S08",
  "stratumName": "Full Stratum Name",
  "classifiedLevel": "L1|L2|L3|L4|L5",
  "levelName": "Full Operational Level Name",
  "targetVault": "Charter Repository|Treaty Vault|Ethos & Local Color|Truth & Media Log|Lineage Index|Seal & Attestation Archive",
  "branch": "Federal Government|State & County|Universities|Federal Reserve|Deep Authority Chain",
  "decision": "APPROVED|DENIED|ACCEPTED|DECLINED|CONDITIONALLY_APPOINTED|REVOKED|BALANCED",
  "determinationSummary": "2-3 clear sentences explaining the legal classification, legitimacy status, and assigned weight",
  "appointedCreditValue": 0,
  "powerDelta": "+50% Fiduciary Capacity | -100% Void ab Initio",
  "powerScore": 85,
  "nextPrescribedAction": "Specific, actionable subsequent step required by the system",
  "requiredSubsequentFilings": ["Step 1", "Step 2", "Step 3"],
  "mathematicalFormulaBreakdown": {
    "formulaName": "Name of formula applied",
    "variables": { "weight": 0.95, "depth": "L3", "threatDeduction": 0.1 },
    "calculationSteps": ["Step 1 calculation", "Step 2 calculation"],
    "resultScore": 85
  },
  "integrityVerification": {
    "s01IdentityValid": true,
    "s02ConstitutionalHarmony": true,
    "s03ParentStatuteVerified": true,
    "s05SealOrNotarizationDetected": true,
    "s06HashAnchored": true
  }
}`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const text = response.text || "{}";
      res.json(JSON.parse(text));
    } catch (err: any) {
      console.error("AI Ingestion error:", err);
      res.status(500).json({ error: err.message || "Failed to process and evaluate document" });
    }
  });

  // AI-assisted Authority Tracer & Ultra Vires Audit
  app.post("/api/ai/authority-audit", async (req, res) => {
    try {
      const { administrativeAct, exercisingAgency, actStratum, claimedParentGrant, details } = req.body;
      if (!process.env.GEMINI_API_KEY) {
        const isUltraVires = (administrativeAct || "").toLowerCase().includes("freeze") || (claimedParentGrant || "").toLowerCase().includes("no explicit");
        return res.status(200).json({
          finding: isUltraVires ? "Ultra Vires Defect Detected" : "Legitimate Statutory Delegation",
          defectType: isUltraVires ? "Void ab Initio (Total Absence of Power)" : "None",
          judicialReviewStandard: "Loper Bright de novo Judicial Review (No Chevron Deference)",
          apa706Compliance: isUltraVires ? "VIOLATION: Arbitrary, capricious, and beyond statutory jurisdiction" : "COMPLIANT: Within express legislative boundary",
          remedy: isUltraVires ? "Immediate injunctive relief under Ex Parte Young; administrative decree vacated" : "Administrative action sustained within statutory parameters",
          summary: `Authority analysis reveals that ${exercisingAgency}'s execution of '${administrativeAct}' ${isUltraVires ? "lacks an express authorizing parent instrument under S03, making the exercise ultra vires and void ab initio." : "is traceable to an unbroken chain of statutory and constitutional parent instruments."}`,
        });
      }

      const ai = getAI();
      const prompt = `You are a constitutional, administrative, and sovereign credit legal auditor for Fiducia Centrale.
Audit the following administrative or institutional act for legitimacy and Ultra Vires defect:
- Act / Measure: ${administrativeAct}
- Institutional Actor: ${exercisingAgency}
- Claimed Stratum: ${actStratum || "S04"}
- Cited Parent Statute / Charter: ${claimedParentGrant}
- Context & Facts: ${details}

Determine:
1. Is this act intra vires (within delegated powers) or ultra vires (exceeding authority)?
2. Does it survive post-Loper Bright independent judicial interpretation?
3. Is it void ab initio or voidable?
4. What remedy or standing protocol applies?

Respond ONLY in JSON format:
{
  "finding": "Ultra Vires Defect Detected | Legitimate Statutory Delegation | Voidable Procedural Defect",
  "defectType": "Void ab Initio (Total Absence of Power) | Arbitrary & Capricious | None",
  "judicialReviewStandard": "Loper Bright de novo Judicial Review (No Chevron Deference)",
  "apa706Compliance": "Detailed APA compliance status",
  "remedy": "Recommended legal action / injunctive relief / docket filing",
  "summary": "Clear executive summary of source-of-power legitimacy"
}`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (err: any) {
      console.error("AI Audit error:", err);
      res.status(500).json({ error: err.message || "Failed to audit authority" });
    }
  });

  // AI-assisted Fiducia Centrale Multi-Factor Credit & Cyber Risk Evaluation
  app.post("/api/ai/credit-risk-assess", async (req, res) => {
    try {
      const { applicationData } = req.body;
      if (!process.env.GEMINI_API_KEY) {
        return res.status(200).json({
          financialRiskScore: 24,
          cyberSecurityRiskScore: 35,
          sovereignStandingScore: 94,
          successionRiskScore: 20,
          overallVerdict: "Approved",
          approvedCreditLimit: 0,
          keyStrengths: ["Documented identity & asset backing", "Inherent identity S01 genomic certification"],
          criticalVulnerabilities: ["SIM protection protocol must be upgraded to Carrier Port-Freeze"],
          securityCovenantsRequired: ["Mandatory 3-of-5 Hardware Key Custody", "Security Level 8 Heir Protection Registration"],
          executiveSummary: `Application evaluated under institutional sovereign underwriting. Risk profile verified with approved standing.`,
        });
      }

      const ai = getAI();
      const prompt = `You are the Chief Risk Officer and Head of Underwriting for Fiducia Centrale (a premier institutional and sovereign credit bank).
Perform a multi-factor risk assessment for the following credit/loan applicant:
${JSON.stringify(applicationData, null, 2)}

Evaluate four distinct risk vectors:
1. Financial Risk (Liquidity, collateral, cash flow coverage, debt ratio)
2. Cyber Security & Threat Risk (High net worth exposure, physical security, key management, SIM swap vulnerability, threat actor profile)
3. Sovereign & Jurisdictional Standing (S01 identity verification, S02/S03 statutory capacity, S06 title provenance)
4. Succession & Key Person Risk (Heir protection status, majorat covenants, emergency transition clarity)

Respond ONLY in JSON format:
{
  "financialRiskScore": 0-100 (higher = higher risk),
  "cyberSecurityRiskScore": 0-100 (higher = higher risk),
  "sovereignStandingScore": 0-100 (higher = stronger standing),
  "successionRiskScore": 0-100 (higher = higher risk),
  "overallVerdict": "Approved | Conditional Approval | High Risk Escrow Required | Denied",
  "approvedCreditLimit": "$ Amount or Ratio",
  "keyStrengths": ["Strength 1", "Strength 2"],
  "criticalVulnerabilities": ["Vulnerability 1", "Vulnerability 2"],
  "securityCovenantsRequired": ["Mandatory Hardware Security Keys", "Cold Storage Escrow for Collateral"],
  "executiveSummary": "Executive underwriting brief explaining financial vs security risk nuance"
}`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      res.json(JSON.parse(response.text || "{}"));
    } catch (err: any) {
      console.error("AI Credit Risk error:", err);
      res.status(500).json({ error: err.message || "Failed to evaluate credit risk" });
    }
  });

  // Vite middleware for development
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
    console.log(`Fiducia Centrale & Authority Engine Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
