import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { checkFalJobStatus, getFalJobResult } from "@/lib/fal";
import { ingestExternalMediaToR2 } from "@/lib/r2";
import { refundCreditsForVideo } from "@/lib/video-credits";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await auth();
    const userId = (session?.user as any)?.id || (session as any)?.uid;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const video = await prisma.videoGeneration.findUnique({
      where: { id: params.id },
    });

    if (!video || video.userId !== userId) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    // If already finalized, return immediately
    if (video.status === "COMPLETED" || video.status === "FAILED") {
      return NextResponse.json({ video });
    }

    // Fallback: Check Fal directly if webhook is late and requestId exists
    if (video.requestId && video.status === "PROCESSING") {
      try {
        const falStatus = await checkFalJobStatus(video.modelId, video.requestId);

        if (falStatus.status === "COMPLETED") {
          const result: any = await getFalJobResult(video.modelId, video.requestId);
          const rawUrl =
            result?.video?.url ||
            result?.output?.url ||
            result?.videos?.[0]?.url;

          if (rawUrl) {
            let permanentUrl = rawUrl;
            let storageKey = null;

            try {
              const ingest = await ingestExternalMediaToR2(
                rawUrl,
                "videos",
                `video_${video.id}`,
                "video/mp4"
              );
              permanentUrl = ingest.publicUrl;
              storageKey = ingest.key;
            } catch (err) {
              console.error("R2 fallback ingestion error:", err);
            }

            const updated = await prisma.videoGeneration.update({
              where: { id: video.id },
              data: {
                status: "COMPLETED",
                videoUrl: permanentUrl,
                storageKey,
                metadata: result,
              },
            });
            return NextResponse.json({ video: updated });
          }
        } else if ((falStatus as any).status === "ERROR" || (falStatus as any).error) {
          await refundCreditsForVideo(
            video.userId,
            video.creditCost,
            video.id,
            "Direct Fal status check reported ERROR"
          );
          const updated = await prisma.videoGeneration.update({
            where: { id: video.id },
            data: {
              status: "FAILED",
              errorMessage: "Fal generation failed.",
            },
          });
          return NextResponse.json({ video: updated });
        }
      } catch (checkErr) {
        // Fal check failed; keep status as is
      }
    }

    // Stale check: if pending or processing for more than 15 mins, auto-fail and refund
    const ageMs = Date.now() - new Date(video.createdAt).getTime();
    if (ageMs > 15 * 60 * 1000) {
      await refundCreditsForVideo(
        video.userId,
        video.creditCost,
        video.id,
        "Generation timed out after 15 minutes"
      );
      const updated = await prisma.videoGeneration.update({
        where: { id: video.id },
        data: {
          status: "FAILED",
          errorMessage: "Generation timed out. Credits have been refunded.",
        },
      });
      return NextResponse.json({ video: updated });
    }

    return NextResponse.json({ video });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
