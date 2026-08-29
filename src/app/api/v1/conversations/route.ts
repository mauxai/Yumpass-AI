import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth-helpers";
import { unauthorized, badRequest, handleApiError } from "@/lib/utils/error-handler";

export const dynamic = "force-dynamic";

const querySchema = z.object({
  q: z.string().optional(),
  archived: z.enum(["true", "false"]).optional(),
});

const createSchema = z.object({
  title: z.string().min(1).max(150).optional(),
  model: z.string().optional(),
});

export async function GET(req: Request) {
  try {
    const userId = await requireUserId(req);
    if (!userId) return unauthorized();

    const { searchParams } = new URL(req.url);
    const parsed = querySchema.safeParse(Object.fromEntries(searchParams));
    const isArchived = parsed.success && parsed.data.archived === "true";
    const searchQuery = parsed.success ? parsed.data.q : undefined;

    const conversations = await prisma.conversation.findMany({
      where: {
        userId,
        archived: isArchived,
        ...(searchQuery
          ? {
              title: {
                contains: searchQuery,
              },
            }
          : {}),
      },
      orderBy: [{ pinned: "desc" }, { updatedAt: "desc" }],
      select: {
        id: true,
        title: true,
        pinned: true,
        archived: true,
        model: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: { messages: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      conversations: conversations.map((c) => ({
        id: c.id,
        title: c.title,
        pinned: c.pinned,
        archived: c.archived,
        model: c.model,
        messageCount: c._count.messages,
        createdAt: c.createdAt.toISOString(),
        updatedAt: c.updatedAt.toISOString(),
      })),
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const userId = await requireUserId(req);
    if (!userId) return unauthorized();

    const body = await req.json().catch(() => ({}));
    const parsed = createSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest("Invalid conversation payload.");
    }

    const conversation = await prisma.conversation.create({
      data: {
        userId,
        title: parsed.data.title || "New Chat",
        model: parsed.data.model || "gpt-4o-mini",
      },
    });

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
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
