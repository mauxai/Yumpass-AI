import { generateQueryEmbedding } from './embeddings';
import { queryPineconeVector, PineconeSearchResult } from './pinecone-client';

export interface KnowledgeCitation {
  title: string;
  sourceUrl?: string;
  sourceName?: string;
  section?: string;
  relevanceScore: number;
}

export interface KnowledgeRetrievalResult {
  hasMatches: boolean;
  contextText: string;
  citations: KnowledgeCitation[];
  rawMatches: PineconeSearchResult[];
}


export async function queryAssamKnowledge(
  query: string,
  options: {
    category?: string;
    topK?: number;
    minScore?: number;
  } = {}
): Promise<KnowledgeRetrievalResult> {
  const { category, topK = 4, minScore = 0.5 } = options;

  try {
    const queryVector = await generateQueryEmbedding(query);

    const filter = category ? { category: { ['$eq']: category } } : undefined;
    const matches = await queryPineconeVector(queryVector, {
      topK,
      minScore,
      filter,
    });

    if (matches.length === 0) {
      return {
        hasMatches: false,
        contextText: '',
        citations: [],
        rawMatches: [],
      };
    }

    const contextBlocks = matches.map((m, index) => {
      const { title, sourceName, sourceUrl, sectionTitle, text } = m.metadata;
      const sectionSuffix = sectionTitle ? ' - ' + sectionTitle : '';
      const sourceSuffix = sourceName ? ' (Source: ' + sourceName + ')' : '';
      const header = '[Verified Document ' + (index + 1) + ': "' + title + '"' + sectionSuffix + sourceSuffix + ']';
      return header + '\n' + text;
    });

    const contextText = contextBlocks.join('\n\n---\n\n');

    const citations: KnowledgeCitation[] = matches.map((m) => ({
      title: m.metadata.title,
      sourceUrl: m.metadata.sourceUrl,
      sourceName: m.metadata.sourceName,
      section: m.metadata.sectionTitle,
      relevanceScore: Math.round(m.score * 100) / 100,
    }));

    return {
      hasMatches: true,
      contextText,
      citations,
      rawMatches: matches,
    };
  } catch (err: any) {
    console.warn('[RAG Retriever] Error querying Pinecone knowledge base:', err?.message || err);
    return {
      hasMatches: false,
      contextText: '',
      citations: [],
      rawMatches: [],
    };
  }
}
