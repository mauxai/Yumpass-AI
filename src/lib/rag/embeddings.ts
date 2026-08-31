import OpenAI from 'openai';
import { getOpenAIEmbeddingKey } from './credentials';

export interface EmbeddingResult {
  embeddings: number[][];
  model: string;
  usage?: { prompt_tokens: number; total_tokens: number };
}

/**
 * Generates 1536-dimensional embeddings using OpenAI text-embedding-3-small
 * with dynamically resolved API key from Admin DB/settings.
 */
export async function generateEmbeddings(
  texts: string[],
  customApiKey?: string
): Promise<EmbeddingResult> {
  const apiKey = customApiKey || (await getOpenAIEmbeddingKey());

  if (!apiKey) {
    throw new Error(
      'OpenAI API Key is not configured. Please configure an active OpenAI model in Admin > AI Models or Admin > Settings.'
    );
  }

  const openai = new OpenAI({ apiKey });
  const model = 'text-embedding-3-small';

  // OpenAI supports batch embedding up to 2048 inputs per request
  // We batch in chunks of 64 for safety and responsiveness
  const batchSize = 64;
  const allEmbeddings: number[][] = [];
  let totalPromptTokens = 0;

  for (let i = 0; i < texts.length; i += batchSize) {
    const batch = texts.slice(i, i + batchSize);
    const response = await openai.embeddings.create({
      model,
      input: batch,
      encoding_format: 'float',
    });

    for (const item of response.data) {
      allEmbeddings.push(item.embedding);
    }
    if (response.usage) {
      totalPromptTokens += response.usage.prompt_tokens;
    }
  }

  return {
    embeddings: allEmbeddings,
    model,
    usage: {
      prompt_tokens: totalPromptTokens,
      total_tokens: totalPromptTokens,
    },
  };
}

/**
 * Generates an embedding for a single search query text.
 */
export async function generateQueryEmbedding(
  query: string,
  customApiKey?: string
): Promise<number[]> {
  const result = await generateEmbeddings([query], customApiKey);
  if (!result.embeddings || result.embeddings.length === 0) {
    throw new Error('Failed to generate embedding for search query');
  }
  return result.embeddings[0];
}
