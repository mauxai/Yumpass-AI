import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { checkFalJobStatus, getFalJobResult } from "@/lib/fal";
import { refundCreditsForVideo } from "@/lib/video-credits";
import { deleteMediaFile } from "@/lib/r2";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const user = session?.user as { id?: string } | undefined;
    if (!user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const video = await prisma.videoGeneration.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true, avatar: true } },
      },
    });

    if (!video) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, video });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || "Failed to fetch video" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const user = session?.user as { id?: string } | undefined;
    if (!user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const video = await prisma.videoGeneration.findUnique({
      where: { id },
    });

    if (!video) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }

    // Attempt to purge from R2 if stored
    if (video.storageKey) {
      await deleteMediaFile(video.storageKey).catch((err: any) =>
        console.warn("[AdminVideoDelete] R2 purge failed:", err)
      );
    }

    await prisma.videoGeneration.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "Video record deleted" });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || "Failed to delete video" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    const user = session?.user as { id?: string } | undefined;
    if (!user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const { action } = body;

    const video = await prisma.videoGeneration.findUnique({
      where: { id },
    });

    if (!video) {
      return NextResponse.json({ error: "Video not found" }, { status: 404 });
    }

    // Action 1: Re-check FAL status
    if (action === "recheck") {
      if (!video.requestId) {
        return NextResponse.json({ error: "Video has no request ID" }, { status: 400 });
      }

      const statusRes = await checkFalJobStatus(video.modelId, video.requestId).catch((err) => {
        return { status: "ERROR", error: err.message } as any;
      });

      if (statusRes.status === "COMPLETED") {
        const resultRes = await getFalJobResult(video.modelId, video.requestId).catch(() => null);
        const rawVideoUrl =
          (resultRes as any)?.video?.url ||
          (resultRes as any)?.output?.url ||
          (resultRes as any)?.outputs?.[0]?.url;

        const updated = await prisma.videoGeneration.update({
          where: { id },
          data: {
            status: "COMPLETED",
            videoUrl: rawVideoUrl || video.videoUrl,
          },
        });
        return NextResponse.json({ success: true, video: updated, status: "COMPLETED" });
      } else if (statusRes.status === "ERROR") {
        const updated = await prisma.videoGeneration.update({
          where: { id },
          data: {
            status: "FAILED",
            errorMessage: (statusRes as any)?.error || "Job failed on Fal",
          },
        });
        return NextResponse.json({ success: true, video: updated, status: "FAILED" });
      }

      return NextResponse.json({ success: true, status: statusRes.status });
    }

    // Action 2: Refund credits to user
    if (action === "refund") {
      await refundCreditsForVideo(
        video.userId,
        video.creditCost,
        video.id,
        "Admin manual refund"
      );
      return NextResponse.json({ success: true, message: `Refunded ${video.creditCost} credits` });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ error: error?.message || "Failed to process action" }, { status: 500 });
  }
}
