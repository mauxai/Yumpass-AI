import { prisma } from "@/lib/prisma";
import { getSettingsMap } from "@/lib/settings";
import { sendTemplateMail } from "@/lib/mailer";
import type { PaymentResult } from "./types";

async function resolvePlanName(planId: string): Promise<string> {
  const plan = await prisma.plan.findUnique({ where: { id: planId }, select: { name: true } });
  return plan?.name ?? "Unknown plan";
}

function gatewayLabel(slug: string) {
  return slug.charAt(0).toUpperCase() + slug.slice(1);
}

/**
 * Idempotently grant credits to a user after a confirmed payment.
 * Uses gatewayRef as an idempotency key — safe to call from both
 * the success-page redirect and the webhook handler.
 * Returns true if credits were granted, false if already processed.
 */
export async function grantCreditsForPayment(
  result: PaymentResult,
  gatewaySlug: string
): Promise<boolean> {
  if (result.status !== "paid") return false;

  const refs = Array.from(new Set([result.gatewayRef, result.sessionId].filter(Boolean))) as string[];
  const existing = await prisma.billingHistory.findFirst({
    where: {
      gatewayRef: { in: refs },
      status: "paid",
    },
  });
  if (existing) {
    console.log(`[grant-credits] Payment already processed for:`, refs);
    return false;
  }

  const planName = await resolvePlanName(result.planId);

  // Execute credit grant, billing history, and billing session update atomically
  await prisma.$transaction(async (tx) => {
    // Step 1: add credits to user's balance and set the current plan
    await tx.user.update({
      where: { id: result.userId },
      data: {
        creditsTotal: { increment: result.credits },
        purchasedCredits: { increment: result.credits },
        planId: result.planId,
      },
    });

    // Step 2: record billing history
    await tx.billingHistory.create({
      data: {
        id: generateCuid(),
        userId: result.userId,
        planId: result.planId,
        amount: result.amount,
        currency: result.currency,
        status: "paid",
        description: `${planName} plan via ${gatewayLabel(gatewaySlug)}`,
        creditsGranted: result.credits,
        gatewayRef: result.gatewayRef || result.sessionId || null,
      },
    });

    // Step 3: keep billing session status in sync
    if (refs.length > 0) {
      await tx.billingSession.updateMany({
        where: { sessionId: { in: refs } },
        data: { status: "paid" },
      });
    }
  });

  console.log(`[grant-credits] Successfully credited ${result.credits} credits to user ${result.userId}`);

  // Send billing confirmation email (fire-and-forget)
  try {
    const emailUser = await prisma.user.findUnique({
      where: { id: result.userId },
      select: { email: true, name: true },
    });
    if (emailUser) {
      const s = await getSettingsMap();
      await sendTemplateMail(
        emailUser.email,
        "billing_confirmation",
        {
          brand_name: s["brand.name"] || "6amStudio",
          user_name: emailUser.name ?? emailUser.email.split("@")[0],
          user_email: emailUser.email,
          plan_name: planName,
          amount: Number(result.amount).toFixed(2),
          currency: result.currency.toUpperCase(),
          credits: String(result.credits),
          date: new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
        },
      );
    }
  } catch {
    // Email failure should not block the payment success response
  }

  return true;
}

/** Record a failed payment without touching credits. */
export async function recordFailedPayment(
  result: PaymentResult,
  gatewaySlug: string
): Promise<void> {
  const refs = Array.from(new Set([result.gatewayRef, result.sessionId].filter(Boolean))) as string[];
  const existing = await prisma.billingHistory.findFirst({
    where: { gatewayRef: { in: refs } },
  });
  if (existing) return;

  const planName = await resolvePlanName(result.planId);

  await prisma.$transaction(async (tx) => {
    await tx.billingHistory.create({
      data: {
        id: generateCuid(),
        userId: result.userId,
        planId: result.planId,
        amount: result.amount,
        currency: result.currency,
        status: "failed",
        description: `${planName} plan via ${gatewayLabel(gatewaySlug)} — failed`,
        gatewayRef: result.gatewayRef || result.sessionId || null,
      },
    });

    if (refs.length > 0) {
      await tx.billingSession.updateMany({
        where: { sessionId: { in: refs } },
        data: { status: "failed" },
      });
    }
  });
}

// Lightweight CUID-style ID without an extra dependency
function generateCuid(): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).slice(2, 12).padEnd(10, "0");
  return `c${timestamp}${random}`;
}
