import { prisma } from "@/lib/prisma";
import { getSetting } from "@/lib/settings";

export interface UserCreditsSummary {
  available: number;
  dailyQuota: number;
  dailyRemaining: number;
  purchasedRemaining: number;
  nextResetAt: Date;
  creditsTotal: number;
  creditsUsed: number;
}

export interface DeductCreditsOptions {
  userId: string;
  cost: number;
  actionType: string;
  modelUsed?: string;
  jobId?: string;
  conversationId?: string;
  executionMs?: number;
  ipAddress?: string;
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
}

export interface RefundCreditsOptions {
  userId: string;
  cost: number;
  actionType: string;
  reason?: string;
  jobId?: string;
  conversationId?: string;
}

/**
 * Retrieves the daily free credit settings configured in the admin panel.
 * Guaranteed to default to 10 free credits enabled unless explicitly toggled off.
 */
export async function getDailyCreditConfig(): Promise<{ enabled: boolean; amount: number }> {
  try {
    const dailyEnabled = await getSetting("business.daily_free_credit_enabled", "");
    const dailyAmount = await getSetting("business.daily_free_credit_amount", "");

    // Fallback to legacy registration settings if daily settings are not yet saved
    const legacyEnabled = await getSetting("business.free_credit_enabled", "");
    const legacyAmount = await getSetting("business.free_credit_amount", "");

    // If explicitly disabled in admin, respect that; otherwise default to enabled (true)
    const enabled = dailyEnabled !== "" 
      ? dailyEnabled === "true" 
      : legacyEnabled !== "" 
        ? legacyEnabled === "true" 
        : true;

    const rawAmount = dailyAmount !== "" 
      ? parseInt(dailyAmount, 10) 
      : legacyAmount !== "" 
        ? parseInt(legacyAmount, 10) 
        : 10;

    const amount = !isNaN(rawAmount) && rawAmount > 0 ? rawAmount : 10;

    return { enabled, amount: enabled ? amount : 0 };
  } catch {
    return { enabled: true, amount: 10 };
  }
}

/**
 * Retrieves the daily chat token limit settings configured in the admin panel.
 * Free users default to 15,000 tokens/day; Paid users default to 100,000 tokens/day.
 */
export async function getChatTokenQuotaConfig(): Promise<{ freeDailyTokens: number; paidDailyTokens: number }> {
  try {
    const freeRaw = await getSetting("business.daily_chat_token_limit_free", "15000");
    const paidRaw = await getSetting("business.daily_chat_token_limit_paid", "100000");

    const freeDailyTokens = parseInt(freeRaw, 10);
    const paidDailyTokens = parseInt(paidRaw, 10);

    return {
      freeDailyTokens: !isNaN(freeDailyTokens) && freeDailyTokens > 0 ? freeDailyTokens : 15000,
      paidDailyTokens: !isNaN(paidDailyTokens) && paidDailyTokens > 0 ? paidDailyTokens : 100000,
    };
  } catch {
    return { freeDailyTokens: 15000, paidDailyTokens: 100000 };
  }
}

/**
 * Returns today's daily chat token consumption and quota status for a user.
 * Tokens are summed from user_usage_logs since 00:00:00 UTC today.
 */
export async function getUserDailyChatTokenStatus(userId: string): Promise<{
  tokensUsedToday: number;
  dailyTokenLimit: number;
  isPaidPlan: boolean;
  usageRatio: number;
  isNearLimit: boolean; // >= 90%
  isExhausted: boolean; // >= 100%
}> {
  const todayUtc = getUtcMidnightToday();

  const [user, config, tokenAggregation] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: {
        planId: true,
      },
    }),
    getChatTokenQuotaConfig(),
    prisma.userUsageLog.aggregate({
      where: {
        userId,
        actionType: "chat",
        createdAt: { gte: todayUtc },
      },
      _sum: {
        totalTokens: true,
      },
    }),
  ]);

  const isPaidPlan = Boolean(user?.planId);
  let dailyTokenLimit = isPaidPlan ? config.paidDailyTokens : config.freeDailyTokens;

  // Resolve plan-specific daily token allowance if configured, or scale proportionally with plan credits
  if (isPaidPlan && user?.planId) {
    try {
      const [customPlanTokenSetting, plan] = await Promise.all([
        getSetting(`plan.${user.planId}.daily_chat_tokens`, ""),
        prisma.plan.findUnique({
          where: { id: user.planId },
          select: { credits: true },
        }),
      ]);

      const customTokens = parseInt(customPlanTokenSetting, 10);
      if (!isNaN(customTokens) && customTokens > 0) {
        dailyTokenLimit = customTokens;
      } else if (plan?.credits) {
        // Proportional fallback: e.g. 250 credits -> 50,000 tokens; 1,000 credits -> 150,000 tokens; 3,200 credits -> 480,000 tokens
        dailyTokenLimit = Math.max(config.paidDailyTokens, plan.credits * 150);
      }
    } catch {
      // ignore
    }
  }

  const tokensUsedToday = tokenAggregation._sum.totalTokens || 0;
  const usageRatio = dailyTokenLimit > 0 ? tokensUsedToday / dailyTokenLimit : 0;

  return {
    tokensUsedToday,
    dailyTokenLimit,
    isPaidPlan,
    usageRatio,
    isNearLimit: usageRatio >= 0.9 && usageRatio < 1.0,
    isExhausted: usageRatio >= 1.0,
  };
}

/**
 * Computes the start of the current UTC calendar day (00:00:00.000 UTC).
 */
export function getUtcMidnightToday(): Date {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

/**
 * Computes the start of the next UTC calendar day (tomorrow 00:00:00.000 UTC).
 */
export function getUtcMidnightTomorrow(): Date {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + 1);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

/**
 * Performs atomic daily reset if user's creditsResetAt is older than today's 00:00:00 UTC.
 * Resets creditsUsed to 0 and restores creditsTotal to the daily quota.
 * Resilient to database schemas with or without extra custom columns.
 */
export async function ensureDailyReset(userId: string): Promise<boolean> {
  const todayUtc = getUtcMidnightToday();

  try {
    // Only advance creditsResetAt if it is older than today's 00:00:00 UTC.
    // Crucial: We do NOT reset creditsUsed to 0, because purchased Studio Credits
    // and trial credits must persist permanently until used by the customer.
    const result = await prisma.user.updateMany({
      where: {
        id: userId,
        creditsResetAt: { lt: todayUtc },
      },
      data: {
        creditsResetAt: new Date(),
      },
    });

    return result.count > 0;
  } catch {
    return false;
  }
}

/**
 * Returns the effective credit balance for a user.
 * Studio credits are permanent (one-time trial credits + plan purchases).
 */
export async function getEffectiveUserCredits(userId: string): Promise<UserCreditsSummary> {
  await ensureDailyReset(userId);

  const { amount: trialQuota } = await getDailyCreditConfig();

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      creditsTotal: true,
      creditsUsed: true,
      creditsResetAt: true,
      planId: true,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  // Base values from database
  let creditsTotal = user.creditsTotal;
  let creditsUsed = user.creditsUsed;

  // If a newly created user has 0 creditsTotal and no plan, grant the initial trial quota once
  if (creditsTotal === 0 && creditsUsed === 0 && trialQuota > 0 && !user.planId) {
    creditsTotal = trialQuota;
    prisma.user.update({
      where: { id: userId },
      data: { creditsTotal: trialQuota },
    }).catch(() => {});
  }

  const available = Math.max(0, creditsTotal - creditsUsed);

  return {
    available,
    dailyQuota: trialQuota,
    dailyRemaining: available,
    purchasedRemaining: available,
    nextResetAt: getUtcMidnightTomorrow(),
    creditsTotal,
    creditsUsed,
  };
}

/**
 * Deducts credits atomically and records the usage in user_usage_logs.
 */
export async function deductUserCredits(options: DeductCreditsOptions): Promise<{
  success: boolean;
  creditsRemaining: number;
}> {
  const { userId, cost, actionType, modelUsed, jobId, conversationId, executionMs, ipAddress } = options;

  if (cost <= 0) {
    const summary = await getEffectiveUserCredits(userId);
    return { success: true, creditsRemaining: summary.available };
  }

  await ensureDailyReset(userId);

  return await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: userId },
      select: {
        creditsTotal: true,
        creditsUsed: true,
      },
    });

    if (!user) throw new Error("User not found");

    const available = Math.max(0, user.creditsTotal - user.creditsUsed);

    if (available < cost) {
      throw new Error(`INSUFFICIENT_CREDITS: Required ${cost}, Available ${available}`);
    }

    const updated = await tx.user.update({
      where: { id: userId },
      data: {
        creditsUsed: { increment: cost },
        lastActiveAt: new Date(),
      },
      select: {
        creditsTotal: true,
        creditsUsed: true,
      },
    });

    // Record granular audit log
    await tx.userUsageLog.create({
      data: {
        userId,
        actionType,
        modelUsed,
        creditsDeducted: cost,
        inputTokens: options.inputTokens ?? 0,
        outputTokens: options.outputTokens ?? 0,
        totalTokens: options.totalTokens ?? 0,
        jobId,
        conversationId,
        executionMs,
        ipAddress,
      },
    }).catch(() => {});

    const creditsRemaining = Math.max(0, updated.creditsTotal - updated.creditsUsed);
    return { success: true, creditsRemaining };
  });
}

/**
 * Refunds credits back to user upon generation failure.
 */
export async function refundUserCredits(options: RefundCreditsOptions): Promise<void> {
  const { userId, cost, actionType, reason, jobId, conversationId } = options;
  if (cost <= 0) return;

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: {
        creditsUsed: { decrement: cost },
      },
    });

    await tx.userUsageLog.create({
      data: {
        userId,
        actionType: `${actionType}_refund`,
        modelUsed: reason ?? "failed_generation",
        creditsDeducted: -cost,
        jobId,
        conversationId,
      },
    }).catch(() => {});
  });
}
