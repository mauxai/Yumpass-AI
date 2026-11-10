import { NextRequest, NextResponse } from "next/server";
import { requireUserOrAdminId } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { getShotstackRenderStatus } from "@/lib/shotstack";
import { ingestExternalMediaToR2 } from "@/lib/r2";
import { refundCreditsForVideoEdit } from "@/lib/video-credits";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const userId = await requireUserOrAdminId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const videoEdit = await prisma.videoEdit.findUnique({
      where: { id: params.id },
    });

    if (!videoEdit || videoEdit.userId !== userId) {
      return NextResponse.json({ error: "Video edit not found" }, { status: 404 });
    }

    // If completed or failed already, return existing record
    if (videoEdit.status === "COMPLETED" || videoEdit.status === "FAILED") {
      return NextResponse.json({ success: true, edit: videoEdit });
    }

    // If pending/processing and has renderId, poll Shotstack API
    if (videoEdit.renderId) {
      try {
        const shotstackStatus = await getShotstackRenderStatus(videoEdit.renderId);

        if (shotstackStatus.status === "done" && shotstackStatus.url) {
          let permanentVideoUrl = shotstackStatus.url;
          let storageKey: string | null = null;
          let permanentThumbnailUrl: string | null = shotstackStatus.poster || shotstackStatus.thumbnail || null;

          try {
            const ingest = await ingestExternalMediaToR2(
              shotstackStatus.url,
              "video-edits",
              `edit_${videoEdit.id}.mp4`,
              "video/mp4"
            );
            permanentVideoUrl = ingest.publicUrl;
            storageKey = ingest.key;
          } catch (ingestErr) {
            console.error("Failed to stream Shotstack video to permanent storage during polling:", ingestErr);
          }

          if (shotstackStatus.poster || shotstackStatus.thumbnail) {
            const thumbUrl = shotstackStatus.poster || shotstackStatus.thumbnail;
            try {
              const thumbIngest = await ingestExternalMediaToR2(
                thumbUrl!,
                "video-edits/thumbnails",
                `thumb_${videoEdit.id}.jpg`,
                "image/jpeg"
              );
              permanentThumbnailUrl = thumbIngest.publicUrl;
            } catch (thumbErr) {
              console.warn("Failed to ingest thumbnail:", thumbErr);
            }
          }

          const updated = await prisma.videoEdit.update({
            where: { id: videoEdit.id },
            data: {
              status: "COMPLETED",
              videoUrl: permanentVideoUrl,
              thumbnailUrl: permanentThumbnailUrl,
              storageKey,
              metadata: shotstackStatus as any,
            },
          });

          return NextResponse.json({ success: true, edit: updated });
        } else if (shotstackStatus.status === "failed") {
          const errMsg = shotstackStatus.error || "Video rendering failed on Shotstack";
          await refundCreditsForVideoEdit(
            videoEdit.userId,
            videoEdit.creditCost,
            videoEdit.id,
            `Shotstack Polling Failure: ${errMsg}`
          );

          const updated = await prisma.videoEdit.update({
            where: { id: videoEdit.id },
            data: {
              status: "FAILED",
              errorMessage: errMsg,
            },
          });

          return NextResponse.json({ success: true, edit: updated });
        }
      } catch (pollErr: any) {
        console.warn("Failed to check Shotstack status during polling:", pollErr.message);
      }
    }

    return NextResponse.json({ success: true, edit: videoEdit });
  } catch (error: any) {
    console.error("Video edit status polling error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
