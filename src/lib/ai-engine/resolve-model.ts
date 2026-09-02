import { prisma } from "@/lib/prisma";
import { ModelType } from "@prisma/client";

export type ResolvedModel = {
  id: string;
  provider: string;
  modelId: string;
  type: ModelType;
  credentials: Record<string, string>;
};

/**
 * Loads the active AI model configuration from the database for the given modality.
 * Prefers the model marked as default; falls back to any active model of that type.
 * Throws a clear error if nothing is configured.
 */
export async function resolveActiveModel(type: ModelType = "IMAGE"): Promise<ResolvedModel> {
  const model = await prisma.aiModel.findFirst({
    where: { isActive: true, type },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });

  if (!model) {
    throw new Error(
      `No active AI model configured for ${type}. Configure one at Admin → AI Models.`,
    );
  }

  return {
    id: model.id,
    provider: model.provider,
    modelId: model.modelId,
    type: model.type,
    credentials: (model.credentials as Record<string, string> | null) ?? {},
  };
}

/**
 * Loads a specific model by its DB id, optionally asserting its expected modality.
 */
export async function resolveModelById(id: string, expectedType?: ModelType): Promise<ResolvedModel> {
  const model = await prisma.aiModel.findUnique({ where: { id } });

  if (!model) throw new Error(`AI model "${id}" not found.`);
  if (!model.isActive) throw new Error(`AI model "${model.label}" is inactive.`);
  if (expectedType && model.type !== expectedType) {
    throw new Error(
      `AI model "${model.label}" is a ${model.type} model, but a ${expectedType} model is required.`
    );
  }

  return {
    id: model.id,
    provider: model.provider,
    modelId: model.modelId,
    type: model.type,
    credentials: (model.credentials as Record<string, string> | null) ?? {},
  };
}
