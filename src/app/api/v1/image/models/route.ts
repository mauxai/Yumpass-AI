import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const dbModels = await prisma.aiModel.findMany({
      where: { isActive: true, type: "IMAGE" },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        label: true,
        provider: true,
        modelId: true,
        isDefault: true,
        creditCost: true,
        notes: true,
      },
    });

    const models = dbModels.map((m) => ({
      dbId: m.id,
      id: m.modelId,
      name: m.label || m.modelId,
      provider: m.provider,
      creditCost: m.creditCost ?? 1,
      isDefault: m.isDefault,
      notes: m.notes ?? "",
      aspectRatios: ["1:1", "16:9", "9:16"],
      defaultAspectRatio: "1:1",
    }));

    return NextResponse.json({ models });
  } catch (err) {
    console.error("[api/v1/image/models] Error:", err);
    return NextResponse.json({ error: "Failed to fetch image models." }, { status: 500 });
  }
}
