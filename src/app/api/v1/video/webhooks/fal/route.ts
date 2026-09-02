import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ingestExternalMediaToR2 } from "@/lib/r2";
import { refundCreditsForVideo } from "@/lib/video-credits";

export async function POST(req: NextRequest) {
  try {
    const payload = await req.json();
    const { request_id, status, payload: resultPayload, error } = payload;

    if (!request_id) {
      return NextResponse.json({ error: "Missing request_id" }, { status: 400 });
    }

    const record = await prisma.videoGeneration.findFirst({
      where: { requestId: request_id },
    });

    if (!record) {
      console.warn("Received Fal webhook for unknown requestId:", request_id);
      return NextResponse.json({ received: true, warning: "Record not found" });
    }

    if (status === "ERROR" || error) {
      const errMsg = error || resultPayload?.detail || "Video generation failed";
      await prisma.videoGeneration.update({
        where: { id: record.id },
        data: {
          status: "FAILED",
          errorMessage: String(errMsg),
        },
      });

      // Auto refund credits
      await refundCreditsForVideo(
        record.userId,
        record.creditCost,
        record.id,
        `Fal Webhook Error: ${errMsg}`
      );

      return NextResponse.json({ status: "processed_error" });
    }

    // Success response: Fal output usually contains video: { url, content_type }
    const rawVideoUrl =
      resultPayload?.video?.url ||
      resultPayload?.output?.url ||
      resultPayload?.outputs?.[0]?.url ||
      (Array.isArray(resultPayload?.videos) ? resultPayload.videos[0]?.url : null);

    if (!rawVideoUrl) {
      await prisma.videoGeneration.update({
        where: { id: record.id },
        data: {
          status: "FAILED",
          errorMessage: "No output video URL returned from Fal",
        },
      });

      await refundCreditsForVideo(
        record.userId,
        record.creditCost,
        record.id,
        "No output video URL from provider"
      );

      return NextResponse.json({ status: "processed_no_output" });
    }

    // Stream the temporary Fal video URL into permanent Cloudflare R2
    let permanentVideoUrl = rawVideoUrl;
    let storageKey: string | null = null;

    try {
      const ingest = await ingestExternalMediaToR2(
        rawVideoUrl,
        "videos",
        `video_${record.id}`,
        "video/mp4"
      );
      permanentVideoUrl = ingest.publicUrl;
      storageKey = ingest.key;
    } catch (ingestErr: any) {
      console.error("Failed to stream to Cloudflare R2:", ingestErr);
      // Fallback to transient URL rather than failing outright
    }

    await prisma.videoGeneration.update({
      where: { id: record.id },
      data: {
        status: "COMPLETED",
        videoUrl: permanentVideoUrl,
        storageKey,
        metadata: resultPayload || null,
      },
    });

    return NextResponse.json({ status: "completed", videoUrl: permanentVideoUrl });
  } catch (err: any) {
    console.error("Fal webhook handler error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
