import { createOpenAI } from "@ai-sdk/openai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { prisma } from "@/lib/prisma";
import type { LanguageModel } from "ai";

export interface ResolvedChatModel {
  model: LanguageModel;
  providerName: "openai" | "google" | "mock";
  modelId: string;
}

/**
 * Resolves the appropriate language model based on admin settings or environment variables.
 */
export async function resolveChatModel(requestedModelId?: string): Promise<ResolvedChatModel | null> {
  // 1. Check DB for active models
  let dbModel = null;
  try {
    if (requestedModelId) {
      dbModel = await prisma.aiModel.findFirst({
        where: {
          OR: [{ id: requestedModelId }, { modelId: requestedModelId }],
          isActive: true,
          type: "CHAT",
        },
      });
    }

    if (!dbModel) {
      dbModel = await prisma.aiModel.findFirst({
        where: { isActive: true, type: "CHAT" },
        orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
      });
    }
  } catch (err) {
    console.warn("DB model resolution error, falling back to environment:", err);
  }

  // 2. Extract provider and credentials
  const provider = dbModel?.provider?.toLowerCase() || (process.env.OPENAI_API_KEY ? "openai" : "google");
  const credentials = (dbModel?.credentials as Record<string, string> | null) ?? {};

  // Case A: Google Gemini
  if (provider === "google" || provider === "gemini") {
    const apiKey = credentials.apiKey || process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GEMINI_API_KEY;
    if (apiKey) {
      const google = createGoogleGenerativeAI({ apiKey });
      const modelId = dbModel?.modelId || "gemini-1.5-flash";
      return {
        model: google(modelId) as LanguageModel,
        providerName: "google",
        modelId,
      };
    }
  }

  // Case B: OpenAI
  const openaiApiKey = credentials.apiKey || process.env.OPENAI_API_KEY;
  if (openaiApiKey) {
    const openai = createOpenAI({ apiKey: openaiApiKey });
    const modelId = dbModel?.modelId || requestedModelId || "gpt-4o-mini";
    return {
      model: openai(modelId) as LanguageModel,
      providerName: "openai",
      modelId,
    };
  }

  // Case C: Check if Google fallback is available if OpenAI had no key
  const googleApiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY || process.env.GEMINI_API_KEY;
  if (googleApiKey) {
    const google = createGoogleGenerativeAI({ apiKey: googleApiKey });
    return {
      model: google("gemini-1.5-flash") as LanguageModel,
      providerName: "google",
      modelId: "gemini-1.5-flash",
    };
  }

  // No key configured anywhere -> return null to invoke development mock stream
  return null;
}
