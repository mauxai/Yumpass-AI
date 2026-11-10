import { prisma } from "@/lib/prisma";
import { getEffectiveUserCredits, deductUserCredits, getUserDailyChatTokenStatus } from "@/lib/daily-credits";

export interface QuotaCheckResult {
  allowed: boolean;
  user?: {
    id: string;
    name: string | null;
    email: string;
    creditsUsed: number;
    creditsTotal: number;
    remainingCredits: number;
  };
  error?: string;
  code?: string;
  quotaWarning?: boolean;
}

export interface RecordUsageParams {
  userId: string;
  assistantMessageId: string;
  conversationId: string;
  tokensUsed: number;
  inputTokens?: number;
  outputTokens?: number;
  modelUsed?: string;
  executionMs?: number;
  ipAddress?: string;
  citations?: Array<{ title: string; url: string; snippet?: string }>;
  toolCalls?: any;
  creditsDeduction?: number;
}

/**
 * Checks if the user has sufficient daily chat token allowance and active account status.
 * Daily tokens are measured without showing numbers to users.
 */
export async function checkUserQuota(userId: string, estimatedInputTokens: number = 0): Promise<QuotaCheckResult> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      status: true,
      creditsUsed: true,
      creditsTotal: true,
    },
  });

  if (!user) {
    return { allowed: false, error: "User account not found." };
  }

  if (user.status !== "active") {
    return { allowed: false, error: "Account is suspended." };
  }

  // Check token-based daily chat allowance
  const chatTokenStatus = await getUserDailyChatTokenStatus(userId);

  if (chatTokenStatus.isExhausted) {
    return {
      allowed: false,
      code: "CHAT_TOKEN_LIMIT_REACHED",
      error: "You have reached your daily chat limit. Upgrade your plan to continue chatting with higher daily limits.",
    };
  }

  // Pre-flight check: if user is very near the limit and this incoming prompt exceeds limit by a buffer
  if (chatTokenStatus.tokensUsedToday + estimatedInputTokens > chatTokenStatus.dailyTokenLimit * 1.1) {
    return {
      allowed: false,
      code: "CHAT_TOKEN_LIMIT_REACHED",
      error: "This prompt exceeds your remaining daily chat limit. Upgrade your plan for higher daily capacity.",
    };
  }

  const remainingCredits = Math.max(0, user.creditsTotal - user.creditsUsed);

  return {
    allowed: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      creditsUsed: user.creditsUsed,
      creditsTotal: user.creditsTotal,
      remainingCredits,
    },
    quotaWarning: chatTokenStatus.isNearLimit,
  };
}

/**
 * Commits token accounting and audit log to the database upon completion.
 * Does not deduct Studio Credits for chat turns.
 */
export async function recordChatUsage(params: RecordUsageParams): Promise<{
  creditsRemaining: number;
  quotaWarning: boolean;
}> {
  const {
    userId,
    assistantMessageId,
    conversationId,
    tokensUsed,
    inputTokens = 0,
    outputTokens = 0,
    modelUsed,
    executionMs,
    ipAddress,
    citations = [],
    toolCalls,
    creditsDeduction = 0,
  } = params;

  // 1. Record chat tokens in user_usage_logs (cost = 0 so studio credits are untouched)
  const { creditsRemaining } = await deductUserCredits({
    userId,
    cost: creditsDeduction,
    actionType: "chat",
    modelUsed,
    conversationId,
    executionMs,
    ipAddress,
    inputTokens,
    outputTokens,
    totalTokens: tokensUsed,
  });

  // 2. Update assistant message and conversation stats
  await prisma.$transaction([
    prisma.message.update({
      where: { id: assistantMessageId },
      data: {
        tokensUsed,
        sources: citations.length > 0 ? (citations as any) : undefined,
        toolCalls: toolCalls ? (toolCalls as any) : undefined,
      },
    }),
    prisma.conversation.update({
      where: { id: conversationId },
      data: {
        totalTokens: { increment: tokensUsed },
        updatedAt: new Date(),
      },
    }),
  ]);

  // 3. Re-evaluate if user is at >= 90% of daily token capacity after this turn
  const chatTokenStatus = await getUserDailyChatTokenStatus(userId);

  return {
    creditsRemaining,
    quotaWarning: chatTokenStatus.isNearLimit || chatTokenStatus.isExhausted,
  };
}
