import { NextRequest, NextResponse } from "next/server";
import { requireUserOrAdminId } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import {
  renderShotstackTimeline,
  buildMultiClipTimeline,
  getShotstackConfig,
  type ShotstackOutput,
} from "@/lib/shotstack";
import { deductCreditsForVideoEdit, refundCreditsForVideoEdit } from "@/lib/video-credits";

export async function POST(req: NextRequest) {
  try {
    const userId = await requireUserOrAdminId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      title = "Untitled Edit",
      clips = [],
      soundtrackUrl,
      soundtrackVolume = 0.5,
      soundtrackFade,
      soundtrackStart,
      textOverlays = [],
      watermarkUrl,
      watermarkPosition = "topRight",
      watermarkOpacity = 0.85,
      watermarkScale = 0.15,
      aspectRatio = "16:9",
      resolution = "hd",
      format = "mp4",
      customTimeline,
    } = body;

    if (!customTimeline && (!Array.isArray(clips) || clips.length === 0)) {
      return NextResponse.json(
        { error: "At least one video clip is required to create a video edit." },
        { status: 400 }
      );
    }

    // Determine server origin for resolving relative media URLs
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
    const proto = req.headers.get("x-forwarded-proto") || (host.includes("localhost") ? "http" : "https");
    const envAppUrl = (process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "");
    const serverOrigin = envAppUrl || (host ? `${proto}://${host}` : "");

    const toAbsoluteUrl = (url?: string): string | undefined => {
      if (!url || typeof url !== "string") return undefined;
      const trimmed = url.trim();
      if (!trimmed) return undefined;
      if (trimmed.startsWith("/")) {
        return serverOrigin ? `${serverOrigin}${trimmed}` : trimmed;
      }
      return trimmed;
    };

    // Normalize clips and media URLs
    const normalizedClips = clips.map((c: any) => ({
      ...c,
      videoUrl: toAbsoluteUrl(c.videoUrl) || c.videoUrl,
    }));
    const normalizedSoundtrack = toAbsoluteUrl(soundtrackUrl);
    const normalizedWatermark = toAbsoluteUrl(watermarkUrl);

    // Validate that assets are not hosted on localhost (Shotstack is a cloud renderer that cannot reach localhost)
    const hasLocalhostAsset =
      normalizedClips.some((c: any) => c.videoUrl?.includes("localhost") || c.videoUrl?.includes("127.0.0.1")) ||
      (normalizedSoundtrack && (normalizedSoundtrack.includes("localhost") || normalizedSoundtrack.includes("127.0.0.1"))) ||
      (normalizedWatermark && (normalizedWatermark.includes("localhost") || normalizedWatermark.includes("127.0.0.1")));

    if (hasLocalhostAsset) {
      return NextResponse.json(
        {
          error:
            "Shotstack cloud renderer cannot access media assets hosted on 'localhost'. In development, please configure a public tunnel/domain (e.g. NEXT_PUBLIC_APP_URL) or S3 storage so Shotstack can download your clips.",
        },
        { status: 400 }
      );
    }

    // Determine timeline
    const timeline = customTimeline || buildMultiClipTimeline({
      clips: normalizedClips,
      soundtrackUrl: normalizedSoundtrack,
      soundtrackVolume,
      soundtrackFade,
      soundtrackStart,
      textOverlays,
      watermarkUrl: normalizedWatermark,
      watermarkPosition,
      watermarkOpacity,
      watermarkScale,
    });

    // Calculate total duration
    const duration = normalizedClips.reduce(
      (sum: number, c: { length: number }) => sum + (Number(c.length) || 0),
      0
    );

    // Get config and credit cost
    const config = await getShotstackConfig();
    const creditCost = config.defaultCreditCost;

    // 1. Create PENDING record in DB
    const videoEdit = await prisma.videoEdit.create({
      data: {
        userId,
        title: title.trim() || "Untitled Edit",
        status: "PENDING",
        timeline: timeline as any,
        outputFormat: format,
        aspectRatio,
        resolution,
        duration: duration || null,
        creditCost,
      },
    });

    // 2. Deduct credits atomically
    const deductRes = await deductCreditsForVideoEdit(userId, creditCost, videoEdit.id);
    if (!deductRes.success) {
      await prisma.videoEdit.update({
        where: { id: videoEdit.id },
        data: { status: "FAILED", errorMessage: deductRes.error || "Insufficient credits" },
      });
      return NextResponse.json({ error: deductRes.error }, { status: 402 });
    }

    // 3. Assemble Shotstack render payload
    const isLocal = !serverOrigin || serverOrigin.includes("localhost") || serverOrigin.includes("127.0.0.1");
    const callbackUrl = (!isLocal && serverOrigin.startsWith("http"))
      ? `${serverOrigin}/api/v1/video/edit/webhook`
      : undefined;

    const output: ShotstackOutput = {
      format: (format as any) || "mp4",
      aspectRatio: (aspectRatio as any) || "16:9",
      resolution: (resolution as any) || "hd",
      fps: 30,
      quality: "high",
    };

    try {
      const renderRes = await renderShotstackTimeline({
        timeline,
        output,
        callback: callbackUrl,
      });

      // Update record with Shotstack renderId and PROCESSING status
      const updated = await prisma.videoEdit.update({
        where: { id: videoEdit.id },
        data: {
          renderId: renderRes.renderId,
          status: "PROCESSING",
        },
      });

      return NextResponse.json({
        success: true,
        edit: updated,
      });
    } catch (err: any) {
      // Auto-refund credits if Shotstack API dispatch fails
      await refundCreditsForVideoEdit(
        userId,
        creditCost,
        videoEdit.id,
        "Shotstack dispatch failed"
      );

      await prisma.videoEdit.update({
        where: { id: videoEdit.id },
        data: {
          status: "FAILED",
          errorMessage: err.message || "Failed to submit render job to Shotstack",
        },
      });

      return NextResponse.json(
        { error: err.message || "Failed to submit render job to Shotstack." },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error("Shotstack render endpoint error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
