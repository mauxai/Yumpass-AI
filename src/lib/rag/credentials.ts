import { prisma } from '@/lib/prisma';
import { getSetting } from '@/lib/settings';

export interface PineconeCredentials {
  apiKey: string;
  index: string;
}

/**
 * Dynamically resolves the OpenAI API key configured in Admin Panel (ai_models or settings)
 * with fallback to process.env.OPENAI_API_KEY.
 */
export async function getOpenAIEmbeddingKey(): Promise<string> {
  try {
    // 1. Check active OpenAI model credentials in ai_models table
    const openaiModel = await prisma.aiModel.findFirst({
      where: {
        provider: { in: ['openai', 'OpenAI'] },
        isActive: true,
      },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });

    if (openaiModel?.credentials) {
      const creds = openaiModel.credentials as Record<string, string>;
      const key = creds.apiKey || creds.secretKey || creds.key;
      if (key && typeof key === 'string' && key.trim().length > 0) {
        return key.trim();
      }
    }

    // 2. Check settings table for explicit openai key
    const settingKey = await getSetting('openai_api_key');
    if (settingKey && settingKey.trim().length > 0) {
      return settingKey.trim();
    }
  } catch (err) {
    console.warn('[RAG Credentials] Failed to query database for OpenAI key, falling back to env:', err);
  }

  // 3. Fallback to process.env
  return process.env.OPENAI_API_KEY || '';
}

/**
 * Dynamically resolves Pinecone credentials from Admin settings or environment variables.
 */
export async function getPineconeCredentials(): Promise<PineconeCredentials> {
  let apiKey = '';
  let index = '';

  try {
    const dbApiKey = await getSetting('pinecone_api_key');
    const dbIndex = await getSetting('pinecone_index');

    if (dbApiKey && dbApiKey.trim().length > 0) {
      apiKey = dbApiKey.trim();
    }
    if (dbIndex && dbIndex.trim().length > 0) {
      index = dbIndex.trim();
    }
  } catch (err) {
    console.warn('[RAG Credentials] Failed to query database for Pinecone credentials:', err);
  }

  if (!apiKey) {
    apiKey = process.env.PINECONE_API_KEY || '';
  }
  if (!index) {
    index = process.env.PINECONE_INDEX || 'assam-ai-knowledge';
  }

  return { apiKey, index };
}
