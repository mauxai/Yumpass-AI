import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { chunkDocument } from "@/lib/rag/chunker";
import { generateEmbeddings } from "@/lib/rag/embeddings";
import { upsertChunksToPinecone, PineconeVectorRecord } from "@/lib/rag/pinecone-client";

export async function GET(req: NextRequest) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const search = searchParams.get("search");

    const where: any = {};
    if (category && category !== "all") {
      where.category = category;
    }
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { sourceName: { contains: search } },
      ];
    }

    const documents = await prisma.knowledgeDocument.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, documents });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Unknown error" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin(req);
    if (!admin) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const {
      title,
      category,
      language = "as",
      description,
      sourceUrl,
      sourceName,
      isVerified = true,
      rawContent,
    } = body;

    if (!title || !rawContent || !rawContent.trim()) {
      return NextResponse.json(
        { success: false, error: "Title and content are required" },
        { status: 400 }
      );
    }

    const slug =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") + "-" + Math.random().toString(36).charAt(2);

    // 1. Create document in MySQL as pending
    const doc = await prisma.knowledgeDocument.create({
      data: {
        title,
        slug,
        category: category || "gov_services",
        language,
        description,
        sourceUrl,
        sourceName,
        isVerified: Boolean(isVerified),
        vectorStatus: "pending",
        vectorCount: 0,
        rawContent,
      },
    });

    // 2. Chunk document
    const chunks = chunkDocument(rawContent);
    if (chunks.length === 0) {
      await prisma.knowledgeDocument.update({
        where: { id: doc.id },
        data: { vectorStatus: "indexed", vectorCount: 0 },
      });
      return NextResponse.json({ success: true, document: doc, chunkCount: 0 });
    }

    // 3. Generate embeddings
    const texts = chunks.map((c) => c.text);
    const { embeddings } = await generateEmbeddings(texts);

    // 4. Prepare Pinecone records
    const vectorRecords: PineconeVectorRecord[] = chunks.map((c, index) => ({
      id: `doc_${doc.id}_chunk_${index}`,
      values: embeddings[index],
      metadata: {
        documentId: doc.id,
        title: doc.title,
        category: doc.category,
        language: doc.language,
        sourceUrl: doc.sourceUrl || undefined,
        sourceName: doc.sourceName || undefined,
        isVerified: doc.isVerified,
        chunkIndex: index,
        sectionTitle: c.sectionTitle,
        text: c.text,
      },
    }));

    // 5. Upsert to Pinecone
    await upsertChunksToPinecone(vectorRecords);

    // 6. Update MySQL status
    const updatedDoc = await prisma.knowledgeDocument.update({
      where: { id: doc.id },
      data: {
        vectorStatus: "indexed",
        vectorCount: vectorRecords.length,
      },
    });

    return NextResponse.json({
      success: true,
      document: updatedDoc,
      chunkCount: vectorRecords.length,
    });
  } catch (err: any) {
    console.error("[Admin Knowledge Ingest] Failed:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to ingest knowledge document" },
      { status: 500 }
    );
  }
}
