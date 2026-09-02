import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    const user = session?.user as { id?: string } | undefined;
    if (!user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const action = searchParams.get("action");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(50, Math.max(10, parseInt(searchParams.get("limit") || "25", 10)));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (action && action !== "ALL") {
      where.actionType = action;
    }

    const [
      totals,
      totalCount,
      recentLogs,
      byActionRaw,
      byModelRaw,
    ] = await Promise.all([
      prisma.userUsageLog.aggregate({
        _sum: {
          inputTokens: true,
          outputTokens: true,
          totalTokens: true,
          creditsDeducted: true,
        },
        _avg: {
          executionMs: true,
        },
      }).catch(() => ({ _sum: {}, _avg: {} })),

      prisma.userUsageLog.count({ where }).catch(() => 0),

      prisma.userUsageLog.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: { id: true, name: true, email: true, avatar: true },
          },
        },
      }).catch(() => []),

      prisma.$queryRawUnsafe<Array<{ action_type: string; cnt: bigint; tokens: bigint }>>(
        `SELECT action_type, COUNT(*) as cnt, SUM(total_tokens) as tokens FROM user_usage_logs GROUP BY action_type ORDER BY cnt DESC`
      ).catch(() => []),

      prisma.$queryRawUnsafe<Array<{ model_used: string | null; cnt: bigint; tokens: bigint }>>(
        `SELECT COALESCE(model_used, 'Default/System') as model_used, COUNT(*) as cnt, SUM(total_tokens) as tokens FROM user_usage_logs GROUP BY model_used ORDER BY tokens DESC LIMIT 8`
      ).catch(() => []),
    ]);

    return NextResponse.json({
      success: true,
      metrics: {
        totalTokens: Number((totals as any)._sum?.totalTokens ?? 0),
        inputTokens: Number((totals as any)._sum?.inputTokens ?? 0),
        outputTokens: Number((totals as any)._sum?.outputTokens ?? 0),
        creditsDeducted: Number((totals as any)._sum?.creditsDeducted ?? 0),
        avgExecutionMs: Math.round(Number((totals as any)._avg?.executionMs ?? 0)),
      },
      byAction: byActionRaw.map((r) => ({
        action: r.action_type,
        count: Number(r.cnt),
        tokens: Number(r.tokens || 0),
      })),
      byModel: byModelRaw.map((r) => ({
        model: r.model_used,
        count: Number(r.cnt),
        tokens: Number(r.tokens || 0),
      })),
      logs: recentLogs,
      totalCount,
      page,
      totalPages: Math.ceil(totalCount / limit),
    });
  } catch (error: any) {
    console.error("[AdminUsageAPI] Error:", error);
    return NextResponse.json({ error: error?.message || "Failed to fetch usage analytics" }, { status: 500 });
  }
}
