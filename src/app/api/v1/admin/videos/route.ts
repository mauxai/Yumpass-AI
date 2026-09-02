import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const session = await auth();
    const user = session?.user as { id?: string; role?: string } | undefined;
    if (!user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const model = searchParams.get("model");
    const search = searchParams.get("search");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(50, Math.max(5, parseInt(searchParams.get("limit") || "15", 10)));
    const skip = (page - 1) * limit;

    const where: any = {};

    if (status && status !== "ALL") {
      where.status = status;
    }

    if (model && model !== "ALL") {
      where.modelId = { contains: model };
    }

    if (search) {
      where.OR = [
        { prompt: { contains: search } },
        { user: { email: { contains: search } } },
        { user: { name: { contains: search } } },
        { requestId: { contains: search } },
      ];
    }

    const [videos, total] = await Promise.all([
      prisma.videoGeneration.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              avatar: true,
            },
          },
        },
      }),
      prisma.videoGeneration.count({ where }),
    ]);

    return NextResponse.json({
      success: true,
      videos,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error: any) {
    console.error("[AdminVideosAPI] Error fetching videos:", error);
    return NextResponse.json(
      { error: error?.message || "Failed to fetch videos" },
      { status: 500 }
    );
  }
}
