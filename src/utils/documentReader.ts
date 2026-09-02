import * as pdfjsLib from "pdfjs-dist";
import mammoth from "mammoth";

// Set pdf.js worker to standard CDN or fallback to workerless mode
if (typeof window !== "undefined") {
  try {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version || "4.10.38"}/pdf.worker.min.mjs`;
  } catch (e) {
    console.warn("PDF worker configuration note:", e);
  }
}

export interface ExtractedDocumentData {
  fileName: string;
  fileSize: number;
  fileType: string;
  sha256Hash: string;
  rawText: string;
  pageCount?: number;
  extractedMetadata: {
    title?: string;
    documentType?: string;
    issuingAuthority?: string;
    subjectIdentity?: string;
    citedStatuteOrCharter?: string;
    claimedPowers?: string;
    datesFound?: string[];
    caseOrDocketNumbers?: string[];
    hasSealOrNotarization?: boolean;
    hasSignature?: boolean;
  };
}

/**
 * Compute real SHA-256 hash of an ArrayBuffer in browser using Web Crypto API
 */
export async function computeSHA256(buffer: ArrayBuffer): Promise<string> {
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Extract raw text from a PDF file using pdfjs-dist
 */
export async function extractTextFromPDF(arrayBuffer: ArrayBuffer): Promise<{ text: string; pages: number }> {
  try {
    const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
    const pdf = await loadingTask.promise;
    const numPages = pdf.numPages;
    const pageTexts: string[] = [];

    for (let pageNum = 1; pageNum <= numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      const pageString = textContent.items
        .map((item: any) => item.str || "")
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();

      if (pageString) {
        pageTexts.push(`--- [PAGE ${pageNum}] ---\n${pageString}`);
      }
    }

    const fullText = pageTexts.join("\n\n");
    return {
      text: fullText || "PDF loaded but no selectable text was found (document may be a scanned bitmap).",
      pages: numPages,
    };
  } catch (err: any) {
    console.error("PDF.js text extraction error:", err);
    throw new Error(`Failed to parse PDF: ${err.message || "Unknown error"}`);
  }
}

/**
 * Extract raw text from a DOCX file using mammoth
 */
export async function extractTextFromDocx(arrayBuffer: ArrayBuffer): Promise<string> {
  try {
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
  } catch (err: any) {
    console.error("Mammoth DOCX parsing error:", err);
    throw new Error(`Failed to parse DOCX: ${err.message || "Unknown error"}`);
  }
}

/**
 * Parse text patterns to automatically extract structured legal and financial metadata
 */
export function extractStructuredFieldsFromText(text: string, fileName: string): ExtractedDocumentData["extractedMetadata"] {
  const cleanText = text.replace(/\r\n/g, "\n");
  // Filter out page marker delimiters like "--- [PAGE 1] ---" or "Page 1"
  const meaningfulLines = cleanText
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !/^[-–—\s*]*\[?PAGE\s*\d+\]?[-–—\s*]*$/i.test(l) && !/^page\s*\d+$/i.test(l))
    .slice(0, 10);

  // 1. Detect Title cleanly
  const baseNameFallback = fileName
    .replace(/\.[^/.]+$/, "")
    .replace(/[_-]+/g, " ")
    .trim();

  let title = meaningfulLines[0] ? meaningfulLines[0].replace(/^[-–—#\s*]+/, "").slice(0, 120).trim() : baseNameFallback;

  // If detected title is too short, just digits, or matches "Page X", fallback to baseNameFallback
  if (!title || /^page\s*\d+$/i.test(title) || /^\d+$/.test(title) || title.length < 3) {
    title = baseNameFallback || "Official Authority Instrument";
  } else if (title.length < 8 && meaningfulLines[1] && !/^page\s*\d+$/i.test(meaningfulLines[1])) {
    title = `${title} - ${meaningfulLines[1].slice(0, 100)}`;
  }

  // 2. Detect Document Type
  let documentType = "Official Document / Instrument";
  const lower = cleanText.toLowerCase();
  if (lower.includes("birth certificate") || lower.includes("vital statistics") || lower.includes("certificate of live birth")) {
    documentType = "Vital Certificate of Birth (S01 Inherent Identity)";
  } else if (lower.includes("genomic") || lower.includes("dna report") || lower.includes("haplogroup") || lower.includes("microarray")) {
    documentType = "Forensic Genomic & Archaeological Profile (S01)";
  } else if (lower.includes("trust agreement") || lower.includes("trust deed") || lower.includes("declaration of trust") || lower.includes("majorat")) {
    documentType = "Constitutional Trust / Majorat Instrument (S02)";
  } else if (lower.includes("statute") || lower.includes("act of") || lower.includes("public law") || lower.includes("u.s.c.")) {
    documentType = "Statutory Authority Instrument (S03)";
  } else if (lower.includes("order") || lower.includes("decree") || lower.includes("freeze") || lower.includes("notice of levy") || lower.includes("administrative")) {
    documentType = "Administrative Agency Action / Decree (S04)";
  } else if (lower.includes("affidavit") || lower.includes("notar") || lower.includes("certificate of acknowledgment") || lower.includes("apostille")) {
    documentType = "Certificatory Attestation / Notarized Seal (S05)";
  } else if (lower.includes("deed") || lower.includes("recording") || lower.includes("chain of title") || lower.includes("patent")) {
    documentType = "Chain of Title & Provenance Record (S06)";
  } else if (lower.includes("loan agreement") || lower.includes("promissory note") || lower.includes("credit facility") || lower.includes("mortgage")) {
    documentType = "Reserve Credit & Security Instrument (S03/S04)";
  }

  // 3. Detect Issuing Authority
  let issuingAuthority = "";
  const authorityPatterns = [
    /(?:issued by|issuing agency|department of|office of the|court of|board of|in the matter of|before the)\s+([A-Za-z0-9\s,.&'’]+?)(?:\n|\.|\;|, for)/i,
    /(?:state of|county of|united states|federal reserve|supreme court of|district court)\s+([A-Za-z0-9\s,.&'’]+?)(?:\n|\.|\;)/i,
  ];
  for (const pat of authorityPatterns) {
    const match = cleanText.match(pat);
    if (match && match[1]) {
      issuingAuthority = match[1].trim().slice(0, 100);
      break;
    }
  }

  // 4. Detect Subject Identity
  let subjectIdentity = "";
  const subjectPatterns = [
    /(?:name of subject|subject:|in the matter of|grantor|grantee|borrower|applicant|principal|claimant|heir|petitioner|respondent):\s*([A-Za-z0-9\s,.'’]+?)(?:\n|\.|\;|,)/i,
    /(?:certifies that|this certifies that|known by all men that|in re:)\s+([A-Za-z0-9\s,.'’]+?)(?:\s+is|\s+has|\s+hereby|\n|\.)/i,
  ];
  for (const pat of subjectPatterns) {
    const match = cleanText.match(pat);
    if (match && match[1]) {
      subjectIdentity = match[1].trim().slice(0, 80);
      break;
    }
  }

  // 5. Detect Case / Docket Numbers & Statutory Citations
  const caseNumbers: string[] = [];
  const caseRegex = /(?:case\s+no\.?|docket\s+no\.?|file\s+no\.?|instrument\s+no\.?|record\s+no\.?|certificate\s+no\.?)\s*[:#]?\s*([A-Za-z0-9\-./]+)/gi;
  let cm: RegExpExecArray | null;
  while ((cm = caseRegex.exec(cleanText)) !== null) {
    if (cm[1] && !caseNumbers.includes(cm[1])) {
      caseNumbers.push(cm[1]);
    }
  }

  // Statutes: e.g., 12 U.S.C. § 355, 5 U.S.C. § 706, Art. I § 8
  const statutes: string[] = [];
  const statuteRegex = /(?:\d+\s+U\.?S\.?C\.?\s+§?\s*\d+(?:\([a-z0-9]+\))*|Art(?:icle)?\.?\s+[I|V|X]+\s+§?\s*\d+|UCC\s+[0-9\-]+|Public\s+Law\s+\d+-\d+)/gi;
  let sm: RegExpExecArray | null;
  while ((sm = statuteRegex.exec(cleanText)) !== null) {
    if (sm[0] && !statutes.includes(sm[0])) {
      statutes.push(sm[0]);
    }
  }

  // 6. Dates Found
  const datesFound: string[] = [];
  const dateRegex = /(?:\b(?:January|February|March|April|May|June|July|August|September|October|November|December)\s+\d{1,2},?\s+\d{4}\b|\b\d{1,2}\/\d{1,2}\/\d{2,4}\b|\b\d{4}-\d{2}-\d{2}\b)/gi;
  let dm: RegExpExecArray | null;
  while ((dm = dateRegex.exec(cleanText)) !== null) {
    if (dm[0] && !datesFound.includes(dm[0])) {
      datesFound.push(dm[0]);
    }
  }

  // 7. Claimed Powers / Covenants
  let claimedPowers = "";
  const powerPatterns = [
    /(?:authorizes|grants power to|shall have power to|hereby conveys|holds immunity from|subject to the covenants of)\s+([^\n.]{10,200})/i,
    /(?:covenants and agrees|hereby declared to be|remedy requested|relief sought):\s*([^\n.]{10,200})/i,
  ];
  for (const pat of powerPatterns) {
    const match = cleanText.match(pat);
    if (match && match[1]) {
      claimedPowers = match[1].trim();
      break;
    }
  }

  return {
    title: title || fileName,
    documentType,
    issuingAuthority: issuingAuthority || "Unspecified / Ingested Party",
    subjectIdentity: subjectIdentity || "Subject on Record",
    citedStatuteOrCharter: statutes.length > 0 ? statutes.join("; ") : undefined,
    claimedPowers: claimedPowers || undefined,
    datesFound: datesFound.slice(0, 5),
    caseOrDocketNumbers: caseNumbers.slice(0, 5),
    hasSealOrNotarization: lower.includes("seal") || lower.includes("notary") || lower.includes("attest") || lower.includes("apostille"),
    hasSignature: lower.includes("signature") || lower.includes("signed") || lower.includes("in witness whereof") || lower.includes("subscribed"),
  };
}

/**
 * Universal file ingestion processor: converts any File into full text, SHA-256 hash, and metadata
 */
export async function processLoadedFile(file: File): Promise<ExtractedDocumentData> {
  const fileName = file.name;
  const fileSize = file.size;
  const fileType = file.type || "application/octet-stream";
  const extension = fileName.split(".").pop()?.toLowerCase() || "";

  const arrayBuffer = await file.arrayBuffer();
  const sha256Hash = await computeSHA256(arrayBuffer);

  let rawText = "";
  let pageCount: number | undefined = undefined;

  if (extension === "pdf" || fileType === "application/pdf") {
    const pdfResult = await extractTextFromPDF(arrayBuffer);
    rawText = pdfResult.text;
    pageCount = pdfResult.pages;
  } else if (extension === "docx") {
    rawText = await extractTextFromDocx(arrayBuffer);
  } else if (["txt", "md", "csv", "json", "xml", "html", "rtf", "tsv", "log"].includes(extension) || fileType.startsWith("text/")) {
    const decoder = new TextDecoder("utf-8");
    rawText = decoder.decode(arrayBuffer);
  } else if (["png", "jpg", "jpeg", "webp", "bmp", "tiff"].includes(extension) || fileType.startsWith("image/")) {
    // Convert image to base64 and request OCR from backend
    try {
      const base64 = btoa(
        new Uint8Array(arrayBuffer).reduce((data, byte) => data + String.fromCharCode(byte), "")
      );
      const res = await fetch("/api/document/ocr-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName,
          mimeType: fileType || `image/${extension}`,
          base64Data: base64,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        rawText = json.extractedText || `Image file "${fileName}" parsed.`;
      } else {
        rawText = `[Image Document: ${fileName} (${(fileSize / 1024).toFixed(1)} KB)]\nSHA-256: ${sha256Hash}`;
      }
    } catch (e) {
      rawText = `[Image Document: ${fileName} (${(fileSize / 1024).toFixed(1)} KB)]\nSHA-256: ${sha256Hash}`;
    }
  } else {
    // Generic fallback for binary/other formats
    const decoder = new TextDecoder("utf-8", { fatal: false });
    const textSample = decoder.decode(arrayBuffer.slice(0, 10000));
    rawText = textSample.replace(/[\x00-\x08\x0E-\x1F\x7F-\x9F]/g, " ").trim();
    if (!rawText) {
      rawText = `Binary file "${fileName}" loaded (${(fileSize / 1024).toFixed(1)} KB).\nSHA-256: ${sha256Hash}`;
    }
  }

  const extractedMetadata = extractStructuredFieldsFromText(rawText, fileName);

  return {
    fileName,
    fileSize,
    fileType,
    sha256Hash,
    rawText,
    pageCount,
    extractedMetadata,
  };
}
