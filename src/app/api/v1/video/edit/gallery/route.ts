import { NextRequest, NextResponse } from "next/server";
import { requireUserOrAdminId } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const userId = await requireUserOrAdminId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const limit = Math.min(Number(searchParams.get("limit")) || 30, 100);
    const cursor = searchParams.get("cursor");

    const edits = await prisma.videoEdit.findMany({
      where: { userId },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: "desc" },
    });

    let nextCursor: string | undefined;
    if (edits.length > limit) {
      const nextItem = edits.pop();
      nextCursor = nextItem?.id;
    }

    return NextResponse.json({
      items: edits,
      nextCursor,
    });
  } catch (error: any) {
    console.error("Video edit gallery error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
