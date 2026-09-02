import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { queueFalVideoGeneration, FAL_VIDEO_MODELS } from "@/lib/fal";
import { deductCreditsForVideo, refundCreditsForVideo } from "@/lib/video-credits";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const userId = (session?.user as any)?.id || (session as any)?.uid;

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      prompt,
      negativePrompt,
      sourceImageUrl,
      aspectRatio = "16:9",
      modelKey = "kling-v1-5",
      duration = 5,
    } = body;

    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return NextResponse.json({ error: "A prompt is required for video generation." }, { status: 400 });
    }

    const modelDef = FAL_VIDEO_MODELS[modelKey];
    if (!modelDef) {
      return NextResponse.json({ error: `Invalid model key: ${modelKey}` }, { status: 400 });
    }

    if (sourceImageUrl && !modelDef.supportsI2V) {
      return NextResponse.json(
        { error: `Selected model ${modelDef.name} does not support Image-to-Video.` },
        { status: 400 }
      );
    }

    // 1. Create PENDING record in DB
    const videoGen = await prisma.videoGeneration.create({
      data: {
        userId,
        prompt: prompt.trim(),
        negativePrompt: negativePrompt?.trim() || null,
        sourceImageUrl: sourceImageUrl?.trim() || null,
        aspectRatio,
        modelId: modelDef.id,
        duration: Number(duration) || 5,
        creditCost: modelDef.creditCost,
        status: "PENDING",
      },
    });

    // 2. Deduct credits atomically
    const deductRes = await deductCreditsForVideo(
      userId,
      modelDef.creditCost,
      videoGen.id,
      modelDef.id
    );

    if (!deductRes.success) {
      await prisma.videoGeneration.update({
        where: { id: videoGen.id },
        data: { status: "FAILED", errorMessage: deductRes.error || "Insufficient credits" },
      });
      return NextResponse.json({ error: deductRes.error }, { status: 402 });
    }

    // 3. Dispatch to Fal.ai queue
    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "").replace(/\/$/, "");
    const webhookUrl = appUrl ? `${appUrl}/api/v1/video/webhooks/fal` : undefined;

    try {
      const falResult = await queueFalVideoGeneration({
        modelKey,
        prompt: prompt.trim(),
        negativePrompt: negativePrompt?.trim(),
        sourceImageUrl: sourceImageUrl?.trim(),
        aspectRatio: aspectRatio as any,
        duration: Number(duration) || 5,
        webhookUrl,
      });

      // Update record with Fal request ID and PROCESSING status
      const updated = await prisma.videoGeneration.update({
        where: { id: videoGen.id },
        data: {
          requestId: falResult.requestId,
          status: "PROCESSING",
        },
      });

      return NextResponse.json({
        success: true,
        video: updated,
      });
    } catch (err: any) {
      // Auto refund credits if Fal dispatch fails
      await refundCreditsForVideo(
        userId,
        modelDef.creditCost,
        videoGen.id,
        "Fal queue dispatch failed"
      );
      await prisma.videoGeneration.update({
        where: { id: videoGen.id },
        data: {
          status: "FAILED",
          errorMessage: err.message || "Failed to enqueue generation on Fal.ai",
        },
      });

      return NextResponse.json(
        { error: err.message || "Failed to start video generation." },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error("Video generation endpoint error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
