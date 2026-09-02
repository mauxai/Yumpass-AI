import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth-helpers";
import { queryAssamKnowledge } from "@/lib/rag/retriever";
import { getPineconeCredentials, getOpenAIEmbeddingKey } from "@/lib/rag/credentials";

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { query, category, topK = 4, minScore = 0.5 } = body;

    if (!query || !query.trim()) {
      return NextResponse.json(
        { success: false, error: "Query string is required" },
        { status: 400 }
      );
    }

    const openaiKey = await getOpenAIEmbeddingKey();
    const pineconeCreds = await getPineconeCredentials();

    if (!openaiKey) {
      return NextResponse.json(
        {
          success: false,
          error: 'OpenAI API Key is not configured in Admin > AI Models or Admin > Settings',
        },
        { status: 400 }
      );
    }

    if (!pineconeCreds.apiKey) {
      return NextResponse.json(
        {
          success: false,
          error: 'Pinecone API Key is not configured in Admin > Settings (pinecone_api_key)',
        },
        { status: 400 }
      );
    }

    const result = await queryAssamKnowledge(query, {
      category,
      topK,
      minScore,
    });

    return NextResponse.json({
      success: true,
      result,
      config: {
        index: pineconeCreds.index,
        openaiConfigured: Boolean(openaiKey),
        pineconeConfigured: Boolean(pineconeCreds.apiKey),
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to test retrieval' },
      { status: 500 }
    );
  }
}
