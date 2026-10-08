import { prisma } from "@/lib/prisma";
import { getEffectiveUserCredits, deductUserCredits } from "@/lib/daily-credits";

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
 * Checks if the user has sufficient credits and active account status.
 */
export async function checkUserQuota(userId: string): Promise<QuotaCheckResult> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      status: true,
    },
  });

  if (!user) {
    return { allowed: false, error: "User account not found." };
  }

  if (user.status !== "active") {
    return { allowed: false, error: "Account is suspended." };
  }

  const creditSummary = await getEffectiveUserCredits(userId);

  if (creditSummary.available <= 0) {
    return {
      allowed: false,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        creditsUsed: creditSummary.creditsUsed,
        creditsTotal: creditSummary.creditsTotal,
        remainingCredits: 0,
      },
      error: "Credit quota exhausted. Please upgrade your plan or recharge credits to continue.",
    };
  }

  return {
    allowed: true,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      creditsUsed: creditSummary.creditsUsed,
      creditsTotal: creditSummary.creditsTotal,
      remainingCredits: creditSummary.available,
    },
  };
}

/**
 * Commits token accounting and credit deduction to the database upon completion.
 */
export async function recordChatUsage(params: RecordUsageParams): Promise<{ creditsRemaining: number }> {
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
    creditsDeduction = 1,
  } = params;

  // 1. Deduct credits via daily credits engine (handles daily/purchased split & usage log)
  const { creditsRemaining } = await deductUserCredits({
    userId,
    cost: creditsDeduction,
    actionType: "chat",
    modelUsed,
    conversationId,
    executionMs,
    ipAddress,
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

  return { creditsRemaining };
}
