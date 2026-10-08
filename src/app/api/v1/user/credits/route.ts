import { NextRequest, NextResponse } from "next/server";
import { requireUserId } from "@/lib/auth-helpers";
import { getEffectiveUserCredits } from "@/lib/daily-credits";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const userId = await requireUserId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const creditSummary = await getEffectiveUserCredits(userId);

    return NextResponse.json({
      creditsTotal: creditSummary.creditsTotal,
      creditsUsed: creditSummary.creditsUsed,
      creditsRemaining: creditSummary.available,
      dailyQuota: creditSummary.dailyQuota,
      dailyRemaining: creditSummary.dailyRemaining,
      purchasedRemaining: creditSummary.purchasedRemaining,
      nextResetAt: creditSummary.nextResetAt,
    });
  } catch (error: any) {
    console.error("User credits endpoint error:", error);
    return NextResponse.json(
      { error: error?.message || "Internal server error" },
      { status: 500 }
    );
  }
}
