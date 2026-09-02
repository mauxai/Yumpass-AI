import { prisma } from "@/lib/prisma";

export interface ContextMemoryOptions {
  conversationId: string;
  currentUserMessageId?: string;
  attachmentIds?: string[];
  maxHistoryTokens?: number;
}

export interface FormattedChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface ImageAttachmentData {
  id: string;
  fileName: string;
  fileType: string;
  storagePath: string;
}

export interface ConversationContextResult {
  historyMessages: FormattedChatMessage[];
  documentContext: string;
  imageAttachments: ImageAttachmentData[];
  estimatedTokens: number;
}

/**
 * Heuristic token estimation (average ~3.8 characters per token for mixed English/Indic scripts).
 */
export function estimateTokens(text: string): number {
  if (!text) return 0;
  return Math.ceil(text.length / 3.8);
}

/**
 * Builds token-budgeted conversation history and document context.
 */
export async function buildConversationContext(
  options: ContextMemoryOptions,
): Promise<ConversationContextResult> {
  const {
    conversationId,
    currentUserMessageId,
    attachmentIds = [],
    maxHistoryTokens = 3500,
  } = options;

  // 1. Load document attachments & image attachments
  let documentContext = "";
  const imageAttachments: ImageAttachmentData[] = [];

  if (attachmentIds.length > 0) {
    const attachments = await prisma.attachment.findMany({
      where: {
        id: { in: attachmentIds },
      },
      select: {
        id: true,
        fileName: true,
        fileType: true,
        storagePath: true,
        parsedContent: true,
      },
    });

    const isImage = (mime: string, name: string) =>
      mime.startsWith("image/") || /\.(png|jpe?g|webp|gif)$/i.test(name);

    for (const att of attachments) {
      if (isImage(att.fileType || "", att.fileName)) {
        imageAttachments.push({
          id: att.id,
          fileName: att.fileName,
          fileType: att.fileType,
          storagePath: att.storagePath,
        });
      }
    }

    const docSnippets = attachments
      .filter((a) => !isImage(a.fileType || "", a.fileName) && a.parsedContent && a.parsedContent.trim().length > 0)
      .map((a) => `[Document: ${a.fileName}]\n${a.parsedContent?.trim()}`);

    if (docSnippets.length > 0) {
      // Cap document context to safe length (~16,000 characters or ~4,000 tokens)
      const rawCombined = docSnippets.join("\n\n---\n\n");
      documentContext = rawCombined.slice(0, 16000);
    }
  }

  // 2. Fetch past conversation messages (newest first)
  const rawMessages = await prisma.message.findMany({
    where: {
      conversationId,
      ...(currentUserMessageId ? { id: { not: currentUserMessageId } } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 20, // Take recent candidate turns
    select: {
      id: true,
      role: true,
      content: true,
      createdAt: true,
    },
  });

  // 3. Sliding token window pruning
  let runningTokenCount = 0;
  const prunedTurns: FormattedChatMessage[] = [];

  for (const msg of rawMessages) {
    if (!msg.content || msg.content.trim().length === 0) continue;

    const role = (msg.role === "assistant" ? "assistant" : "user") as "user" | "assistant";
    const msgTokens = estimateTokens(msg.content);

    if (runningTokenCount + msgTokens > maxHistoryTokens && prunedTurns.length >= 2) {
      // Stop taking older history if budget is exceeded
      break;
    }

    runningTokenCount += msgTokens;
    prunedTurns.push({
      role,
      content: msg.content,
    });
  }

  // Reverse back to chronological order (oldest -> newest)
  const historyMessages = prunedTurns.reverse();

  return {
    historyMessages,
    documentContext,
    imageAttachments,
    estimatedTokens: runningTokenCount + estimateTokens(documentContext),
  };
}
