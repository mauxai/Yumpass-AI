import { NextResponse } from "next/server";
import OpenAI from "openai";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/auth-helpers";
import { unauthorized, notFound, handleApiError } from "@/lib/utils/error-handler";
import { resolveActiveModel } from "@/lib/ai-engine/resolve-model";

export const dynamic = "force-dynamic";

interface RouteParams {
  params: { id: string };
}

export async function POST(req: Request, { params }: RouteParams) {
  try {
    const userId = await requireUserId(req);
    if (!userId) return unauthorized();

    const conversation = await prisma.conversation.findFirst({
      where: { id: params.id, userId },
      include: {
        messages: {
          where: { role: "user" },
          orderBy: { createdAt: "asc" },
          take: 1,
        },
      },
    });

    if (!conversation) return notFound("Conversation");
    const firstMessage = conversation.messages[0]?.content;
    if (!firstMessage) {
      return NextResponse.json({ success: true, title: conversation.title });
    }

    let generatedTitle = firstMessage.slice(0, 40);

    try {
      // Attempt to resolve active model credentials or fallback to env
      let apiKey = process.env.OPENAI_API_KEY;
      try {
        const active = await resolveActiveModel("CHAT");
        if (active.credentials?.apiKey) {
          apiKey = active.credentials.apiKey;
        }
      } catch {
        // Fallback to env
      }

      if (apiKey) {
        const openai = new OpenAI({ apiKey });
        const res = await openai.chat.completions.create({
          model: "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content:
                "You are an assistant that summarizes user queries into concise, relevant titles (3 to 6 words maximum). No quotes, no markdown, no punctuation at end.",
            },
            {
              role: "user",
              content: firstMessage.slice(0, 500),
            },
          ],
          max_tokens: 20,
          temperature: 0.5,
        });

        const titleText = res.choices[0]?.message?.content?.trim();
        if (titleText) {
          generatedTitle = titleText.replace(/^["']|["']$/g, "");
        }
      }
    } catch (e) {
      console.warn("[title-generator] AI title generation fallback to text slice:", e);
    }

    const updated = await prisma.conversation.update({
      where: { id: params.id },
      data: { title: generatedTitle },
    });

    return NextResponse.json({
      success: true,
      title: updated.title,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
