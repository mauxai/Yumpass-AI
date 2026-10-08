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
  const { amount: dailyQuota } = await getDailyCreditConfig();

  try {
    // 1. Try atomic conditional reset using all columns
    const result = await prisma.user.updateMany({
      where: {
        id: userId,
        creditsResetAt: { lt: todayUtc },
      },
      data: {
        creditsUsed: 0,
        creditsResetAt: new Date(),
        // Also update dailyCreditsUsed if present in schema
        ...((prisma.user as any)?.fields?.dailyCreditsUsed ? { dailyCreditsUsed: 0 } : {}),
      },
    });

    if (result.count > 0 && dailyQuota > 0) {
      // Ensure free users have at least the daily quota in creditsTotal
      await prisma.user.updateMany({
        where: {
          id: userId,
          creditsTotal: { lt: dailyQuota },
          planId: null,
        },
        data: {
          creditsTotal: dailyQuota,
        },
      });
    }

    return result.count > 0;
  } catch {
    // Fallback: standard reset using only guaranteed core columns
    try {
      const res = await prisma.user.updateMany({
        where: {
          id: userId,
          creditsResetAt: { lt: todayUtc },
        },
        data: {
          creditsUsed: 0,
          creditsResetAt: new Date(),
        },
      });
      return res.count > 0;
    } catch {
      return false;
    }
  }
}

/**
 * Returns the effective credit balance for a user with daily reset applied just-in-time.
 * Guarantees every user has at least their 10 daily free credits.
 */
export async function getEffectiveUserCredits(userId: string): Promise<UserCreditsSummary> {
  await ensureDailyReset(userId);

  const { amount: dailyQuota } = await getDailyCreditConfig();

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

  // If a user has 0 creditsTotal (e.g. newly created or unseeded), grant the daily quota immediately
  if (creditsTotal < dailyQuota && !user.planId) {
    creditsTotal = dailyQuota;
    creditsUsed = 0;
    prisma.user.update({
      where: { id: userId },
      data: { creditsTotal: dailyQuota, creditsUsed: 0 },
    }).catch(() => {});
  }

  const available = Math.max(0, creditsTotal - creditsUsed);
  const purchasedRemaining = user.planId ? Math.max(0, creditsTotal - dailyQuota) : 0;
  const dailyRemaining = Math.min(dailyQuota, available);

  return {
    available,
    dailyQuota,
    dailyRemaining,
    purchasedRemaining,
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
