import { prisma } from "@/lib/prisma";
import { getSetting } from "@/lib/settings";

export interface UserCreditsSummary {
  available: number;
  dailyQuota: number;
  dailyRemaining: number;
  purchasedRemaining: number;
  nextResetAt: Date;
  // Serialized for backward compatibility with Flutter app and existing frontend:
  creditsTotal: number;
  creditsUsed: number;
}

export interface DeductCreditsOptions {
  userId: string;
  cost: number;
  actionType: string; // e.g. "image_edit" | "chat" | "video_gen" | "video_edit"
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
 */
export async function getDailyCreditConfig(): Promise<{ enabled: boolean; amount: number }> {
  try {
    const enabledSetting = await getSetting("business.daily_free_credit_enabled", "");
    const amountSetting = await getSetting("business.daily_free_credit_amount", "");

    // Fall back to legacy business.free_credit_* settings if daily_* are not set
    const fallbackEnabled = await getSetting("business.free_credit_enabled", "true");
    const fallbackAmount = await getSetting("business.free_credit_amount", "10");

    const enabled = enabledSetting !== "" ? enabledSetting === "true" : fallbackEnabled === "true";
    const rawAmount = amountSetting !== "" ? parseInt(amountSetting, 10) : parseInt(fallbackAmount, 10);
    const amount = isNaN(rawAmount) || rawAmount < 0 ? 10 : rawAmount;

    return { enabled, amount: enabled ? amount : 0 };
  } catch {
    return { enabled: true, amount: 10 };
  }
}

/**
 * Helper to compute the start of current UTC calendar day (00:00:00.000 UTC).
 */
export function getUtcMidnightToday(): Date {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

/**
 * Helper to compute the start of next UTC calendar day (tomorrow 00:00:00.000 UTC).
 */
export function getUtcMidnightTomorrow(): Date {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + 1);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

/**
 * Atomically checks if the user's creditsResetAt is prior to today's UTC midnight.
 * If expired, resets dailyCreditsUsed to 0 and updates creditsResetAt to now.
 * Uses conditional updateMany to guarantee concurrency safety (no TOCTOU race condition).
 */
export async function ensureDailyReset(userId: string): Promise<boolean> {
  const todayUtc = getUtcMidnightToday();

  // 1. Conditional atomic reset: only succeeds if creditsResetAt is older than today's UTC midnight
  const result = await prisma.user.updateMany({
    where: {
      id: userId,
      creditsResetAt: { lt: todayUtc },
    },
    data: {
      dailyCreditsUsed: 0,
      creditsResetAt: new Date(),
    },
  });

  return result.count > 0;
}

/**
 * Returns the effective credit balance for a user with daily reset applied just-in-time.
 * Automatically synchronizes legacy balances for existing users.
 */
export async function getEffectiveUserCredits(userId: string): Promise<UserCreditsSummary> {
  await ensureDailyReset(userId);

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      creditsTotal: true,
      creditsUsed: true,
      creditsResetAt: true,
      purchasedCredits: true,
      dailyCreditsUsed: true,
    },
  });

  if (!user) {
    throw new Error("User not found");
  }

  const { amount: dailyQuota } = await getDailyCreditConfig();

  // If user has purchased legacy credits (creditsTotal > 10) and purchasedCredits was not yet populated,
  // migrate the difference safely so paid credits are not lost.
  let purchasedCredits = user.purchasedCredits ?? 0;
  if (purchasedCredits === 0 && user.creditsTotal > 10) {
    purchasedCredits = Math.max(0, user.creditsTotal - 10);
    // Persist migration asynchronously without blocking
    prisma.user.update({
      where: { id: userId },
      data: { purchasedCredits },
    }).catch((err) => console.error("[daily-credits] failed to sync purchased credits:", err));
  }

  const dailyRemaining = Math.max(0, dailyQuota - (user.dailyCreditsUsed ?? 0));
  const purchasedRemaining = Math.max(0, purchasedCredits);
  const totalAvailable = dailyRemaining + purchasedRemaining;

  // Serialized values for Flutter mobile app and existing views
  const effectiveTotal = dailyQuota + purchasedRemaining;
  const effectiveUsed = Math.max(0, effectiveTotal - totalAvailable);

  return {
    available: totalAvailable,
    dailyQuota,
    dailyRemaining,
    purchasedRemaining,
    nextResetAt: getUtcMidnightTomorrow(),
    creditsTotal: effectiveTotal,
    creditsUsed: effectiveUsed,
  };
}

/**
 * Atomically deducts credits using FIFO (Daily Free credits first, then Purchased credits).
 * Logs usage in UserUsageLog.
 * Throws an error if credits are insufficient.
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

  // Ensure day has not rolled over before deducting
  await ensureDailyReset(userId);
  const { amount: dailyQuota } = await getDailyCreditConfig();

  return await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: userId },
      select: {
        creditsTotal: true,
        creditsUsed: true,
        purchasedCredits: true,
        dailyCreditsUsed: true,
      },
    });

    if (!user) throw new Error("User not found");

    let currentPurchased = user.purchasedCredits ?? 0;
    if (currentPurchased === 0 && user.creditsTotal > 10) {
      currentPurchased = Math.max(0, user.creditsTotal - 10);
    }

    const dailyRemaining = Math.max(0, dailyQuota - (user.dailyCreditsUsed ?? 0));
    const totalAvailable = dailyRemaining + currentPurchased;

    if (totalAvailable < cost) {
      throw new Error(`INSUFFICIENT_CREDITS: Required ${cost}, Available ${totalAvailable}`);
    }

    // FIFO deduction: daily allowance first, then purchased balance
    const deductFromDaily = Math.min(cost, dailyRemaining);
    const deductFromPurchased = cost - deductFromDaily;

    await tx.user.update({
      where: { id: userId },
      data: {
        dailyCreditsUsed: { increment: deductFromDaily },
        purchasedCredits: { decrement: deductFromPurchased },
        creditsUsed: { increment: cost },
        lastActiveAt: new Date(),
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
    });

    const newDailyRemaining = dailyRemaining - deductFromDaily;
    const newPurchasedRemaining = currentPurchased - deductFromPurchased;
    const creditsRemaining = newDailyRemaining + newPurchasedRemaining;

    return { success: true, creditsRemaining };
  });
}

/**
 * Refunds credits back to user upon generation failure.
 * Restores daily allowance or purchased credits appropriately and logs a refund record.
 */
export async function refundUserCredits(options: RefundCreditsOptions): Promise<void> {
  const { userId, cost, actionType, reason, jobId, conversationId } = options;
  if (cost <= 0) return;

  const { amount: dailyQuota } = await getDailyCreditConfig();

  await prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: userId },
      select: { dailyCreditsUsed: true, purchasedCredits: true },
    });

    if (!user) return;

    // Refund into dailyCreditsUsed first if daily was spent today, otherwise to purchasedCredits
    const dailyUsed = user.dailyCreditsUsed ?? 0;
    const restoreToDaily = Math.min(cost, dailyUsed);
    const restoreToPurchased = cost - restoreToDaily;

    await tx.user.update({
      where: { id: userId },
      data: {
        dailyCreditsUsed: { decrement: restoreToDaily },
        ...(restoreToPurchased > 0 ? { purchasedCredits: { increment: restoreToPurchased } } : {}),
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
    });
  });
}
