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
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(60, Math.max(1, parseInt(searchParams.get("limit") || "24", 10)));
    const projectId = searchParams.get("projectId") || undefined;
    const skip = (page - 1) * limit;

    const editWhere = {
      project: {
        userId,
        ...(projectId ? { id: projectId } : {}),
      },
    };

    const [edits, total, projects] = await Promise.all([
      prisma.edit.findMany({
        where: editWhere,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        select: {
          id: true,
          prompt: true,
          image: true,
          creditCost: true,
          createdAt: true,
          project: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      }),
      prisma.edit.count({ where: editWhere }),
      prisma.project.findMany({
        where: { userId },
        select: { id: true, name: true },
        orderBy: { updatedAt: "desc" },
      }),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));
    const mappedEdits = edits.map((e) => ({
      ...e,
      image: toAbsoluteUrl(e.image),
    }));

    return NextResponse.json({
      edits: mappedEdits,
      projects,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  } catch (error: any) {
    console.error("Gallery API error:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch gallery" }, { status: 500 });
  }
}
