import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth-helpers";
import { toAbsoluteUrl } from "@/lib/utils/url";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const userId = await requireUserId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "24", 10)));

    const projects = await prisma.project.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
      include: {
        edits: {
          orderBy: { createdAt: "asc" },
          take: 1,
          select: { prompt: true, aiModel: { select: { label: true } } },
        },
      },
    });

    const items = projects.map((p) => ({
      id: p.id,
      name: p.name,
      imageUrl: toAbsoluteUrl(p.originalImage),
      prompt: p.edits[0]?.prompt || p.name,
      modelLabel: p.edits[0]?.aiModel?.label || "AI",
      createdAt: p.createdAt.toISOString(),
    }));

    return NextResponse.json({ items });
  } catch (err) {
    console.error("[api/v1/image/gallery] Error:", err);
    return NextResponse.json({ error: "Failed to load image gallery." }, { status: 500 });
  }
}
