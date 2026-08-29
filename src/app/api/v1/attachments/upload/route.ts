import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth-helpers";
import { unauthorized, badRequest, handleApiError } from "@/lib/utils/error-handler";
import { extractDocumentText } from "@/lib/document-parser";

export const dynamic = "force-dynamic";

const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25 MB

export async function POST(req: Request) {
  try {
    const userId = await requireUserId(req);
    if (!userId) return unauthorized();

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const conversationIdParam = formData.get("conversationId") as string | null;

    if (!file) {
      return badRequest("No file provided.");
    }

    if (file.size > MAX_FILE_SIZE) {
      return badRequest("File size exceeds the 25MB limit.");
    }

    // Read file buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // If conversationId provided, verify ownership or create on the fly
    let activeConversationId = conversationIdParam;
    if (activeConversationId) {
      const conv = await prisma.conversation.findFirst({
        where: { id: activeConversationId, userId },
      });
      if (!conv) {
        activeConversationId = null;
      }
    }

    if (!activeConversationId) {
      const newConv = await prisma.conversation.create({
        data: {
          userId,
          title: `Chat with ${file.name.slice(0, 30)}`,
        },
      });
      activeConversationId = newConv.id;
    }

    // Save file locally in public/uploads/documents/
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
    const filename = `${randomUUID()}.${ext}`;
    const uploadDir = path.join(process.cwd(), "public", "uploads", "documents");
    await fs.mkdir(uploadDir, { recursive: true });

    const localFilePath = path.join(uploadDir, filename);
    await fs.writeFile(localFilePath, buffer);
    const storagePath = `/uploads/documents/${filename}`;

    // Extract text for RAG/Context
    const parsedContent = await extractDocumentText(buffer, file.type, file.name);

    // Save attachment in database
    const attachment = await prisma.attachment.create({
      data: {
        conversationId: activeConversationId,
        fileName: file.name,
        fileType: file.type || ext,
        fileSize: file.size,
        storagePath,
        parsedContent: parsedContent || null,
      },
    });

    return NextResponse.json({
      success: true,
      attachment: {
        id: attachment.id,
        conversationId: attachment.conversationId,
        fileName: attachment.fileName,
        fileType: attachment.fileType,
        fileSize: attachment.fileSize,
        storagePath: attachment.storagePath,
        parsedSnippet: parsedContent ? parsedContent.slice(0, 200) : null,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
