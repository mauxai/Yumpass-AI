import type { PrismaClient, ModelType } from "@prisma/client";

/**
 * Default AI models — seeded on install so chat, photo editor, and video studio
 * have models to run against out of the box. Credentials are placeholders: the admin must
 * configure real API keys at Admin → AI Models before generation will work.
 */
const DEFAULT_MODELS: readonly {
  label: string;
  provider: string;
  modelId: string;
  type: ModelType;
  credentials: Record<string, string>;
  isActive: boolean;
  isDefault: boolean;
  creditCost: number;
}[] = [
  // Chat Models
  {
    label: "GPT-4o Mini (Default Chat)",
    provider: "openai",
    modelId: "gpt-4o-mini",
    type: "CHAT",
    credentials: { apiKey: "sk-fake-replace-me" },
    isActive: true,
    isDefault: true,
    creditCost: 0,
  },
  {
    label: "Gemini 1.5 Flash (Fast Chat)",
    provider: "google",
    modelId: "gemini-1.5-flash",
    type: "CHAT",
    credentials: { apiKey: "AIza-fake-replace-me" },
    isActive: true,
    isDefault: false,
    creditCost: 0,
  },
  // Image Models
  {
    label: "GPT Image 2 (Default Image)",
    provider: "openai",
    modelId: "gpt-image-2",
    type: "IMAGE",
    credentials: { apiKey: "sk-fake-replace-me" },
    isActive: true,
    isDefault: true,
    creditCost: 8,
  },
  {
    label: "Gemini 3 Pro Image",
    provider: "google",
    modelId: "gemini-3-pro-image-preview",
    type: "IMAGE",
    credentials: { apiKey: "AIza-fake-replace-me" },
    isActive: true,
    isDefault: false,
    creditCost: 8,
  },
  // Video Models
  {
    label: "Kling 1.5 Standard (Default Video)",
    provider: "fal",
    modelId: "fal-ai/kling-video/v1.5/standard",
    type: "VIDEO",
    credentials: { apiKey: "fal-fake-replace-me" },
    isActive: true,
    isDefault: true,
    creditCost: 50,
  },
];

export async function seedAiModels(prisma: PrismaClient): Promise<number> {
  let created = 0;

  for (const m of DEFAULT_MODELS) {
    const existing = await prisma.aiModel.findFirst({
      where: { provider: m.provider, modelId: m.modelId },
    });
    if (existing) {
      console.log(`  ${m.label} already exists — skipped`);
      continue;
    }

    await prisma.aiModel.create({
      data: {
        label: m.label,
        provider: m.provider,
        modelId: m.modelId,
        type: m.type,
        credentials: m.credentials,
        isActive: m.isActive,
        isDefault: m.isDefault,
        creditCost: m.creditCost,
      },
    });
    created += 1;
  }

  return created;
}
