import { NextResponse } from "next/server";
import { FAL_VIDEO_MODELS } from "@/lib/fal";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  let dbModels: any[] = [];
  try {
    dbModels = await prisma.aiModel.findMany({
      where: { isActive: true, type: "VIDEO" },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    });
  } catch (e) {
    console.warn("Could not query video models from database:", e);
  }

  // If database has configured video models, use them and enrich with FAL capability metadata
  if (dbModels.length > 0) {
    const models = dbModels.map((m) => {
      const falEntry = Object.entries(FAL_VIDEO_MODELS).find(
        ([key, def]) => def.id === m.modelId || key === m.modelId
      );
      const falDef = falEntry ? falEntry[1] : null;
      const key = falEntry ? falEntry[0] : m.modelId;

      return {
        key,
        id: m.modelId,
        name: m.label || falDef?.name || m.modelId,
        provider: m.provider || falDef?.provider || "fal",
        creditCost: m.creditCost ?? falDef?.creditCost ?? 5,
        supportsI2V: falDef?.supportsI2V ?? true,
        durations: falDef?.durations ?? [5],
        aspectRatios: falDef?.aspectRatios ?? ["16:9", "9:16", "1:1"],
        defaultAspectRatio: falDef?.defaultAspectRatio ?? "16:9",
        description: m.notes || falDef?.description || "",
        isDefault: m.isDefault,
        dbId: m.id,
      };
    });

    return NextResponse.json({ models });
  }

  // Fallback if no database video models configured yet
  const models = Object.entries(FAL_VIDEO_MODELS).map(([key, def], idx) => ({
    key,
    id: def.id,
    name: def.name,
    provider: def.provider,
    creditCost: def.creditCost,
    supportsI2V: def.supportsI2V,
    durations: def.durations,
    aspectRatios: def.aspectRatios,
    defaultAspectRatio: def.defaultAspectRatio,
    description: def.description,
    isDefault: idx === 0,
  }));

  return NextResponse.json({ models });
}
