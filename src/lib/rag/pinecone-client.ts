import { Pinecone } from '@pinecone-database/pinecone';
import { getPineconeCredentials } from './credentials';

export interface PineconeVectorRecord {
  id: string;
  values: number[];
  metadata: {
    documentId: string;
    title: string;
    category: string;
    language?: string;
    sourceUrl?: string;
    sourceName?: string;
    isVerified: boolean;
    chunkIndex: number;
    sectionTitle?: string;
    text: string;
    [key: string]: any;
  };
}

export interface PineconeSearchResult {
  id: string;
  score: number;
  metadata: PineconeVectorRecord['metadata'];
}

let cachedClient: { client: Pinecone; apiKey: string } | null = null;

export async function getPineconeIndexInstance() {
  const { apiKey, index: indexName } = await getPineconeCredentials();

  if (!apiKey) {
    throw new Error(
      'Pinecone API Key is not configured. Please set pinecone_api_key in Admin Settings or PINECONE_API_KEY environment variable.'
    );
  }

  if (!cachedClient || cachedClient.apiKey !== apiKey) {
    cachedClient = {
      client: new Pinecone({ apiKey }),
      apiKey,
    };
  }

  return {
    index: cachedClient.client.index(indexName),
    indexName,
  };
}

/**
 * Upsert vector chunks into Pinecone.
 */
export async function upsertChunksToPinecone(
  records: PineconeVectorRecord[],
  namespace?: string
): Promise<number> {
  if (records.length === 0) return 0;

  const { index } = await getPineconeIndexInstance();
  const target = namespace ? index.namespace(namespace) : index;

  // Batch upserts in chunks of 50
  const batchSize = 50;
  for (let i = 0; i < records.length; i += batchSize) {
    const batch = records.slice(i, i + batchSize);
    await (target as any).upsert(batch);
  }

  return records.length;
}

/**
 * Query Pinecone vector database with similarity search and optional metadata filter.
 */
export async function queryPineconeVector(
  vector: number[],
  options: {
    topK?: number;
    minScore?: number;
    filter?: Record<string, any>;
    namespace?: string;
  } = {}
): Promise<PineconeSearchResult[]> {
  const { topK = 4, minScore = 0.5, filter, namespace } = options;
  const { index } = await getPineconeIndexInstance();
  const target = namespace ? index.namespace(namespace) : index;

  const response = await target.query({
    vector,
    topK,
    includeMetadata: true,
    filter,
  });

  const matches = response.matches || [];
  return matches
    .filter((m) => (m.score ?? 0) >= minScore)
    .map((m) => ({
      id: m.id,
      score: m.score ?? 0,
      metadata: (m.metadata || {}) as PineconeVectorRecord['metadata'],
    }));
}

/**
 * Delete all vectors associated with a document by documentId metadata filter.
 */
export async function deleteDocumentVectors(
  documentId: string,
  namespace?: string
): Promise<void> {
  const { index } = await getPineconeIndexInstance();
  const target = namespace ? index.namespace(namespace) : index;

  try {
    const filterObj: Record<string, any> = {
      documentId: { $eq: documentId },
    };
    await (target as any).deleteMany(filterObj);
  } catch (err: any) {
    console.warn('[Pinecone Client] Delete by metadata filter failed for doc ' + documentId + ', attempting fallback IDs:', err?.message);
    const maxFallbackChunks = 100;
    const ids = Array.from({ length: maxFallbackChunks }, (_, i) => 'doc_' + documentId + '_chunk_' + i);
    try {
      await (target as any).deleteMany(ids);
    } catch {
      // ignore
    }
  }
}
