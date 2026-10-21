import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth-helpers";
import { generateImageWithModel, generateImage } from "@/lib/ai-engine";
import { saveImageFile } from "@/lib/file-store";
import { toAbsoluteUrl } from "@/lib/utils/url";
import { getEffectiveUserCredits, deductUserCredits } from "@/lib/daily-credits";

export const maxDuration = 120;
export const dynamic = "force-dynamic";

const generateSchema = z.object({
  prompt: z.string().min(1).max(5000),
  aiModelId: z.string().optional(),
  aspectRatio: z.enum(["1:1", "16:9", "9:16"]).default("1:1"),
});

export async function POST(req: NextRequest) {
  try {
    const userId = await requireUserId(req);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const parsed = generateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid generation payload." },
        { status: 400 },
      );
    }

    const { prompt, aiModelId, aspectRatio } = parsed.data;

    // 1. Resolve dynamic model from database configured in Admin -> AI Models
    let model = null;
    if (aiModelId) {
      model = await prisma.aiModel.findFirst({
        where: { id: aiModelId, isActive: true, type: "IMAGE" },
      });
    }
    if (!model) {
      model = await prisma.aiModel.findFirst({
        where: { isActive: true, type: "IMAGE" },
        orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
      });
    }

    if (!model) {
      return NextResponse.json(
        { error: "No active image models configured. Please configure an image model in Admin → AI Models." },
        { status: 400 },
      );
    }

    const creditCost = model.creditCost ?? 1;

    // 2. Verify user credits
    const creditSummary = await getEffectiveUserCredits(userId);
    if (creditSummary.available < creditCost) {
      return NextResponse.json(
        {
          error: `Insufficient credits. This generation requires ${creditCost} credit${creditCost > 1 ? "s" : ""}, but you have ${creditSummary.available} available.`,
          code: "INSUFFICIENT_CREDITS",
        },
        { status: 402 },
      );
    }

    // 3. Generate image using AI Engine
    const startTime = Date.now();
    const result = await generateImageWithModel(model.id, prompt, { aspectRatio });
    const executionMs = Date.now() - startTime;

    if (!result?.imageBase64) {
      return NextResponse.json({ error: "AI model failed to return an image." }, { status: 500 });
    }

    // 4. Save image file to storage
    const subfolder = `projects/${userId}`;
    const relativeImagePath = await saveImageFile(result.imageBase64, result.mimeType, subfolder);

    // 5. Create Project & Initial Edit in Prisma
    const projectName = prompt.length > 50 ? `${prompt.slice(0, 47)}...` : prompt;
    const project = await prisma.project.create({
      data: {
        userId,
        name: projectName,
        originalImage: relativeImagePath,
      },
    });

    await prisma.edit.create({
      data: {
        projectId: project.id,
        parentId: null,
        prompt,
        image: relativeImagePath,
        aiModelId: model.id,
      },
    });

    // 6. Deduct credits atomically
    await deductUserCredits({
      userId,
      cost: creditCost,
      actionType: "IMAGE_GENERATION",
      modelUsed: model.modelId,
      executionMs,
    });

    const updatedCredits = await getEffectiveUserCredits(userId);

    return NextResponse.json({
      success: true,
      project: {
        id: project.id,
        name: project.name,
        imageUrl: toAbsoluteUrl(relativeImagePath),
        createdAt: project.createdAt.toISOString(),
      },
      creditsRemaining: updatedCredits.available,
    });
  } catch (err: any) {
    console.error("[api/v1/image/generate] Unhandled error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to generate image." },
      { status: 500 },
    );
  }
}
