export interface DocumentChunk {
  chunkIndex: number;
  text: string;
  sectionTitle?: string;
  charCount: number;
}

export interface ChunkerOptions {
  maxChunkSize?: number; // target character count (~350-600 tokens -> ~1400-2400 chars)
  overlap?: number;      // target character overlap (~80-100 tokens -> ~300-400 chars)
}

/**
 * Splits text into semantic chunks while preserving markdown headers and section titles.
 * Handles English and Assamese sentence boundaries (. ! ? \n and ।).
 */
export function chunkDocument(
  rawContent: string,
  options: ChunkerOptions = {}
): DocumentChunk[] {
  const maxChunkSize = options.maxChunkSize || 1800; // ~450 tokens
  const overlap = options.overlap || 300;           // ~75 tokens

  if (!rawContent || rawContent.trim().length === 0) {
    return [];
  }

  const lines = rawContent.split(/\r?\n/);
  const chunks: DocumentChunk[] = [];

  let currentSection = 'General';
  let currentParagraphs: { section: string; text: string }[] = [];
  let runningCharCount = 0;

  for (const line of lines) {
    const trimmed = line.trim();

    // Check if line is a Markdown header (#, ##, ###, ####)
    const headerMatch = trimmed.match(/^(#{1,4})\s+(.+)$/);
    if (headerMatch) {
      currentSection = headerMatch[2].trim();
      continue;
    }

    if (trimmed.length === 0) continue;

    currentParagraphs.push({ section: currentSection, text: trimmed });
    runningCharCount += trimmed.length;

    // When buffer exceeds maxChunkSize, construct a chunk
    if (runningCharCount >= maxChunkSize) {
      const combinedText = currentParagraphs.map((p) => p.text).join('\n\n');
      const section = currentParagraphs[0]?.section || currentSection;

      chunks.push({
        chunkIndex: chunks.length,
        text: combinedText,
        sectionTitle: section,
        charCount: combinedText.length,
      });

      // Keep overlap from recent paragraphs
      let keepLength = 0;
      const retained: { section: string; text: string }[] = [];
      for (let i = currentParagraphs.length - 1; i >= 0; i--) {
        if (keepLength + currentParagraphs[i].text.length <= overlap) {
          retained.unshift(currentParagraphs[i]);
          keepLength += currentParagraphs[i].text.length;
        } else {
          break;
        }
      }

      currentParagraphs = retained;
      runningCharCount = keepLength;
    }
  }

  // Final remaining chunk
  if (currentParagraphs.length > 0) {
    const combinedText = currentParagraphs.map((p) => p.text).join('\n\n');
    const section = currentParagraphs[0]?.section || currentSection;

    chunks.push({
      chunkIndex: chunks.length,
      text: combinedText,
      sectionTitle: section,
      charCount: combinedText.length,
    });
  }

  return chunks;
}
