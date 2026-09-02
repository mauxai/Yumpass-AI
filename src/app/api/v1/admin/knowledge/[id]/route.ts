import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth-helpers";
import { deleteDocumentVectors, upsertChunksToPinecone, PineconeVectorRecord } from "@/lib/rag/pinecone-client";
import { chunkDocument } from "@/lib/rag/chunker";
import { generateEmbeddings } from "@/lib/rag/embeddings";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const admin = await requireAdmin(req);
    if (!admin) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const doc = await prisma.knowledgeDocument.findUnique({
      where: { id: params.id },
    });
    if (!doc) {
      return NextResponse.json(
        { success: false, error: "Document not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ success: true, document: doc });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Unknown error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const admin = await requireAdmin(req);
    if (!admin) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const docId = params.id;

    // 1. Purge from Pinecone vector database by documentId
    await deleteDocumentVectors(docId);

    // 2. Delete from MySQL
    await prisma.knowledgeDocument.deleteMany({
      where: { id: docId },
    });
    return NextResponse.json({
      success: true,
      message: "Document and vectors successfully deleted",
    });
  } catch (err: any) {
    console.error("[Admin Knowledge Delete] Failed:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to delete document" },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
): Promise<NextResponse> {
  try {
    const admin = await requireAdmin(req);
    if (!admin) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const docId = params.id;
    const body = await req.json();
    const {
      title,
      category,
      language,
      description,
      sourceUrl,
      sourceName,
      isVerified,
      rawContent,
      reindex,
    } = body;

    const existing = await prisma.knowledgeDocument.findUnique({
      where: { id: docId },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Document not found" },
        { status: 404 }
      );
    }

    const contentToIndex = rawContent || existing.rawContent;

    if (reindex && contentToIndex) {
      // 1. Clear old vectors
      await deleteDocumentVectors(docId);

      // 2. Chunk document
      const chunks = chunkDocument(contentToIndex);
      const texts = chunks.map((c) => c.text);
      const { embeddings } = await generateEmbeddings(texts);

      const vectorRecords: PineconeVectorRecord[] = chunks.map((c, index) => ({
        id: `doc_${docId}_chunk_${index}`,
        values: embeddings[index],
        metadata: {
          documentId: docId,
          title: title || existing.title,
          category: category || existing.category,
          language: language || existing.language,
          sourceUrl: sourceUrl !== undefined ? sourceUrl : existing.sourceUrl,
          sourceName: sourceName !== undefined ? sourceName : existing.sourceName,
          isVerified: isVerified !== undefined ? Boolean(isVerified) : existing.isVerified,
          chunkIndex: index,
          sectionTitle: c.sectionTitle,
          text: c.text,
        },
      }));

      await upsertChunksToPinecone(vectorRecords);

      const updated = await prisma.knowledgeDocument.update({
        where: { id: docId },
        data: {
          title: title || existing.title,
          category: category || existing.category,
          language: language || existing.language,
          description: description !== undefined ? description : existing.description,
          sourceUrl: sourceUrl !== undefined ? sourceUrl : existing.sourceUrl,
          sourceName: sourceName !== undefined ? sourceName : existing.sourceName,
          isVerified: isVerified !== undefined ? Boolean(isVerified) : existing.isVerified,
          rawContent: rawContent || existing.rawContent,
          vectorStatus: "indexed",
          vectorCount: vectorRecords.length,
        },
      });

      return NextResponse.json({ success: true, document: updated });
    }

    const updated = await prisma.knowledgeDocument.update({
      where: { id: docId },
      data: {
        title: title || existing.title,
        category: category || existing.category,
        language: language || existing.language,
        description: description !== undefined ? description : existing.description,
        sourceUrl: sourceUrl !== undefined ? sourceUrl : existing.sourceUrl,
        sourceName: sourceName !== undefined ? sourceName : existing.sourceName,
        isVerified: isVerified !== undefined ? Boolean(isVerified) : existing.isVerified,
      },
    });

    return NextResponse.json({ success: true, document: updated });
  } catch (err: any) {
    console.error("[Admin Knowledge Update] Failed:", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to update document" },
      { status: 500 }
    );
  }
}
