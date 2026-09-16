import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ingestExternalMediaToR2 } from "@/lib/r2";
import { refundCreditsForVideoEdit } from "@/lib/video-credits";

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    const renderId = payload.id || payload.response?.id || payload.data?.id;
    const status = (payload.status || payload.response?.status || payload.data?.status || "").toLowerCase();
    const rawVideoUrl = payload.url || payload.response?.url || payload.data?.url;
    const posterUrl = payload.poster || payload.thumbnail || payload.response?.poster;
    const errorMessage = payload.error || payload.response?.error || payload.message;

    if (!renderId) {
      return NextResponse.json({ error: "Missing renderId/id in webhook payload" }, { status: 400 });
    }

    const record = await prisma.videoEdit.findFirst({
      where: { renderId },
    });

    if (!record) {
      console.warn("Received Shotstack webhook for unknown renderId:", renderId);
      return NextResponse.json({ received: true, warning: "Record not found" });
    }

    // Handle failure
    if (status === "failed" || errorMessage) {
      const errMsg = errorMessage || "Shotstack video rendering failed";
      await prisma.videoEdit.update({
        where: { id: record.id },
        data: {
          status: "FAILED",
          errorMessage: String(errMsg),
        },
      });

      // Auto refund credits
      await refundCreditsForVideoEdit(
        record.userId,
        record.creditCost,
        record.id,
        `Shotstack Webhook Error: ${errMsg}`
      );

      return NextResponse.json({ status: "processed_error" });
    }

    // Handle completed / done
    if (status === "done" && rawVideoUrl) {
      let permanentVideoUrl = rawVideoUrl;
      let storageKey: string | null = null;
      let permanentThumbnailUrl: string | null = posterUrl || null;

      try {
        const ingest = await ingestExternalMediaToR2(
          rawVideoUrl,
          "video-edits",
          `edit_${record.id}.mp4`,
          "video/mp4"
        );
        permanentVideoUrl = ingest.publicUrl;
        storageKey = ingest.key;
      } catch (ingestErr) {
        console.error("Failed to stream Shotstack video to permanent R2/disk:", ingestErr);
      }

      // If poster exists, attempt thumbnail ingestion
      if (posterUrl) {
        try {
          const thumbIngest = await ingestExternalMediaToR2(
            posterUrl,
            "video-edits/thumbnails",
            `thumb_${record.id}.jpg`,
            "image/jpeg"
          );
          permanentThumbnailUrl = thumbIngest.publicUrl;
        } catch (thumbErr) {
          console.warn("Failed to ingest thumbnail:", thumbErr);
        }
      }

      await prisma.videoEdit.update({
        where: { id: record.id },
        data: {
          status: "COMPLETED",
          videoUrl: permanentVideoUrl,
          thumbnailUrl: permanentThumbnailUrl,
          storageKey,
          metadata: payload,
        },
      });

      return NextResponse.json({ status: "completed", videoUrl: permanentVideoUrl });
    }

    return NextResponse.json({ status: "acknowledged", currentStatus: status });
  } catch (err: any) {
    console.error("Shotstack webhook handler error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
