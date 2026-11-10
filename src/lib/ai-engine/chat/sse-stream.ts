/**
 * SSE Stream Formatting and Protocol Utilities for Assam AI (Yumpass).
 */

export type SSEEvent =
  | {
      type: "meta";
      conversationId: string;
      isNewConversation: boolean;
      userMessageId: string;
    }
  | {
      type: "token";
      text: string;
    }
  | {
      type: "tool_start";
      toolName: string;
      input?: Record<string, unknown>;
    }
  | {
      type: "tool_end";
      toolName: string;
      summary?: string;
      output?: unknown;
    }
  | {
      type: "sources";
      citations: Array<{ title: string; url: string; snippet?: string }>;
    }
  | {
      type: "done";
      messageId: string;
      conversationId: string;
      tokensUsed?: number;
      creditsRemaining?: number;
      quotaWarning?: boolean;
      quotaWarningMessage?: string;
    }
  | {
      type: "error";
      error: string;
      code?: string;
    };

const encoder = new TextEncoder();

/**
 * Format any SSEEvent as a standard SSE wire frame: `data: <json>\n\n`
 */
export function formatSSEEvent(event: SSEEvent): Uint8Array {
  return encoder.encode(`data: ${JSON.stringify(event)}\n\n`);
}

/**
 * Create standard response headers for zero-buffered SSE streaming in Next.js/Node.
 */
export function getSSEHeaders(): HeadersInit {
  return {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    Connection: "keep-alive",
    "X-Accel-Buffering": "no",
  };
}
