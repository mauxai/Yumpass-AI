/**
 * AI Engine — unified image editing & generation interface.
 *
 * Usage:
 *   import { editImage, generateImage } from "@/lib/ai-engine";
 *   const result = await generateImage(prompt, options);
 *
 * The active model is resolved dynamically from the `ai_models` DB table (Admin → AI Models).
 * Credentials stored in the DB take priority over env-var fallbacks.
 */

import { resolveActiveModel, resolveModelById } from "./resolve-model";
import { createProvider } from "./factory";
import type { ImageEditInput, ImageEditResult, ImageGenerateOptions } from "./types";

export type { ImageEditInput, ImageEditResult, ImageGenerateOptions };
export { resolveActiveModel, resolveModelById };

/**
 * Edit an image using the default active AI model from the database.
 */
export async function editImage(
  input: ImageEditInput,
  prompt: string,
): Promise<ImageEditResult> {
  const model = await resolveActiveModel("IMAGE");
  const provider = createProvider(model);
  return provider.editImage(input, prompt);
}

/**
 * Edit an image using a specific model by its DB id.
 * Useful when the caller wants to select a non-default model.
 */
export async function editImageWithModel(
  modelId: string,
  input: ImageEditInput,
  prompt: string,
): Promise<ImageEditResult> {
  const model = await resolveModelById(modelId, "IMAGE");
  const provider = createProvider(model);
  return provider.editImage(input, prompt);
}

/**
 * Generate a new image from a text prompt using the default active AI model.
 */
export async function generateImage(
  prompt: string,
  options?: ImageGenerateOptions,
): Promise<ImageEditResult> {
  const model = await resolveActiveModel("IMAGE");
  const provider = createProvider(model);
  if (!provider.generateImage) {
    throw new Error(`Provider "${model.provider}" does not support text-to-image generation.`);
  }
  return provider.generateImage(prompt, options);
}

/**
 * Generate a new image from a text prompt using a specific model configured in the database.
 */
export async function generateImageWithModel(
  dbModelId: string,
  prompt: string,
  options?: ImageGenerateOptions,
): Promise<ImageEditResult> {
  const model = await resolveModelById(dbModelId, "IMAGE");
  const provider = createProvider(model);
  if (!provider.generateImage) {
    throw new Error(`Provider "${model.provider}" does not support text-to-image generation.`);
  }
  return provider.generateImage(prompt, options);
}
