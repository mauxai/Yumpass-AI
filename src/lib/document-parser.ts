import mammoth from "mammoth";
import * as XLSX from "xlsx";

/**
 * Extracts plain text from various document formats (PDF, DOCX, XLSX, CSV, TXT).
 */
export async function extractDocumentText(
  buffer: Buffer,
  mimeType: string,
  fileName: string,
): Promise<string> {
  const extension = fileName.split(".").pop()?.toLowerCase() ?? "";

  try {
    // 1. PDF
    if (mimeType.includes("pdf") || extension === "pdf") {
      try {
        // Dynamic require to prevent bundling issues on edge/SSR
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const pdfParse = require("pdf-parse");
        const data = await pdfParse(buffer);
        return data.text ? data.text.trim() : "";
      } catch (pdfErr) {
        console.warn("[document-parser] PDF parsing error:", pdfErr);
        return "";
      }
    }

    // 2. DOCX / DOC
    if (
      mimeType.includes("wordprocessingml") ||
      mimeType.includes("msword") ||
      extension === "docx" ||
      extension === "doc"
    ) {
      const result = await mammoth.extractRawText({ buffer });
      return result.value ? result.value.trim() : "";
    }

    // 3. Excel / CSV / Spreadsheets
    if (
      mimeType.includes("spreadsheet") ||
      mimeType.includes("excel") ||
      mimeType.includes("csv") ||
      ["xlsx", "xls", "csv"].includes(extension)
    ) {
      const workbook = XLSX.read(buffer, { type: "buffer" });
      const sheetTexts: string[] = [];

      for (const sheetName of workbook.SheetNames) {
        const sheet = workbook.Sheets[sheetName];
        if (sheet) {
          const csv = XLSX.utils.sheet_to_csv(sheet);
          if (csv.trim()) {
            sheetTexts.push(`--- Sheet: ${sheetName} ---\n${csv.trim()}`);
          }
        }
      }
      return sheetTexts.join("\n\n");
    }

    // 4. Plain Text / Markdown / JSON / Code
    if (
      mimeType.startsWith("text/") ||
      ["txt", "md", "json", "csv", "html", "xml"].includes(extension)
    ) {
      return buffer.toString("utf-8").trim();
    }

    // 5. Images - Return empty (can be analyzed by vision if needed)
    return "";
  } catch (err) {
    console.error(`[document-parser] Failed to extract text from ${fileName}:`, err);
    return "";
  }
}
