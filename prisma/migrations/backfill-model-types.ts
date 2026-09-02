import { PrismaClient, ModelType } from "@prisma/client";

/**
 * Safe backfill migration script:
 * 1. Categorizes existing AI models by known model IDs into CHAT, IMAGE, or VIDEO.
 * 2. Ensures exactly one default model per modality exists.
 */
export async function backfillAiModelTypes(prisma: PrismaClient) {
  console.log("[Migration] Backfilling AI Model types...");

  // 1. Known Chat Models
  const chatModelIds = [
    "gpt-4o",
    "gpt-4o-mini",
    "gemini-1.5-flash",
    "gemini-1.5-pro",
    "gemini-2.0-flash-exp",
    "claude-opus-4-7",
    "claude-sonnet-4-6",
    "claude-haiku-4-5-20251001",
    "claude-3-5-sonnet-20241022",
    "claude-3-5-haiku-20241022",
    "llama-3.3-70b-versatile",
    "llama-3.1-8b-instant",
  ];

  // 2. Known Video Models
  const videoPatterns = ["fal-ai", "kling", "minimax", "luma", "wan-2.1", "video"];

  const allModels = await prisma.aiModel.findMany();

  for (const m of allModels) {
    let targetType: ModelType = "IMAGE";

    if (chatModelIds.includes(m.modelId) || m.label.toLowerCase().includes("chat")) {
      targetType = "CHAT";
    } else if (
      videoPatterns.some((pattern) => m.modelId.toLowerCase().includes(pattern) || m.label.toLowerCase().includes("video"))
    ) {
      targetType = "VIDEO";
    } else {
      targetType = "IMAGE";
    }

    if (m.type !== targetType) {
      await prisma.aiModel.update({
        where: { id: m.id },
        data: { type: targetType },
      });
      console.log(`  Updated model "${m.label}" (${m.modelId}) -> ${targetType}`);
    }
  }

  // 3. Ensure exactly one default per modality among active models
  const modalities: ModelType[] = ["CHAT", "IMAGE", "VIDEO"];

  for (const mod of modalities) {
    const defaultModels = await prisma.aiModel.findMany({
      where: { type: mod, isActive: true, isDefault: true },
      orderBy: { createdAt: "desc" },
    });

    if (defaultModels.length > 1) {
      // Keep first as default, unset remainder
      const [keep, ...rest] = defaultModels;
      await prisma.aiModel.updateMany({
        where: { id: { in: rest.map((r) => r.id) } },
        data: { isDefault: false },
      });
      console.log(`  [${mod}] Cleaned redundant defaults. Preserved: "${keep.label}"`);
    } else if (defaultModels.length === 0) {
      // If no default exists for this modality, set the first active model as default
      const firstActive = await prisma.aiModel.findFirst({
        where: { type: mod, isActive: true },
        orderBy: { createdAt: "desc" },
      });
      if (firstActive) {
        await prisma.aiModel.update({
          where: { id: firstActive.id },
          data: { isDefault: true },
        });
        console.log(`  [${mod}] Auto-assigned default model: "${firstActive.label}"`);
      }
    }
  }

  console.log("[Migration] Backfill complete.");
}

if (require.main === module) {
  const prisma = new PrismaClient();
  backfillAiModelTypes(prisma)
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
