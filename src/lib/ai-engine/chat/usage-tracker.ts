import { prisma } from "@/lib/prisma";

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
  citations?: Array<{ title: string; url: string; snippet?: string }>;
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
      creditsUsed: true,
      creditsTotal: true,
      status: true,
    },
  });

  if (!user) {
    return { allowed: false, error: "User account not found." };
  }

  if (user.status !== "active") {
    return { allowed: false, error: "Account is suspended." };
  }

  const remaining = Math.max(0, user.creditsTotal - user.creditsUsed);

  if (remaining <= 0) {
    return {
      allowed: false,
      user: { ...user, remainingCredits: 0 },
      error: "Credit quota exhausted. Please upgrade your plan or recharge credits to continue.",
    };
  }

  return {
    allowed: true,
    user: {
      ...user,
      remainingCredits: remaining,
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
    citations = [],
    creditsDeduction = 1,
  } = params;

  // 1. Update assistant message with tokens used and sources
  await prisma.message.update({
    where: { id: assistantMessageId },
    data: {
      tokensUsed,
      sources: citations.length > 0 ? (citations as any) : undefined,
    },
  });

  // 2. Deduct user credits atomically
  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      creditsUsed: { increment: creditsDeduction },
      lastActiveAt: new Date(),
    },
    select: {
      creditsUsed: true,
      creditsTotal: true,
    },
  });

  // 3. Touch conversation timestamp
  await prisma.conversation.update({
    where: { id: conversationId },
    data: { updatedAt: new Date() },
  });

  const creditsRemaining = Math.max(0, updatedUser.creditsTotal - updatedUser.creditsUsed);
  return { creditsRemaining };
}
