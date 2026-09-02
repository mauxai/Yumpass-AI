import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth-helpers";
import { unauthorized, notFound, badRequest, handleApiError } from "@/lib/utils/error-handler";

export const dynamic = "force-dynamic";

const feedbackSchema = z.object({
  messageId: z.string().min(1),
  rating: z.enum(["up", "down"]).nullable(),
  reason: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const userId = await requireUserId(req);
    if (!userId) return unauthorized();

    const body = await req.json().catch(() => ({}));
    const parsed = feedbackSchema.safeParse(body);
    if (!parsed.success) {
      return badRequest("Invalid feedback payload.");
    }

    const { messageId, rating, reason } = parsed.data;

    const message = await prisma.message.findFirst({
      where: { id: messageId },
      include: { conversation: true },
    });

    if (!message || message.conversation.userId !== userId) {
      return notFound("Message");
    }

    const existingToolCalls = (message.toolCalls as Record<string, unknown> | null) ?? {};
    const updatedMetadata = {
      ...existingToolCalls,
      userFeedback: rating ? { rating, reason, ratedAt: new Date().toISOString() } : null,
    };

    await prisma.message.update({
      where: { id: messageId },
      data: {
        toolCalls: updatedMetadata as any,
      },
    });

    return NextResponse.json({
      success: true,
      messageId,
      rating,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
