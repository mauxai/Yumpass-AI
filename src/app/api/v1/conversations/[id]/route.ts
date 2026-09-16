import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth-helpers";
import { unauthorized, notFound, badRequest, handleApiError } from "@/lib/utils/error-handler";

export const dynamic = "force-dynamic";

const patchSchema = z.object({
  title: z.string().min(1).max(150).optional(),
  pinned: z.boolean().optional(),
  archived: z.boolean().optional(),
  model: z.string().optional(),
});

interface RouteParams {
  params: { id: string };
}

export async function GET(req: Request, { params }: RouteParams) {
  try {
    const userId = await requireUserId(req);
    if (!userId) return unauthorized();

    const conversation = await prisma.conversation.findFirst({
      where: {
        id: params.id,
        userId,
      },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
          include: {
            attachments: {
              select: {
                id: true,
                fileName: true,
                fileType: true,
                fileSize: true,
                storagePath: true,
              },
            },
          },
        },
        attachments: {
          select: {
            id: true,
            fileName: true,
            fileType: true,
            fileSize: true,
            storagePath: true,
            createdAt: true,
          },
        },
      },
    });

    if (!conversation) {
      return notFound("Conversation");
    }

    return NextResponse.json({
      success: true,
      conversation: {
        id: conversation.id,
        title: conversation.title,
        pinned: conversation.pinned,
        archived: conversation.archived,
        model: conversation.model,
        createdAt: conversation.createdAt.toISOString(),
        updatedAt: conversation.updatedAt.toISOString(),
        messages: conversation.messages.map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          sources: m.sources,
          tokensUsed: m.tokensUsed,
          createdAt: m.createdAt.toISOString(),
          attachments: m.attachments,
        })),
        attachments: conversation.attachments,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: Request, { params }: RouteParams) {
  try {
    const userId = await requireUserId(req);
    if (!userId) return unauthorized();

    const body = await req.json().catch(() => ({}));
    const parsed = patchSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest("Invalid update fields.");
    }

    const existing = await prisma.conversation.findFirst({
      where: { id: params.id, userId },
    });
    if (!existing) return notFound("Conversation");

    const updated = await prisma.conversation.update({
      where: { id: params.id },
      data: {
        ...(parsed.data.title !== undefined ? { title: parsed.data.title } : {}),
        ...(parsed.data.pinned !== undefined ? { pinned: parsed.data.pinned } : {}),
        ...(parsed.data.archived !== undefined ? { archived: parsed.data.archived } : {}),
        ...(parsed.data.model !== undefined ? { model: parsed.data.model } : {}),
      },
    });

    return NextResponse.json({
      success: true,
      conversation: updated,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export const PUT = PATCH;

export async function DELETE(req: Request, { params }: RouteParams) {
  try {
    const userId = await requireUserId(req);
    if (!userId) return unauthorized();

    const existing = await prisma.conversation.findFirst({
      where: { id: params.id, userId },
    });
    if (!existing) return notFound("Conversation");

    await prisma.conversation.delete({
      where: { id: params.id },
    });

    return NextResponse.json({
      success: true,
      message: "Conversation deleted successfully.",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
