import { NextResponse } from "next/server";
import { FAL_VIDEO_MODELS } from "@/lib/fal";

export const dynamic = "force-dynamic";

export async function GET() {
  const models = Object.entries(FAL_VIDEO_MODELS).map(([key, def]) => ({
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
  }));

  return NextResponse.json({ models });
}
