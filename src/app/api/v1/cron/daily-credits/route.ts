import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getUtcMidnightToday, getDailyCreditConfig } from "@/lib/daily-credits";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/cron/daily-credits
 *
 * Proactive bulk reset endpoint for external schedulers (e.g. Vercel Cron, GitHub Actions, Cron-job.org).
 * Protected by CRON_SECRET header or query parameter.
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const authHeader = req.headers.get("authorization");
    const secretQuery = searchParams.get("secret");

    const configuredSecret = process.env.CRON_SECRET;

    // If CRON_SECRET is configured in environment, require it
    if (configuredSecret) {
      const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
      const isAuthorized = bearerToken === configuredSecret || secretQuery === configuredSecret;

      if (!isAuthorized) {
        return NextResponse.json({ error: "Unauthorized cron execution." }, { status: 401 });
      }
    }

    const todayUtc = getUtcMidnightToday();
    const { amount: dailyQuota } = await getDailyCreditConfig();

    // Mass atomic reset for all users whose last reset was before today's 00:00:00 UTC
    const result = await prisma.user.updateMany({
      where: {
        creditsResetAt: { lt: todayUtc },
      },
      data: {
        creditsUsed: 0,
        creditsResetAt: new Date(),
      },
    });

    if (dailyQuota > 0) {
      await prisma.user.updateMany({
        where: {
          creditsTotal: { lt: dailyQuota },
          planId: null,
        },
        data: {
          creditsTotal: dailyQuota,
        },
      });
    }

    console.log(`[cron/daily-credits] Daily reset executed. Reset count: ${result.count}`);

    return NextResponse.json({
      success: true,
      resetCount: result.count,
      executedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("[cron/daily-credits] Error executing reset:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to execute daily credits reset." },
      { status: 500 },
    );
  }
}
