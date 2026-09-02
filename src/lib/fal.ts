import { fal } from "@fal-ai/client";

export type VideoModelDefinition = {
  id: string;
  name: string;
  provider: "fal";
  creditCost: number;
  supportsI2V: boolean;
  durations: number[]; // seconds e.g. [5, 10]
  aspectRatios: ("16:9" | "9:16" | "1:1")[];
  defaultAspectRatio: "16:9" | "9:16" | "1:1";
  description: string;
};

export const FAL_VIDEO_MODELS: Record<string, VideoModelDefinition> = {
  "kling-v1-5": {
    id: "fal-ai/kling-video/v1.5/standard",
    name: "Kling 1.5 Standard",
    provider: "fal",
    creditCost: 5,
    supportsI2V: true,
    durations: [5],
    aspectRatios: ["16:9", "9:16", "1:1"],
    defaultAspectRatio: "16:9",
    description: "High cinematic quality with smooth motion and photorealistic consistency.",
  },
  "luma-dream-machine": {
    id: "fal-ai/luma-dream-machine",
    name: "Luma Dream Machine",
    provider: "fal",
    creditCost: 6,
    supportsI2V: true,
    durations: [5],
    aspectRatios: ["16:9", "9:16"],
    defaultAspectRatio: "16:9",
    description: "Exceptional dynamic camera pans and realistic physics for products and food.",
  },
  "minimax-hailuo": {
    id: "fal-ai/minimax-video",
    name: "Minimax Hailuo Video",
    provider: "fal",
    creditCost: 5,
    supportsI2V: true,
    durations: [6],
    aspectRatios: ["16:9", "9:16", "1:1"],
    defaultAspectRatio: "16:9",
    description: "High motion fidelity, vibrant colors, and natural character movement.",
  },
  "wan-v2-1": {
    id: "fal-ai/wan-2.1/text-to-video",
    name: "Wan 2.1 Video",
    provider: "fal",
    creditCost: 4,
    supportsI2V: false,
    durations: [5],
    aspectRatios: ["16:9", "9:16"],
    defaultAspectRatio: "16:9",
    description: "Fast generation with clean composition and strong text prompt adherence.",
  },
};

export async function getFalKey(): Promise<string> {
  if (process.env.FAL_KEY) return process.env.FAL_KEY;
  if (process.env.FAL_API_KEY) return process.env.FAL_API_KEY;

  try {
    const { prisma } = await import("@/lib/prisma");
    const videoModel = await prisma.aiModel.findFirst({
      where: { isActive: true, type: "VIDEO" },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    });
    const modelKey = (videoModel?.credentials as Record<string, string> | null)?.apiKey;
    if (modelKey) return modelKey;
  } catch {
    // DB lookup fallback
  }

  try {
    const { getSetting } = await import("@/lib/settings");
    const dbKey = await getSetting("fal.apiKey");
    if (dbKey) return dbKey;
  } catch {
    // Settings DB lookup fallback
  }

  throw new Error("FAL_KEY environment variable, database setting, or AI Model credential is not configured.");
}

export async function initFal() {
  const key = await getFalKey();
  fal.config({
    credentials: key,
  });
  return fal;
}

export type FalGenerateVideoInput = {
  modelKey: string;
  prompt: string;
  negativePrompt?: string;
  sourceImageUrl?: string;
  aspectRatio?: "16:9" | "9:16" | "1:1";
  duration?: number;
  webhookUrl?: string;
};

/**
 * Queue a video generation job on Fal.ai with optional webhook notification
 */
export async function queueFalVideoGeneration(input: FalGenerateVideoInput) {
  await initFal();

  const modelDef = FAL_VIDEO_MODELS[input.modelKey] || FAL_VIDEO_MODELS["kling-v1-5"];
  let modelEndpoint = modelDef.id;

  // If Image-to-Video and model has specialized i2v path
  if (input.sourceImageUrl && input.modelKey === "kling-v1-5") {
    modelEndpoint = "fal-ai/kling-video/v1.5/standard/image-to-video";
  }

  const payload: Record<string, any> = {
    prompt: input.prompt,
    aspect_ratio: input.aspectRatio || modelDef.defaultAspectRatio,
  };

  if (input.negativePrompt) {
    payload.negative_prompt = input.negativePrompt;
  }

  if (input.sourceImageUrl) {
    payload.image_url = input.sourceImageUrl;
  }

  if (input.duration) {
    payload.duration = `${input.duration}`;
  }

  const queueOptions: any = {};
  if (input.webhookUrl) {
    queueOptions.webhookUrl = input.webhookUrl;
  }

  const { request_id } = await fal.queue.submit(modelEndpoint, {
    input: payload,
    ...queueOptions,
  });

  return {
    requestId: request_id,
    modelEndpoint,
    creditCost: modelDef.creditCost,
  };
}

/**
 * Direct status check fallback if webhook is delayed or dropped
 */
export async function checkFalJobStatus(modelEndpoint: string, requestId: string) {
  await initFal();
  return await fal.queue.status(modelEndpoint, {
    requestId,
    logs: true,
  });
}

/**
 * Fetch result directly from Fal queue if completed
 */
export async function getFalJobResult(modelEndpoint: string, requestId: string) {
  await initFal();
  return await fal.queue.result(modelEndpoint, {
    requestId,
  });
}
